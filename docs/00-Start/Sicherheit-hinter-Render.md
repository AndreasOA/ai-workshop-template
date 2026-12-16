---
type: reference
---
# Sicherheit hinter Render

Die Regeln mit Grund und Test. `AGENTS.md` nennt sie nur kurz, denn mehrere Agents schneiden lange Regel-Dateien ab. Kriterien: [[NFR-S1-Security-Header]] · [[NFR-S2-Rate-Limits]] · [[NFR-S3-Eingaben]] · [[NFR-S4-PIN]].

Diese Regeln trafen im Probelauf jedes Projekt mit Rate Limit oder PIN. Der Implementer kannte sie nicht, erst der Reviewer fand die Lücken. Darum nennt jede Regel ihren Test; ohne ihn ist sie nicht umgesetzt.
- **Ab wann:** „Jede Antwort“ gilt ab dem Walking Skeleton (`t00`). Der Rest gilt ab dem ersten Schreib-Endpunkt, der ersten Datenbank oder der PIN.
- **In jedem Stack:** FastAPI, uvicorn, PBKDF2 und Vite sind Beispiele. Nutzt dein Stack etwas anderes, such die Stelle, die dort dasselbe tut.

## Jede Antwort
- **Security-Header auf jeder Antwort** (NFR-S1), auch auf `400`, `404`, `413`, `422`, `429` und `500`. Viele Frameworks behandeln unerwartete Fehler außerhalb der normalen Middleware, dann fehlen die Header genau beim `500` (so Starlette, die Basis von FastAPI). Die Header-Schicht liegt darum ganz außen, fängt den Fehler selbst und antwortet mit einem festen `500`. Vorher schreibt sie den Stacktrace ins Server-Log, ohne Eingabe und Secrets, sonst sieht auf Render niemand den Absturz. *Test:* Eine Route, die nur im Test existiert, wirft einen Fehler; die Antwort ist `500` mit allen Headern, und der Fehler steht im Log. Dazu ein Fall je Fehlercode, den die App sendet.
- **Fehlerantworten schreiben die Eingabe nie zurück,** auch keinen Stacktrace. Sie nennen nur Feld und Fehlertyp. Ersetz den Standard-Handler des Frameworks, wenn er mehr verrät: Der von FastAPI für `422` sendet die Eingabe mit und wird bei `NaN`, `1e400` oder einem einzelnen Surrogat (`"\ud800"`) selbst zum `500`. *Test:* Genau diese drei Werte und ein Marker-Text geben `400` oder `422`, und der Marker steht nicht in der Antwort.
- **Größe des Bodys begrenzen,** bevor ihn jemand liest, denn Render Free hat nur 512 MB Speicher. Nimm eine kleine Grenze, die zu den Feldern passt (z. B. 4 KB), darüber `413`. Prüf `Content-Length` und zähl zusätzlich die gelesenen Bytes, denn der Header kann fehlen. Manche Frameworks machen aus dem Abbruch beim Zählen selbst ein `400`; die Antwort bleibt `413`. *Test:* ein zu großer Body mit `Content-Length` und einer ohne, in Stücken gesendet; beide geben `413`. Die Route im Test muss den Body lesen, sonst zählt niemand.

## Adresse und Rate Limits
- **Client-IP:** Rate Limits zählen die IP aus dem Header in `CLIENT_IP_HEADER`. Auf Render ist das `CF-Connecting-IP`: Renders Edge (Cloudflare) setzt ihn bei jeder Anfrage; ein gefälschter Wert wurde im Probelauf mit `403` abgewiesen. Render dokumentiert das nicht als Zusage, darum prüft die Person es nach dem ersten Deploy (`WORKSHOP-ABLAUF.md`, Schritt 9). Lies nie `X-Forwarded-For` für Limits, denn den linken Eintrag schreibt der Client selbst. Starte den Server ohne Proxy-Header (z. B. uvicorn `--no-proxy-headers`). *Test:* Ein wechselnder `X-Forwarded-For` ändert nichts am Limit.
- **Header fehlt:** Dann zählt die Peer-Adresse, und alle Gäste teilen sich ein Limit. Schreib das einmal pro Prozess ins Log, ohne IP-Wert. *Test:* Zwei Anfragen ohne Header geben genau eine Log-Zeile.
- **IPv6:** Zähl IPv6 pro `/64`-Netz, nicht pro Adresse. Sonst hat ein Angreifer Milliarden Adressen. *Test:* Zwei Adressen aus demselben `/64` teilen sich ein Limit.
- **Ein Raum, eine IP:** Im Workshop teilen sich alle Handys über das WLAN eine öffentliche IP. Grenzen für Gäste großzügig wählen (z. B. 120 pro Minute), die PIN-Prüfung bleibt streng (siehe „PIN“). *Test:* 30 Anfragen einer Adresse in einer Minute, so viele wie ein voller Raum, gehen durch.
- **Zähler im Speicher** gehören zu genau einem Prozess (`render.yaml`, `startCommand`; bei Docker `CMD` im `Dockerfile`).
  - *Gleichzeitig:* Laufen Anfragen in mehreren Threads (z. B. synchrone FastAPI-Funktionen im Threadpool), schützt ein Lock Prüfen, Zählen und Aufräumen zusammen. In Node reicht es, zwischen Prüfen und Zählen kein `await` zu haben. *Test:* Viele gleichzeitige Anfragen mit demselben Schlüssel lassen genau so viele durch, wie das Limit erlaubt.
  - *Speicher:* Die Zahl der Schlüssel hat eine harte Obergrenze (z. B. 10.000). Ist sie erreicht, fällt der älteste weg. Die PIN hat eigene Zähler, der über alle Adressen ist eine einzelne Variable: Sonst verdrängt eine Flut neuer Adressen ihn. Abgelaufene räumst du höchstens einmal pro Sekunde auf, sonst bremst eine Flut neuer Adressen jede Anfrage. *Test:* Mehr Schlüssel als erlaubt; die Tabelle bleibt an der Grenze, und der PIN-Zähler über alle Adressen steht noch. Mit gestellter Uhr: Zwei Anfragen in derselben Sekunde räumen nur einmal auf.
