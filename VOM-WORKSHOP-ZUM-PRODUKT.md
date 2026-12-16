# Vom Workshop zum Produkt

Der Workshop baut ein Produkt auf dem Render Free Tier: ohne Login, ohne E-Mail, ohne eigene Domain. Für ein echtes Produkt oder ein Startup kommen die Bausteine unten dazu.

- Jeder Baustein ist ein eigenes Feature mit eigenem Task und eigenem ADR, mit der nächsten freien Nummer (`ADR-00N-…`).
- Der Ablauf bleibt wie im Workshop: Requirements, ADR, Task, Test zuerst, PR, Beweis, live.
- Jedes neue Werkzeug bringt drei Dinge mit: ein Secret auf Render (nie im Repo), einen Test und einen Eintrag in der Datenschutzerklärung.
- Die Spalte „Zum Start“ ist eine Empfehlung für ein kleines Team, keine Pflicht.
- Preise, Free-Tiers und Beta-Status ändern sich oft. Prüf sie vor der Entscheidung und schreib das Datum ins ADR.
- Vor jeder Installation: Paket mit Vordix prüfen (siehe `AGENTS.md`).

Die Folien „Ausblick“ im Workshop zeigen dieselben Themen, eine Folie pro Thema.

## Inhalt

1. [Reihenfolge](#reihenfolge)
2. [Logs und Fehler](#logs-und-fehler)
3. [Traces und Metriken](#traces-und-metriken)
4. [Datenbank wählen](#datenbank-wählen)
5. [Datenbank betreiben](#datenbank-betreiben)
6. [E-Mail](#e-mail)
7. [Domain und DNS](#domain-und-dns)
8. [Hosting](#hosting)
9. [Dateien und Object Storage](#dateien-und-object-storage)
10. [Login und Rechte](#login-und-rechte)
11. [Zahlungen](#zahlungen)
12. [Impressum und Datenschutz](#impressum-und-datenschutz)
13. [Cookies und Analytics](#cookies-und-analytics)
14. [Performance und SEO](#performance-und-seo)
15. [Team und Prozess](#team-und-prozess)
16. [Links](#links)

---

## Reihenfolge

Nicht alles auf einmal. Diese Reihenfolge hat sich bewährt:

| Wann | Was |
| --- | --- |
| Vor dem ersten echten Nutzer | Fehler-Tracking, Uptime-Check, Postgres mit Backups, eigene Domain, Impressum, Datenschutzerklärung |
| Vor dem ersten zahlenden Kunden | Login mit Rollen, Zahlungen, E-Mail mit SPF/DKIM/DMARC, AGB, getestete Wiederherstellung, Branch-Regeln mit menschlicher Freigabe, Notfall-Ablauf |
| Mit dem Wachstum | Traces und Metriken, Produkt-Analytics, Feature Flags, Preview-Umgebungen, DORA-Kennzahlen, eigener Server |

Ein Prompt für jeden Baustein, im Stil des Workshops:

```text
Neuer Baustein: <z. B. Fehler-Tracking mit Sentry>. Lies VOM-WORKSHOP-ZUM-PRODUKT.md, Abschnitt <Name>. Schreib ein ADR mit zwei Optionen und deiner Empfehlung, schreib die Anforderung mit prüfbarem Akzeptanzkriterium als eigene Datei unter docs/03-Requirements/ (Vorlage _TEMPLATE-requirement.md), verlinke sie in Requirements.md und leg den Task an. Zeig mir alles zur Freigabe, bevor du etwas installierst.
```

---

## Logs und Fehler

**Frage:** Ein Nutzer meldet „geht nicht“. Was ist passiert, wann und bei wem?

| Werkzeug | Art | Gut für |
| --- | --- | --- |
| Sentry | gehostet, Free-Plan | Fehler mit Stacktrace, Release, Browser und Nutzer-Aktionen davor |
| GlitchTip | Open Source, selbst hostbar | Sentry-kompatibel: dieselben SDKs, eigener Server |
| Better Stack | gehostet | Logs, Uptime-Checks und Status-Seite aus einer Hand |
| Grafana Loki | Open Source oder Grafana Cloud | Logs neben Metriken und Traces in Grafana |
| Uptime Kuma | Open Source, selbst hostbar | Uptime-Check mit Alarm per Mail, Telegram, Slack |
| Render Logs | eingebaut | Logs im Dashboard; Log-Streams an andere Dienste (bezahlter Plan) |

**Zum Start:** Sentry für Fehler, ein Uptime-Check auf `/api/health` alle 1 bis 5 Minuten, Logs bleiben bei Render.

**Regeln**
- Logs als JSON nach stdout. Eine Zeile pro Ereignis, mit Zeit, Level, Request-ID und Nachricht.
- Jede Anfrage bekommt eine Request-ID. Sie steht im Log und im Fehlerbericht. So findet man zu einem Fehler alle Log-Zeilen.
- Keine Personendaten, Tokens, PINs oder Passwörter in Logs und Fehlerberichten. Sentry: `send_default_pii=False` und `before_send` zum Entfernen von Feldern.
- Sentry kennt das Release: den Commit-SHA. Auf Render steht er in `RENDER_GIT_COMMIT`. So sieht man, welcher Deploy einen Fehler gebracht hat.
- Im Frontend die Source Maps beim Build zu Sentry hochladen. Sonst ist der Stacktrace unlesbar.
- Alarm an eine Person, nicht an einen Kanal, den niemand liest.

**Beispiel (Python, FastAPI)**

```python
import os
import sentry_sdk

sentry_sdk.init(
    dsn=os.environ["SENTRY_DSN"],
    release=os.environ.get("RENDER_GIT_COMMIT"),
    environment=os.environ.get("APP_ENV", "production"),
    send_default_pii=False,
    traces_sample_rate=0.1,
)
```

**Notfall-Ablauf** in `Technische-Doku.md`: Wer bekommt den Alarm? Wo stehen die Logs? Wie rollt man zurück (siehe „Wenn es hakt“ in `WORKSHOP-ABLAUF.md`)?

---

## Traces und Metriken

**Frage:** Wo verliert eine Anfrage Zeit? Wie viel Last liegt an? Wann wird es eng?

| Werkzeug | Art | Gut für |
| --- | --- | --- |
| OpenTelemetry (OTel) | offener Standard, SDKs für alle großen Sprachen | Traces, Metriken und Logs im Code erzeugen, unabhängig vom Anbieter |
| Grafana Cloud | gehostet, Free-Tier | Dashboards, Alarme, Traces (Tempo), Logs (Loki), Metriken (Mimir/Prometheus) |
| Prometheus | Open Source | Metriken sammeln und abfragen, Standard für selbst gehostet |
| Andere OTel-Ziele | gehostet | Sentry, Honeycomb, Datadog, New Relic, Better Stack |

**Wie es zusammenhängt**

```text
App mit OTel-SDK  ──OTLP──▶  OTel Collector (optional)  ──▶  Grafana Cloud / Sentry / Honeycomb
```

Wechselt man den Anbieter, ändert sich nur die Ziel-Adresse (`OTEL_EXPORTER_OTLP_ENDPOINT`), nicht der Code.

**Zum Start:** noch nicht. Sentry und ein Uptime-Check reichen. Tracing lohnt sich, sobald mehrere Dienste zusammenspielen oder etwas langsam ist und niemand weiß, warum.

**Was man misst:** die vier goldenen Signale aus dem Google-SRE-Buch: Latenz, Traffic, Fehlerquote, Auslastung. Ein Alarm pro Signal, nicht pro Metrik.

**Beispiel (Python, ohne Code-Änderung)**

```bash
pip install opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
OTEL_SERVICE_NAME=mein-projekt \
OTEL_EXPORTER_OTLP_ENDPOINT=https://<ziel> \
opentelemetry-instrument uvicorn app.main:app
```

Für Node gibt es `@opentelemetry/auto-instrumentations-node`. Pakete vorher mit Vordix prüfen. Den Endpoint und das Token als Secret auf Render setzen.

---

## Datenbank wählen

**Faustregel:** Daten, die zusammenhängen (Nutzer, Bestellungen, Einträge, Kommentare), gehören in eine relationale Datenbank. Für die meisten Produkte ist das PostgreSQL. Die eigentliche Frage ist: Wer betreibt sie?

**Warum nicht SQLite auf Render?** Das Dateisystem eines Render-Dienstes ist flüchtig. Bei jedem Deploy sind die Daten weg. Im Workshop ist das in Ordnung, für ein Produkt nicht.

| Datenbank | Art | Gut für | Achtung |
| --- | --- | --- | --- |
| **PostgreSQL** | relational, Open Source | Standard für fast alles: Transaktionen, JSON, Volltextsuche, Erweiterungen wie `pgvector` für AI-Suche | — |
| MySQL / MariaDB | relational, Open Source | gleichwertig, wenn das Team es kennt | weniger Erweiterungen |
| SQLite | Datei, eingebettet | Tests, lokale Tools, kleine Apps mit einer Instanz und dauerhafter Disk | nur ein Schreiber, flüchtig auf Render ohne Disk |
| Turso / libSQL | SQLite als Dienst | SQLite mit Repliken nah am Nutzer | kleineres Ökosystem |
| Cloudflare D1 | SQLite für Workers | nur im Workers-Stack | Grenzen bei Größe und Schreiblast |
| MongoDB | Dokumente | Daten ohne feste Struktur | Beziehungen und Transaktionen sind umständlicher; nur mit gutem Grund |
| Redis / Valkey | Key-Value im Speicher | Cache, Sessions, Rate Limits über mehrere Instanzen, Queues | nie die einzige Datenbank |

**Wer betreibt Postgres?**

| Anbieter | Gut für | Achtung |
| --- | --- | --- |
| Render Postgres | neben der App, gleiche Region, Backups im bezahlten Plan | Free-Datenbank läuft nach 30 Tagen ab |
| Neon | Serverless, skaliert auf null, Branch pro PR für Tests | Kaltstart nach Leerlauf |
| Supabase | Postgres mit Auth, Storage, Realtime und API | Free-Projekt pausiert nach Leerlauf |
| PlanetScale | Postgres und MySQL, stark bei Last | kein Free-Tier |
| DigitalOcean, Hetzner | Managed Databases bei DigitalOcean; bei Hetzner selbst auf dem eigenen Server | selbst betrieben heißt: Updates und Backups machst du |
| Azure, AWS, Google Cloud | Firmenkunden, viele Optionen | mehr Aufwand und Kosten |

**Zum Start:** bezahltes Render Postgres in Frankfurt (gleiche Region wie die App) oder Neon in einer EU-Region.

**Redis und Valkey:** Redis hat 2024 die Lizenz geändert. Valkey ist der offene Fork unter der Linux Foundation. Seit Redis 8 gibt es wieder eine Open-Source-Lizenz (AGPL). Render bietet „Key Value“ auf Valkey-Basis an.

Die Wahl kommt als eigenes ADR in den Vault (`ADR-00N-Datenbank.md`, nächste freie Nummer): Optionen, Entscheidung, Region, Kosten, Datum.

---

## Datenbank betreiben

**Frage:** Wie ändert sich das Schema, ohne dass Daten verloren gehen oder die App ausfällt?

### Migrationen als Code

Jede Schema-Änderung ist eine Datei im Repo. Die Main-Pipeline führt sie vor dem Start der neuen Version aus. Niemand ändert die Produktionsdatenbank von Hand.

| Sprache | ORM / Query-Builder | Migrationen |
| --- | --- | --- |
| Python | SQLAlchemy, SQLModel | Alembic |
| Python (Django) | Django ORM | eingebaut (`makemigrations`, `migrate`) |
| TypeScript | Prisma | Prisma Migrate |
| TypeScript | Drizzle | drizzle-kit |
| TypeScript | Kysely | eingebaute Migrator-Klasse |
| Go | sqlc, GORM | golang-migrate, goose, Atlas |
| Java / Kotlin | JPA / Hibernate, jOOQ | Flyway, Liquibase |
| Ruby | ActiveRecord | eingebaut |
| Elixir | Ecto | eingebaut |

Auf Render startet die Migration als `preDeployCommand` im `render.yaml` (bezahlter Plan), zum Beispiel `alembic upgrade head`. Schlägt sie fehl, geht die neue Version nicht live.

### Änderungen ohne Ausfall

Eine Spalte umbenennen oder löschen bricht die laufende alte Version. Deshalb in drei Deploys („expand and contract“):
1. Neue Spalte hinzufügen. Der Code schreibt in beide.
2. Daten kopieren, Code liest nur noch die neue Spalte.
3. Alte Spalte entfernen.

### Backups und Wiederherstellung

- Managed Postgres macht tägliche Backups, oft mit Point-in-Time-Recovery (PITR): Zurück auf jede Minute der letzten Tage.
- **Ein Backup zählt erst, wenn die Wiederherstellung einmal getestet ist.** Ergebnis und Dauer in `Technische-Doku.md` notieren.
- Zusätzlich ein Export außerhalb des Anbieters (z. B. `pg_dump` als geplanter Job in einen Object Storage), falls der Account gesperrt ist.

### Rechte und Verbindungen

- Die App hat einen eigenen DB-Nutzer mit nur den Rechten, die sie braucht. Migrationen laufen mit einem zweiten Nutzer.
- Die Verbindungs-URL ist ein Secret (`DATABASE_URL`). Auf Render kommt sie mit `fromDatabase` aus dem Blueprint.
- Connection-Pooling (PgBouncer oder der Pooler von Neon und Supabase), sobald mehrere Instanzen oder Serverless laufen. Sonst gehen die Verbindungen aus.
- Nur verschlüsselte Verbindungen (`sslmode=require`).

### Daten und Datenschutz

- Keine echten Kundendaten in Tests, lokal oder in Preview-Umgebungen. Testdaten kommen aus einem Seed-Skript.
- Personendaten nur so lange speichern, wie nötig. Löschen muss möglich sein (DSGVO Art. 17).
- Region in der EU wählen, wenn die Nutzer in der EU sind.

---

## E-Mail

**Frage:** Login-Link, Bestätigung, Rechnung: Kommt die Mail an, und nicht im Spam?

| Werkzeug | Gut für | Achtung |
| --- | --- | --- |
| Resend | einfache API, gute Doku, Vorlagen mit React Email | — |
| Amazon SES | sehr günstig bei viel Volumen | startet in einer Sandbox; mehr Einrichtung |
| Postmark | auf System-Mails spezialisiert, sehr gute Zustellung | kein dauerhafter Free-Tier |
| Cloudflare Email Service | Senden aus Workers | Senden seit April 2026 in Public Beta, braucht Workers Paid |
| Cloudflare Email Routing | Empfang: `hallo@deine-domain.at` an ein Postfach oder einen Worker | kostenlos; nur Weiterleitung, kein Postfach |

**Zum Start:** Resend zum Senden, Cloudflare Email Routing zum Empfangen.

**Regeln**
- Für die Absender-Domain **SPF, DKIM und DMARC** setzen. Der Anbieter zeigt die DNS-Einträge. Ohne sie landen Mails im Spam oder werden abgelehnt; Gmail und Yahoo verlangen das seit 2024.
- DMARC zuerst mit `p=none` und Berichten, dann auf `quarantine` oder `reject` stellen.
- System-Mails und Newsletter trennen, zum Beispiel `mail.deine-domain.at` für System-Mails. Newsletter nur mit Double-Opt-in und Abmelde-Link.
- Antworten auf System-Mails nicht ins Leere laufen lassen: `Reply-To` auf ein echtes Postfach.
- Für jede Vorlage ein Test, der Betreff, Empfänger und Link prüft. Im Test geht keine echte Mail raus.
- Der API-Key ist ein Secret auf Render. Der Anbieter gehört in die Datenschutzerklärung und braucht einen AVV.

---

## Domain und DNS

**Frage:** Wie bekommt das Produkt eine eigene Adresse mit HTTPS?

| Werkzeug | Gut für | Achtung |
| --- | --- | --- |
| Cloudflare | DNS kostenlos, Proxy, DDoS-Schutz, Registrar zum Einkaufspreis | Registrar nur mit DNS bei Cloudflare; nicht jede Länderendung |
| Hetzner | Domains und DNS aus Deutschland, auch Länderendungen | — |
| INWX | Registrar aus Deutschland, viele Endungen, gute API | — |
| Let's Encrypt | freie TLS-Zertifikate | Render, Caddy und Coolify holen sie automatisch |

**So geht es mit Render**
1. Domain kaufen.
2. DNS bei Cloudflare oder beim Registrar verwalten.
3. Im Render-Dashboard die Domain beim Dienst eintragen.
4. Einen `CNAME` (für `www` oder eine Subdomain) oder einen `A`/`ALIAS`-Eintrag (für die Hauptdomain) setzen, wie Render es anzeigt.
5. Render holt das Zertifikat automatisch.

**Regeln**
- Vor dem Kauf prüfen, ob der Registrar `.at` oder `.de` anbietet.
- Domain auf die Firma registrieren, nicht privat. Zwei-Faktor-Login beim Registrar.
- Mit Cloudflare-Proxy vor Render: SSL-Modus „Full (strict)“.
- E-Mail-Einträge (MX, SPF, DKIM, DMARC) gleich mit anlegen.
- Automatische Verlängerung einschalten. Eine abgelaufene Domain ist ein Ausfall.

---

## Hosting

**Frage:** Wo läuft das Produkt, wenn der Free Tier nicht mehr reicht?

| Option | Gut für | Achtung |
| --- | --- | --- |
| Render, bezahlter Plan | weiter wie im Workshop: kein Schlaf, dauerhafte Disk, Postgres, Region Frankfurt | die einfachste Wahl |
| Hetzner (virtuelle und dedizierte Server) | günstig, Rechenzentren in Deutschland und Finnland; Cloud-Server oder eigene Hardware (Dedicated) | du betreibst Updates, Firewall, Backups, TLS, Monitoring |
| DigitalOcean | virtuelle Server (Droplets), Managed Databases, App Platform | Region Frankfurt oder Amsterdam wählen |
| Cloudflare Workers | Serverless nah am Nutzer, mit D1, R2, KV, Queues | anderes Modell: kein dauerhafter Server, eigene Laufzeit; passt gut zu TypeScript |
| Azure (App Service, Container Apps) | Firmenkunden, Microsoft-Umfeld, Startup-Credits | mehr Aufwand und Kosten |
| Coolify, Dokploy | eigenes „Render“ auf dem eigenen Server, Open Source | der Server bleibt deine Aufgabe |
| Kamal, Docker Compose mit Caddy | Deploy per Container auf jeden eigenen Server | mehr Handarbeit |

**Zum Start:** auf Render bleiben, bis Kosten oder Grenzen drücken. Ein eigener Server (virtuell oder dediziert) lohnt sich ab mehreren Diensten oder wenn die Kosten zählen, kostet aber Betriebszeit.

**Regeln**
- Ein `Dockerfile` im Repo hält alle Wege offen. Ein Beispiel liegt in der Vorlage: `Dockerfile.example`.
- Für Nutzer in der EU eine EU-Region wählen.
- Eigener Server (virtuell oder dediziert): SSH nur mit Schlüssel, automatische Sicherheits-Updates (`unattended-upgrades`), Firewall nur für 80, 443 und SSH, Backups des Servers.
- Der Deploy läuft weiter über die Main-Pipeline, nicht per Hand.

---

## Dateien und Object Storage

**Frage:** Wohin mit Uploads, Bildern und Exporten?

Nicht auf die Disk des Servers. Auf Render ist das Dateisystem flüchtig. Eine dauerhafte Disk gibt es nur im bezahlten Plan und nur für eine Instanz. Object Storage skaliert, ist günstig und vom Server unabhängig.

| Werkzeug | Gut für | Achtung |
| --- | --- | --- |
| Cloudflare R2 | keine Gebühren für Downloads (Egress), passt zu Workers | — |
| Amazon S3 | der Standard, sehr viele Optionen | Egress kostet |
| Hetzner Object Storage | Rechenzentren in Deutschland und Finnland | — |
| Backblaze B2 | günstig, gut für Backups | — |
| DigitalOcean Spaces | mit eingebautem CDN | — |
| Supabase Storage | wenn die Daten schon in Supabase liegen, mit Rechten pro Nutzer | — |

Fast alle sprechen die **S3-API**. Der Code nutzt eine S3-Bibliothek (z. B. `boto3`, AWS SDK für JavaScript). Beim Wechsel ändern sich nur Adresse und Schlüssel.

**Zum Start:** Cloudflare R2 oder Hetzner Object Storage in einer EU-Region.

**Regeln**
- Der Browser lädt direkt in den Bucket, über eine **Presigned URL**: Das Backend erzeugt eine kurz gültige URL für genau eine Datei. Die Datei geht nicht durch den eigenen Server.
- In der Datenbank steht nur der Schlüssel der Datei, nicht die Datei.
- Bucket privat. Öffentliche Bilder über ein CDN oder eine eigene Domain ausliefern.
- Typ und Größe vor dem Upload prüfen. Dateinamen selbst vergeben (z. B. UUID), nie den Namen des Nutzers übernehmen.
- Zugangsschlüssel sind Secrets auf Render, mit Rechten nur für diesen Bucket.
- Versionierung oder Lifecycle-Regeln gegen versehentliches Löschen. Alte Exporte automatisch löschen.
- Löscht ein Nutzer sein Konto, gehen seine Dateien mit (DSGVO Art. 17).

**Hintergrund-Jobs:** E-Mails senden, Exporte bauen oder Bilder verkleinern läuft nicht in der Anfrage. Dafür gibt es Queues und geplante Jobs: Render Background Workers und Cron Jobs, Cloudflare Queues, bei Python z. B. Celery oder RQ, bei Node BullMQ.

---

## Login und Rechte

**Frage:** Wer bist du, und was darfst du?

Passwörter nie selbst speichern. Nimm einen Anbieter oder eine geprüfte Bibliothek mit OpenID Connect (OIDC) und Passkeys.

| Werkzeug | Art | Gut für |
| --- | --- | --- |
| Clerk | gehostet, fertige UI | schnellster Start, großzügiger Free-Tier |
| Auth0 | gehostet | Firmenkunden mit SSO und SAML |
| Supabase Auth | gehostet oder selbst | wenn die Daten schon in Supabase liegen |
| Keycloak | Open Source, selbst gehostet | volle Kontrolle, sehr vollständig, aufwendig im Betrieb |
| Zitadel | Open Source, selbst oder gehostet | leichter als Keycloak, mandantenfähig |
| authentik | Open Source, selbst gehostet | gute Oberfläche, viele Protokolle |
| Logto | Open Source, selbst oder gehostet | moderne Alternative zu Auth0 |
| Better Auth | TypeScript-Bibliothek | Daten in der eigenen Datenbank |
| Auth.js | TypeScript-Bibliothek | Next.js und andere TS-Frameworks |

**Zum Start:** Clerk oder Better Auth (TypeScript), Zitadel oder Keycloak, wenn alles selbst gehostet sein muss.

**Regeln**
- **Authentifizierung** (wer bist du) gibst du ab: Login, Passkeys, Zwei-Faktor, Passwort-Reset, Sperre nach Fehlversuchen.
- **Autorisierung** (was darfst du) bleibt im eigenen Backend. Jede Rolle wird serverseitig geprüft, nie nur im Frontend.
- Ein Test pro Rolle und Endpunkt: Was darf ein Gast, ein Nutzer, ein Admin? Auch der Test, dass ein Nutzer die Daten eines anderen nicht sieht.
- Sessions als `HttpOnly`-, `Secure`- und `SameSite`-Cookies. Keine Tokens im `localStorage`.
- Login- und Reset-Endpunkte bekommen ein Rate Limit.
- Für Firmenkunden später SSO (SAML oder OIDC) und SCIM für die Nutzer-Verwaltung.
- Der Anbieter gehört in die Datenschutzerklärung. Bei US-Anbietern das EU-US Data Privacy Framework prüfen.

---

## Zahlungen

**Frage:** Wie kommt Geld rein, und wer kümmert sich um Steuer und Rechnungen?

Die wichtigste Entscheidung ist nicht der Anbieter, sondern das Modell:

| Modell | Anbieter | Du machst | Gebühren |
| --- | --- | --- | --- |
| Du verkaufst selbst | Stripe, Mollie | Umsatzsteuer je EU-Land (OSS), Rechnungen, Rückerstattungen, Mahnungen | geringer |
| Merchant of Record | Paddle, Lemon Squeezy | fast nichts davon: Der Anbieter verkauft in deinem Namen und erledigt Steuer, Rechnungen und Rückerstattungen | höher |

| Anbieter | Gut für |
| --- | --- |
| Stripe | Zahlungen, Abos, Rechnungen, Kundenportal; Stripe Tax berechnet die Steuer |
| Mollie | Anbieter aus den Niederlanden, EU-Zahlarten wie EPS, iDEAL, Klarna, SEPA |
| Paddle | Merchant of Record für SaaS |
| Lemon Squeezy | Merchant of Record für kleine SaaS und digitale Produkte (gehört seit 2024 zu Stripe) |

**Zum Start:** Für ein kleines Team, das Software an Privatkunden in mehreren EU-Ländern verkauft, ist ein Merchant of Record oft einfacher. Wer an Firmen oder nur im Inland verkauft, fährt mit Stripe oder Mollie meist günstiger. Klär das mit der Steuerberatung.

**Steuer in der EU:** Wer digitale Leistungen an Privatkunden in anderen EU-Ländern verkauft, zahlt ab 10.000 Euro Umsatz EU-weit die Umsatzsteuer des Kundenlandes. Gemeldet wird über das OSS-Verfahren (One-Stop-Shop).

**Regeln**
- Kartendaten nie selbst verarbeiten. Nur Checkout oder Payment-Element des Anbieters nutzen. Sonst gilt PCI-DSS in voller Breite.
- Freischalten erst, wenn der **Webhook** die Zahlung bestätigt. Nie auf den Redirect nach dem Checkout vertrauen.
- Webhooks mit der Signatur prüfen und idempotent verarbeiten: Jedes Ereignis wirkt nur einmal, auch wenn es zweimal kommt.
- In Tests und Pipeline nur Testmodus und Test-Keys. Live-Keys sind Secrets auf Render.
- Für jeden Zahlungs-Status ein Test: bezahlt, fehlgeschlagen, erstattet, Abo gekündigt.
- AGB, Widerrufsbelehrung und Preise mit Steuer stehen, bevor die erste Zahlung kommt (siehe „Impressum und Datenschutz“).

---

## Impressum und Datenschutz

Keine Rechtsberatung. Prüf vor dem Start mit WKO, IHK oder einer Anwältin.

| Pflicht | Österreich | Deutschland |
| --- | --- | --- |
| Impressum | § 5 ECG, Offenlegung nach § 25 MedienG | § 5 DDG (früher TMG) |
| Cookies und Endgerät | § 165 Abs. 3 TKG 2021 | § 25 TDDDG (früher TTDSG) |
| Datenschutz | DSGVO und DSG | DSGVO und BDSG |

- **Impressum:** von jeder Seite aus mit einem Klick erreichbar. Die WKO hat Muster je Rechtsform. In Österreich kann ein Eintrag in „Firmen A–Z“ Teile abdecken.
- **Datenschutzerklärung (DSGVO Art. 13):** nennt jeden Dienst, der Daten bekommt: Hosting, Datenbank, E-Mail, Fehler-Tracking, Analytics, Login. Dazu Zweck, Rechtsgrundlage, Speicherdauer und die Rechte der Nutzer.
- **Auftragsverarbeitungsvertrag (AVV, DSGVO Art. 28):** mit jedem Anbieter, der Personendaten verarbeitet. Die meisten bieten ihn im Dashboard an.
- **US-Anbieter:** prüfen, ob sie unter dem EU-US Data Privacy Framework zertifiziert sind.
- **Verzeichnis der Verarbeitungstätigkeiten:** eine Liste, welche Daten wofür wo liegen. Die Tabelle aus der Datenschutzerklärung ist ein guter Start.
- **Bezahlte Angebote:** AGB, Widerrufsbelehrung, Preise mit Steuer, Pflichtangaben auf der Rechnung.
- **Barrierefreiheit:** Seit Juni 2025 gilt für viele Online-Angebote an Verbraucher das Barrierefreiheitsgesetz (AT: BaFG, DE: BFSG). Kleinstunternehmen sind teils ausgenommen. Der axe-Check aus dem Workshop ist ein guter Anfang.

---

## Cookies und Analytics

**Frage:** Nutzen die Leute das Produkt so, wie wir dachten? Miss zuerst das Erfolgsmaß aus `Produktvision.md`.

| Werkzeug | Cookies | Gut für |
| --- | --- | --- |
| Cloudflare Web Analytics | nein | kostenlos, Seitenaufrufe und Ladezeit |
| Plausible | nein | einfache Zahlen, EU-Hosting, Open Source |
| Umami | nein | Open Source, selbst hostbar |
| Matomo | einstellbar | Open Source, ohne Cookies betreibbar, sehr vollständig |
| PostHog | einstellbar | Produkt-Analytics, Funnels, Feature Flags, Session Replay, EU-Cloud |
| Google Analytics 4 | ja | Marketing und Werbung |

**Zum Start:** Cloudflare Web Analytics oder Plausible. Ein Ereignis für das Erfolgsmaß, zum Beispiel „Eintrag angelegt“.

**Regeln**
- Technisch nötige Cookies (Session, Sprache, Warenkorb) brauchen keine Einwilligung.
- Alles andere erst nach Einwilligung. Vor dem Klick lädt kein Tracking-Skript.
- Im Banner ist „Ablehnen“ so leicht wie „Akzeptieren“: gleiche Ebene, gleiche Größe.
- Google Analytics braucht ein Consent-Management (CMP) und Consent Mode v2.
- Auch Analytics ohne Cookies gehört in die Datenschutzerklärung. Ob dann keine Einwilligung nötig ist, hängt von Einstellung und Land ab.
- Session Replay erfasst viel. Eingabefelder maskieren, nur mit Einwilligung.

---

## Performance und SEO

**Frage:** Lädt die Seite schnell genug, und finden Leute sie über die Suche?

| Werkzeug | Gut für |
| --- | --- |
| Lighthouse | Performance, SEO, Barrierefreiheit und Best Practices im Labor messen; in Chrome eingebaut |
| Lighthouse CI | dieselbe Messung als Check in der PR-Pipeline, mit Budget |
| PageSpeed Insights | Core Web Vitals echter Chrome-Nutzer (Felddaten) plus Lighthouse |
| Google Search Console | Indexierung, Suchbegriffe, Klicks, Fehler; Sitemap einreichen |
| Bing Webmaster Tools | dasselbe für Bing (und damit für viele AI-Suchen) |
| Grafana k6 | Lasttest der API: Wie viele Nutzer gleichzeitig, bevor es langsam wird? |
| CDN (Cloudflare, Render) | statische Dateien und Bilder nah am Nutzer, mit Cache |
| Schema.org | strukturierte Daten (JSON-LD) für Rich Results |

### Performance

**Core Web Vitals** sind Googles Messgrößen für das Nutzererlebnis. Sie fließen ins Ranking ein. Gemessen wird beim 75. Perzentil der Seitenaufrufe:

| Messgröße | Was sie misst | Gut |
| --- | --- | --- |
| LCP (Largest Contentful Paint) | Wann das größte Element sichtbar ist | unter 2,5 s |
| INP (Interaction to Next Paint) | Wie schnell die Seite auf Eingaben reagiert | unter 200 ms |
| CLS (Cumulative Layout Shift) | Wie stark das Layout beim Laden springt | unter 0,1 |

**Regeln**
- Ein Performance-Budget in der Pipeline: Lighthouse CI mit Mindest-Score (z. B. 90) und eine Grenze für die Bundle-Größe. Ein langsamer PR ist dann rot wie ein roter Test.
- Bilder als WebP oder AVIF, in der richtigen Größe, mit `loading="lazy"` und festen `width`/`height` (gegen Layout-Sprünge).
- Fonts selbst hosten und vorladen. Das ist auch Datenschutz: Google Fonts vom Google-Server überträgt die IP-Adresse der Nutzer.
- Statische Dateien mit langem Cache und Hash im Dateinamen ausliefern. Kompression (Brotli oder gzip) einschalten.
- Datenbank: Indizes für jede häufige Abfrage, keine Abfrage pro Listeneintrag (N+1).
- Lasttests mit k6 laufen selten und separat, gegen eine Test-Umgebung, nie ohne Absprache gegen Produktion.

### SEO

SEO zählt vor allem für die Landing Page und öffentliche Inhalte. Für eine App hinter einem Login zählt es kaum.

**Regeln**
- Jede öffentliche Seite hat einen eigenen `<title>` und eine `<meta name="description">`.
- Sprechende URLs (`/preise`, nicht `/?p=3`), eine kanonische URL (`<link rel="canonical">`).
- `sitemap.xml` und `robots.txt` im Root. Die Sitemap in der Search Console einreichen.
- Open-Graph- und Twitter-Card-Tags mit Bild, damit geteilte Links gut aussehen.
- Inhalt steht im HTML. Eine Single-Page-App rendert erst per JavaScript; für öffentliche Seiten Server-Side Rendering oder Prerendering nutzen.
- Semantisches HTML: eine `h1` pro Seite, Überschriften in Reihenfolge, Alt-Texte für Bilder. Das hilft SEO und Barrierefreiheit zugleich.
- Seiten, die nicht in die Suche sollen (Admin, private Bereiche), bekommen `noindex`.

---

## Team und Prozess

**Frage:** Was heute eine Person mit Agent macht, macht morgen ein Team. Was muss dazu fest sein?

| Baustein | Wofür |
| --- | --- |
| GitHub Issues und Projects (oder Linear) | Tasks als Issues, mit dem PR verknüpft. Der Vault bleibt für Vision, Requirements, Design und ADRs. |
| Branch-Regeln (Rulesets) | „PR ok“ ist Pflicht, mindestens eine Freigabe durch einen Menschen, kein direkter Push auf `main` |
| `CODEOWNERS` | legt fest, wer welche Teile prüft |
| CodeQL oder Semgrep | scannt den eigenen Code auf Fehler und Lücken |
| Argos | vergleicht die Bilder jedes PR mit dem Stand auf `main` und zeigt, was sich ungewollt verändert hat (Dienst, Open Source) |
| Schemathesis | erzeugt aus der OpenAPI-Beschreibung viele Anfragen an die API und findet Abstürze und falsche Antworten (Open Source) |
| Preview-Umgebungen | eine Test-Instanz pro PR (Render braucht dafür einen Pro-Workspace) oder eine feste Staging-Umgebung |
| Feature Flags | Deploy und Release trennen (PostHog, Unleash, Flagsmith, Cloudflare Flagship) |
| DORA-Kennzahlen | Deploy-Häufigkeit, Durchlaufzeit, Fehlerquote, Zeit bis zur Behebung |

**Sicherheit über den Workshop hinaus**
- Security-Header, Rate Limits, Längenprüfung und Agent-Sicherheit gelten schon im Workshop (Schritt 9).
- Für ein Produkt kommen dazu: Rate Limits über mehrere Instanzen (gemeinsamer Zähler in Redis/Valkey oder das Rate Limiting von Cloudflare), ein WAF und regelmäßige Prüfung nach OWASP ASVS.
- Schutz vor Bots bei Formularen: Cloudflare Turnstile oder ein ähnliches CAPTCHA ohne Tracking.

**Der Mensch bleibt verantwortlich.** Der Agent schreibt und prüft vor. Mergen und deployen entscheidet ein Mensch, bis die Pipeline das Vertrauen verdient hat. Der DORA-Report 2025 zeigt: AI erhöht den Durchsatz, aber auch die Instabilität. Teams mit kleinen PRs, schnellem Feedback und strengem Review profitieren am meisten.

Branch-Regeln auf privaten Repos brauchen je nach Funktion einen bezahlten GitHub-Plan.

---

## Links

**Logs und Fehler**
- Sentry: https://sentry.io · Python: https://docs.sentry.io/platforms/python/ · Source Maps: https://docs.sentry.io/platforms/javascript/sourcemaps/
- GlitchTip: https://glitchtip.com
- Better Stack: https://betterstack.com
- Grafana Loki: https://grafana.com/oss/loki/
- Uptime Kuma: https://github.com/louislam/uptime-kuma
- Render Logs und Log-Streams: https://render.com/docs/logging · https://render.com/docs/log-streams

**Traces und Metriken**
- OpenTelemetry: https://opentelemetry.io · Python Zero-Code: https://opentelemetry.io/docs/zero-code/python/ · Node: https://opentelemetry.io/docs/zero-code/js/
- Grafana Cloud: https://grafana.com/products/cloud/
- Prometheus: https://prometheus.io
- Die vier goldenen Signale (Google SRE): https://sre.google/sre-book/monitoring-distributed-systems/

**Datenbank**
- PostgreSQL: https://www.postgresql.org
- Render Postgres: https://render.com/docs/postgresql · Key Value: https://render.com/docs/key-value
- Neon: https://neon.com · Supabase: https://supabase.com · PlanetScale: https://planetscale.com
- Turso: https://turso.tech · Cloudflare D1: https://developers.cloudflare.com/d1/
- MongoDB: https://www.mongodb.com · Valkey: https://valkey.io · Redis: https://redis.io
- Alembic: https://alembic.sqlalchemy.org · SQLAlchemy: https://www.sqlalchemy.org · Django Migrations: https://docs.djangoproject.com/en/stable/topics/migrations/
- Prisma Migrate: https://www.prisma.io/docs/orm/prisma-migrate · Drizzle: https://orm.drizzle.team · Kysely: https://kysely.dev
- golang-migrate: https://github.com/golang-migrate/migrate · Atlas: https://atlasgo.io · Flyway: https://www.red-gate.com/products/flyway/
- Expand and contract: https://martinfowler.com/bliki/ParallelChange.html
- PgBouncer: https://www.pgbouncer.org

**E-Mail**
- Resend: https://resend.com · React Email: https://react.email
- Amazon SES: https://aws.amazon.com/ses/
- Postmark: https://postmarkapp.com
- Cloudflare Email Service: https://developers.cloudflare.com/email-service/ · Email Routing: https://developers.cloudflare.com/email-routing/
- Gmail-Regeln für Absender: https://support.google.com/a/answer/81126

**Domain und DNS**
- Cloudflare Registrar: https://www.cloudflare.com/products/registrar/
- Hetzner Domains: https://www.hetzner.com/domainregistration
- INWX: https://www.inwx.de
- Let's Encrypt: https://letsencrypt.org
- Render Custom Domains: https://render.com/docs/custom-domains

**Hosting**
- Render Preise: https://render.com/pricing · Pre-Deploy-Command: https://render.com/docs/deploys#pre-deploy-command
- Hetzner Cloud: https://www.hetzner.com/cloud
- DigitalOcean: https://www.digitalocean.com
- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Azure App Service: https://azure.microsoft.com/products/app-service · Container Apps: https://azure.microsoft.com/products/container-apps
- Coolify: https://coolify.io · Dokploy: https://dokploy.com · Kamal: https://kamal-deploy.org · Caddy: https://caddyserver.com

**Dateien und Zahlungen**
- Cloudflare R2: https://developers.cloudflare.com/r2/ · Amazon S3: https://aws.amazon.com/s3/ · Hetzner Object Storage: https://www.hetzner.com/storage/object-storage/ · Backblaze B2: https://www.backblaze.com/cloud-storage · DigitalOcean Spaces: https://www.digitalocean.com/products/spaces · Supabase Storage: https://supabase.com/storage
- Presigned URLs (S3): https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
- Render Background Workers und Cron Jobs: https://render.com/docs/background-workers · https://render.com/docs/cronjobs
- Stripe: https://stripe.com · Webhooks: https://docs.stripe.com/webhooks · Stripe Tax: https://stripe.com/tax
- Mollie: https://www.mollie.com · Paddle: https://www.paddle.com · Lemon Squeezy: https://www.lemonsqueezy.com
- EU One-Stop-Shop (OSS): https://vat-one-stop-shop.ec.europa.eu

**Login**
- Clerk: https://clerk.com · Auth0: https://auth0.com · Supabase Auth: https://supabase.com/auth
- Keycloak: https://www.keycloak.org · Zitadel: https://zitadel.com · authentik: https://goauthentik.io · Logto: https://logto.io
- Better Auth: https://www.better-auth.com · Auth.js: https://authjs.dev
- Passkeys: https://passkeys.dev · OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html

**Recht**
- WKO Website-Impressum: https://www.wko.at/internetrecht/website-impressum
- DSGVO: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- EU-US Data Privacy Framework: https://www.dataprivacyframework.gov
- Barrierefreiheit (EU-Richtlinie 2019/882): https://eur-lex.europa.eu/eli/dir/2019/882/oj

**Analytics**
- Cloudflare Web Analytics: https://www.cloudflare.com/web-analytics/
- Plausible: https://plausible.io · Umami: https://umami.is · Matomo: https://matomo.org · PostHog: https://posthog.com
- Google Consent Mode: https://developers.google.com/tag-platform/security/guides/consent

**Performance und SEO**
- Lighthouse: https://developer.chrome.com/docs/lighthouse · Lighthouse CI: https://github.com/GoogleChrome/lighthouse-ci
- Core Web Vitals: https://web.dev/articles/vitals · PageSpeed Insights: https://pagespeed.web.dev
- Google Search Console: https://search.google.com/search-console · Bing Webmaster Tools: https://www.bing.com/webmasters
- Google SEO-Grundlagen: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Schema.org: https://schema.org · Open Graph: https://ogp.me
- Grafana k6: https://k6.io

**Team und Sicherheit**
- GitHub Rulesets: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- CODEOWNERS: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
- Linear: https://linear.app
- CodeQL: https://codeql.github.com · Semgrep: https://semgrep.dev
- Argos: https://argos-ci.com · Schemathesis: https://schemathesis.io
- Render Preview-Umgebungen: https://render.com/docs/preview-environments
- Unleash: https://www.getunleash.io · Flagsmith: https://www.flagsmith.com
- Cloudflare Turnstile: https://developers.cloudflare.com/turnstile/
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- DORA: https://dora.dev
