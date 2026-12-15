---
type: reference
---
# Grenzen des Workshops

Was dein Produkt im Workshop sein darf und was nicht. Die Schritt-Skills lesen diese Seite und schlagen nichts vor, was hier fest ausgeschlossen ist.
Quelle: `AGENTS.md` und `WORKSHOP-ABLAUF.md`. Was nach dem Workshop geht, steht in `VOM-WORKSHOP-ZUM-PRODUKT.md`.

## Feste Grenzen

| Grenze | Was sie ausschließt |
| --- | --- |
| Web-Frontend **und** Backend mit API und Daten | Landingpage ohne Daten, native App, Browser-Extension, CLI, Frontend ohne Server |
| **Kein Login**, kein Auth-Anbieter; erlaubt ist nur eine **Admin-PIN** | Konten, Registrierung, „meine Daten auf jedem Gerät“, Rollen außer Gast und Admin |
| **Keine bezahlten Fremd-APIs**, keine Zahlungen | bezahlte KI-, Karten- oder SMS-APIs, Shop mit Bezahlung, Abos |
| **Kein E-Mail-Versand**, keine eigene Domain | Bestätigungsmails, Newsletter, Passwort-Reset, Benachrichtigungen per Mail oder SMS |
| **Ein** Render Web Service (Free Tier), das Backend liefert das Frontend aus | mehrere Dienste, eigene Worker, Hintergrund-Jobs, Cron |
| Der Dienst **schläft nach 15 Minuten**, der erste Aufruf danach dauert etwa 1 Minute. So lange fehlt die **ganze Seite**, denn derselbe Dienst liefert auch das Frontend aus; der Browser zeigt nur eine Warteseite von Render | Webhooks, die sofort antworten müssen; Aktionen zu einer festen Uhrzeit; Echtzeit rund um die Uhr; eine Anforderung wie „beim Aufwachen zeigt die Seite *lädt*“. Ein Ladezustand hilft bei einer langsamen Datenbank oder wenn die Seite schon offen war |
| **Flüchtiges Dateisystem**, kein Zustand nur im Speicher | Uploads, die bleiben müssen; SQLite-Daten über einen Deploy hinweg |
| Free Postgres: **30 Tage, 1 GB** | Daten, die ewig halten müssen; Archiv; große Datenmengen |
| **An einem Tag** gebaut, mit Tests und Deploy | mehr als etwa 6 Features, viele Rollen mit eigenen Abläufen, komplexe Integrationen |
| **Sicherheits-NFR**: [[NFR-S1-Security-Header]], [[NFR-S2-Rate-Limits]], [[NFR-S3-Eingaben]], [[NFR-S4-PIN]] | Schreib-Endpunkte ohne Rate Limit und Längenprüfung, PIN im Klartext |

Berührt eine Grenze deine Idee, gehört sie in die Non-Goals der [[Produktvision]].

## Vorgaben, die du ändern kannst

Das ist der Standard, keine Grenze. Entscheidest du anders, gilt deine Wahl.

| Vorgabe | Was sie bedeutet |
| --- | --- |
| **Hauptgerät aus der Vision** | Entworfen wird zuerst für das Gerät, das die Vision nennt; nennt sie keins, für das Handy. Das Produkt funktioniert auf Desktop (1920 × 1080) und Handy (414 × 896). Nur ein Gerät ist erlaubt; dann gehört das andere in die Non-Goals. |
| **Eine IP für den ganzen Raum** | Im Workshop-WLAN teilen sich alle eine öffentliche IP. Eine Grenze pro Person, die über die IP zählt, ist darum ungenau. |
| **Keine sensiblen Personendaten** | Keine Gesundheits-, Finanz- oder ähnlichen Daten. Spitznamen und eigene Texte sind in Ordnung. |