- **Eigene Adresse:** Hinter Render sieht die App nur `http`. Nimm die öffentliche Adresse für Origin- oder CSRF-Prüfungen und für absolute Links aus `PUBLIC_ORIGIN`, nicht aus der Anfrage. *Test:* Ein fremder `Origin` gibt `403`, auch mit passendem `Host`.

## PIN
- **Zwei Grenzen, beide nur für Fehlversuche und beide vor dem Hash:** 5 pro Minute und Adresse, dazu 20 pro Minute über alle Adressen zusammen. Die zweite stoppt Angreifer, die ihre Adresse wechseln; vor dem Hash, weil er absichtlich viel Rechenzeit kostet.
  - Zähl jeden Versuch, bevor du den Hash rechnest, und nimm ihn bei richtiger PIN zurück. Sonst rutschen gleichzeitige Versuche durch.
  - *Test:* Der 6. Fehlversuch einer Adresse und der 21. aus lauter verschiedenen Adressen geben `429` mit `Retry-After`, ohne dass der Hash läuft.
- **Der Admin kommt wieder hinein:** Das Fenster ist eine Minute, nie eine Sperre auf Dauer. Ein abgewiesener Versuch zählt bei keiner der beiden Grenzen, verlängert also nichts. Eine Adresse allein füllt höchstens 5 der 20 Plätze. Rät ein Gast im selben WLAN, wartet der Admin eine Minute oder nimmt mobile Daten. Eine offene Admin-Sitzung bleibt gültig. Nur solange ein Angriff aus vielen Adressen läuft, bleibt die Anmeldung zu; das ist gewollt. *Test:* Eine Minute nach dem letzten gezählten Fehlversuch gelingt die richtige PIN (mit gestellter Uhr, nicht mit Warten); eine offene Sitzung geht auch während der Sperre.
- **Starker Hash:** PBKDF2-SHA256 mit mindestens 600.000 Runden oder Argon2id mit mindestens 19 MiB und 2 Durchläufen (OWASP). Ein Wert darunter gilt als ungültig, genau wie ein leerer Hash oder der Platzhalter: Keine PIN öffnet dann den Admin-Bereich (NFR-S4). *Test:* Ein Hash mit einer Runde lässt auch die richtige PIN nicht hinein.
- **Lange PIN:** Das Skript, das den Hash erzeugt, fragt verdeckt nach einer PIN mit 8 bis 12 Zeichen, lehnt andere ab und gibt nur den Hash aus. *Test:* 7 und 13 Zeichen geben keinen Hash; die PIN steht nicht in der Ausgabe.

## Eingaben
Prüf sie, bevor sie die Datenbank erreichen, an einer zentralen Stelle (Prüf-Funktion oder Middleware), nicht pro Endpunkt neu. *Test:* ein Fall je Punkt, an einem echten Endpunkt; keiner gibt `500`.
- NUL-Zeichen (`\x00`) in Pfad, Query oder JSON: `400` oder `422`. Postgres lehnt NUL in Text ab, sonst gibt es `500`.
- Andere Steuerzeichen (Unicode-Kategorie `Cc`) und einzelne Surrogate (`Cs`, z. B. `"\ud800"`) ablehnen; Zeilenumbruch nur in mehrzeiligen Feldern erlauben.
- Text nach Unicode NFC normalisieren. Sonst sind „é“ und „e“ plus Akzent zwei verschiedene Antworten. Die Längenprüfung läuft danach, auf dem normalisierten und gekürzten Text.
- Unsichtbare Zeichen (Kategorie `Cf`, z. B. Nullbreite-Leerzeichen) und Leerraum an den Rändern entfernen. Bleibt nichts übrig, ist das Feld leer.
- Pfad-Parameter und Codes gegen ihr Format prüfen (z. B. Regex), Cookies und Signaturen ebenso. Kaputte Werte geben `400`/`401`, nie `500`.

## Datenbank und Test-Hilfen
- **Datenbank nicht ins Internet:** Render Postgres nimmt ohne Angabe Verbindungen von jeder IP an. In `render.yaml` steht darum `ipAllowList: []`. *Test:* Der Check in `t00`; bei einer Datenbank, die später dazukommt, derselbe Check in ihrem Task.
- **Test-Hilfen löschen nie echte Daten:** Was im E2E-Test Daten anlegt oder löscht, prüft zuerst den Host der Datenbank und bricht ab, wenn er nicht `localhost`, `127.0.0.1` oder `::1` ist. Eine lokale Datei (SQLite) ist erlaubt. Geht die Hilfe über die App, prüft sie genauso deren Adresse. Im Probelauf hätte das Aufräumen sonst mit der Live-Adresse alle Einträge gelöscht. *Test:* Die Hilfe wirft bei einer fremden Adresse einen Fehler, bevor sie sich verbindet.
- **Abkürzungen für Tests** (z. B. `?quick=1`) gibt es nur hinter einem eigenen Build-Schalter (bei Vite `VITE_E2E=1`). Setz ihn im E2E-Job der Workflows und beim lokalen E2E-Build, nie in `render.yaml`. *Test:* Bau das Frontend ohne Schalter und such im Ergebnis nach dem Namen der Abkürzung; kein Treffer.
