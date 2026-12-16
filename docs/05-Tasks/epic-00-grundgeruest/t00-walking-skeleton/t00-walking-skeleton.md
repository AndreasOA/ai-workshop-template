---
version: 2
id: t00-walking-skeleton
title: "T00: Walking Skeleton mit Pipeline und Render"
epic: "[[epic-00-grundgeruest]]"
status: scheduled       # scheduled | in_progress | blocked | done
priority: high
owner: team
depends_on: []
model: standard         # Implementer: günstig | standard | stark (Arbeiten-mit-Sub-Agents.md, „Modell je Task“)
review_model: stark     # Reviewer: standard | stark (Sicherheit), nie günstig
gates:
  - packages_checked
  - tests_red
  - tests_green
  - build_green
  - e2e_green
  - verified
  - pr_ok
---
# T00: Walking Skeleton mit Pipeline und Render

Bezug: [[NFR-S1-Security-Header]] (AC-S1) · [[NFR-S3-Eingaben]] (AC-S5) · [[Architektur]] · [[ADR-001-Stack]] · [[DESIGN]]

> Dieser Task kommt mit dem Template und passt zu jedem Stack: Was „der Stack“ heißt, steht in [[ADR-001-Stack]]. In Schritt 5 ergänzt der Agent nur Pakete, Dateien und Befehle.

## 1. Ist-Zustand
- Stack, Design und Task-Baum sind freigegeben. Es gibt noch keinen App-Code. In `backend/`, `frontend/` und `e2e/` liegen nur die Manifeste und Lockfiles, die die Haupt-Session auf dem Branch dieses Tasks committet hat (siehe Ansatz, Schritt 1). Aus der Vorlage kommen `e2e/playwright.config.ts`, `e2e/viewports.ts`, `e2e/proof-test.ts`, `.prettierrc`, `.prettierignore` und `docs/04-Design/favicon.svg`.
- `.github/workflows/`, `.github/dependabot.yml` und `render.yaml` sind noch das Beispiel der Vorlage (Python und Node), ebenso `Dockerfile.example` und `.dockerignore.example`. Auf `main` werden die Test-Jobs darum übersprungen.

## 2. Zielzustand

### App
- `GET /api/health` antwortet `200`.
- `/` liefert eine leere Seite mit dem Produktnamen als `<h1>`, im Look aus `docs/04-Design/tokens.css`. Das Backend liefert das gebaute Frontend selbst aus. Im `<head>` steht `<meta name="viewport" content="width=device-width, initial-scale=1">`, sonst zeigt ein Handy die Desktop-Seite verkleinert.
- `/favicon.svg` liefert `docs/04-Design/favicon.svg` als `image/svg+xml`. Kopier die Datei dorthin, wo der Build statische Dateien unverändert übernimmt (bei Vite `frontend/public/`), und nenn sie im `<head>` (Zeile in [[Test-Regeln]], „Favicon“).
- Keine Features und keine Datenbank-Zugriffe. Die kommen mit den nächsten Tasks.

### Qualität und Tests
- Linter, Formatter und strenge Typen laufen mit den Regeln aus `AGENTS.md`, „Code-Qualität“.
- Es gibt mindestens je einen Unit-Test für Backend und Frontend. Das Skript `test` in `frontend/package.json` startet die Tests des Frontends; fehlt es, sind beide Pipelines rot.
- Prettier prüft `frontend/` und `e2e/` mit der einen `.prettierrc`. Beide Ordner haben dafür ein Skript `lint`, das die Pipeline aufruft, z. B. `prettier --check . --ignore-path ../.prettierignore`. Fehlt es in einem der Ordner, sind beide Pipelines rot. Kein zweites `.prettierrc`, keine Prettier-Optionen in `package.json` oder im Linter.
- Playwright läuft unter `e2e/`, wie in `AGENTS.md` („Tech Stack“) beschrieben. `webServer` in `e2e/playwright.config.ts` startet das Backend des Stacks auf `E2E_PORT`; das Beispiel dort ist für Python. Braucht die App Werte aus der Umgebung, stehen dort feste Testwerte; die Tests laufen ohne `.env`. Nur `DATABASE_URL` kommt zuerst aus der Umgebung (`process.env.DATABASE_URL ?? '…'`), sonst teilen sich alle Worktrees eine Datenbank. `e2e/tests/pr-proof.spec.ts` zeigt die leere Seite, mit `proofTest` aus `e2e/proof-test.ts` ([[Test-Regeln]], „Beweis-Test“).

### Sicherheit
Die Regeln und der Grund stehen in [[Sicherheit-hinter-Render]], „Jede Antwort“. Sie liegen zentral, damit jeder spätere Endpunkt sie schon hat.
- Jede Antwort trägt die Security-Header aus [[NFR-S1-Security-Header]], auch `404`, `413` und `500`.
- Fehlerantworten enthalten weder die Eingabe noch einen Stacktrace, auch nicht der Standard-Handler des Frameworks für ungültige Eingaben.
- Ein Body über der Grenze aus [[NFR-S3-Eingaben]] bekommt `413`.

### Pipeline
- `pr.yml` und `main.yml` passen in Pfaden, Versionen und Befehlen zum Stack. Auch die Erkennung der geänderten Teile passt, damit kein Test-Job still übersprungen wird.
- In `dependabot.yml` sind die Blöcke für die Paketmanager des Stacks aktiv.

### Render
- `name` in `render.yaml` ist der Name, den die Person gewählt hat. Den Grund nennt `WORKSHOP-ABLAUF.md`, „Live auf Render“.
- `render.yaml` passt zum Stack: `runtime`, `buildCommand`, `startCommand` und Versionen (bei Docker siehe unten). Der Healthcheck zeigt auf `/api/health`, der Server läuft mit genau einem Prozess und ohne Proxy-Header.
- Nennt [[ADR-001-Stack]] Render Postgres, sind `DATABASE_URL` und `databases` in `render.yaml` schon jetzt aktiv, mit `ipAllowList: []`, auch wenn noch nichts die Datenbank nutzt. Sonst sind beide Beispiele gelöscht.
- Alle Namen aus `envVars`, deren Wert die Person einträgt, stehen auch in `.env.example`. Was das Produkt nicht braucht (z. B. `ADMIN_PIN_HASH` ohne Admin-Bereich), ist in beiden Dateien gelöscht. `RENDER_DEPLOY_HOOK_URL` bleibt in `.env.example`.

### Nativ oder Docker
Die Antwort steht in [[ADR-001-Stack]], Zeile „Betrieb“.
- **Nativ:** `Dockerfile.example`, `.dockerignore.example`, der Block `docker` in `dependabot.yml` und die Zeile „Image bauen und starten“ in `AGENTS.md` sind gelöscht, dazu die Zeile zum Beispiel in `README.md`.
- **Docker:**
  - `Dockerfile.example` heißt `Dockerfile`, `.dockerignore.example` heißt `.dockerignore`, beide im Wurzelordner. Die Kopfkommentare beschreiben das Projekt, nicht mehr das Beispiel. Die Zeile in `README.md` nennt die neuen Namen. Damit baut und prüft `main.yml` das Image bei jedem Lauf.
  - Das `Dockerfile` passt zum Stack und behält seine Regeln: mehrere Stufen, das Backend liefert das gebaute Frontend aus, ein Nutzer ohne Root-Rechte, genau ein Prozess, Port aus `$PORT`, feste Versionen mit Digest, kein Secret im Image. Render reicht jede Umgebungsvariable auch als Build-Argument weiter: Schreib darum nie ein `ARG` mit dem Namen eines Secrets.
  - Schreibt die App laut ADR in eine Datei (z. B. SQLite), liegt sie im Container unter `/app/data`, dem einzigen Ordner, in den der Nutzer schreiben darf. Den Pfad bekommt die App aus einer Umgebungsvariable, im `Dockerfile` per `ENV` gesetzt. Sonst löschst du den Ordner aus dem `Dockerfile`.
  - In `render.yaml` steht `runtime: docker`. `buildCommand`, `startCommand` und die Variablen für Sprachversionen (`PYTHON_VERSION`, `NODE_VERSION`) sind gelöscht, denn das regelt das `Dockerfile`.
  - In `dependabot.yml` ist der Block `docker` aktiv.
  - „Lokale Befehle“ in `AGENTS.md` nennt Bauen und Starten: `docker build -t <projektordner> .` und `docker run --rm -e PORT=10000 -p 127.0.0.1:10000:10000 <projektordner>` (Name in Kleinbuchstaben), dazu je Variable, die die App zum Start braucht, ein `-e` mit einem Testwert.

### Doku
- „Lokale Befehle“ in `AGENTS.md` sind ausgefüllt. [[Technische-Doku]] beschreibt Aufbau, Befehle und Deploy und nennt den Ort der Favicon-Kopie.

## 3. Verifikation

### Vor dem Merge
- [ ] Unit-Tests grün: Health `200`, `/` liefert die Seite, `/favicon.svg` das Icon.
- [ ] Unit-Tests zur Sicherheit grün. Wo es noch keinen Endpunkt gibt, nimmt der Test eine Route, die nur im Test existiert:
  - Security-Header auf `/`, `/api/health`, `404`, `413` und auf dem `500` einer Route, die einen Fehler wirft (AC-S1).
  - Body über der Grenze, mit und ohne `Content-Length`, an eine Route, die ihn liest: `413`. Der `500` hat einen festen Text ohne Stacktrace (AC-S5).
  - Ungültige Eingabe mit einem Marker-Text: Der Marker steht nicht in der Antwort.
- [ ] Hat `render.yaml` einen Block `databases`, steht dort `ipAllowList: []`.
- [ ] Linter, Formatter, Typprüfung und Build grün, mit den Befehlen aus „Lokale Befehle“.
- [ ] `cd e2e && npx playwright test --project=chromium` grün, auch mit einem anderen `E2E_PORT` und einmal mit `CI=1` ([[Test-Regeln]], „Welcher Browser“). Ein Test prüft, dass die Startseite keinen Fehler in die Konsole schreibt.
- [ ] Nur bei Docker, mit dem lokal gebauten Image, denn die PR-Pipeline baut es nicht:
  - Der Container startet mit einem anderen `PORT`, z. B. `12345`. `/api/health` antwortet `200`, `/` liefert die Seite.
  - `docker exec <container> id -u` ist nicht `0`. Gibt es `/app/data`, klappt `docker exec <container> touch /app/data/test`.
  - Trivy findet im Image nichts mit `HIGH` oder `CRITICAL`, mit dem Befehl und `TRIVY_IMAGE` aus `main.yml`. Sonst stoppt der erste Lauf auf `main`.
- [ ] Jedes Lockfile mit Vordix geprüft, kein offener Befund (Befehl in `AGENTS.md`). Kein Workflow installiert ein Paket ohne feste Version.
- [ ] „PR ok“ grün. Im Pipeline-Lauf sind Backend, Frontend und E2E gelaufen, nicht übersprungen.

### Nach dem Merge (die Person)
- [ ] Render einrichten: `WORKSHOP-ABLAUF.md`, Schritt 6a, „Live auf Render“. Der Agent führt durch die Punkte und macht am Ende die Live-Prüfung.
- [ ] `<URL>/api/health` antwortet `200`. Die Live-URL kommt im nächsten PR in [[Technische-Doku]], nie per Push auf `main`.

## 4. Ansatz
1. **Haupt-Session, vor dem Start des Sub-Agenten:** Die Person nach dem Namen für den Render-Dienst fragen und ihn dem Sub-Agenten mitgeben. Branch `t00-walking-skeleton` vom aktuellen `main` anlegen, Werkzeuge und Pakete des Stacks mit Vordix prüfen und installieren, auch Linter und Test-Werkzeuge, in `e2e/` `@playwright/test` (ab 1.64) und `@axe-core/playwright`. Alle Versionen festnageln und jedes Lockfile prüfen (`AGENTS.md`, „Alles festnageln“), dann Manifeste und Lockfiles committen. Danach in `e2e/` `npx playwright install chromium`: Jede Playwright-Version braucht ihren eigenen Browser, und der aus Schritt 1.8 in `WORKSHOP-ABLAUF.md` passt nur zur selben Version. Passt er, lädt der Befehl nichts. Fehlen unter Linux Systempakete, gibt die Person `npx playwright install --with-deps chromium` selbst ein (`sudo`). Bei Docker: `docker info` muss antworten, sonst startet oder installiert die Person es. Nimm je Basis-Image die Sprachversion der Workflows und einen Tag, der mindestens 3 Tage alt ist, und trag Tag und Digest im `Dockerfile` ein (`docker buildx imagetools inspect <image>:<tag>`). Vordix prüft keine fertigen Images, das macht Trivy (Verifikation). Gate `packages_checked` in der State-Datei abhaken.
2. **Ab hier der `implementer`:** Tests zuerst schreiben (RED): Health, Startseite, Security-Header, Body-Grenze, Fehlerantworten.
3. Minimal implementieren bis grün (GREEN), dann aufräumen (REFACTOR).
4. Linter, Typen und Playwright einrichten.
5. Workflows, `dependabot.yml`, `render.yaml` und `.env.example` anpassen, dazu „Nativ oder Docker“ umsetzen.
6. Doku nachziehen: „Lokale Befehle“ und [[Technische-Doku]].
7. Code committen. Dann Verifikations-Output und Commit-Hash in `t00-walking-skeleton-state.md` festhalten, Gates abhaken, `status: done` setzen und das committen. `pr_ok` bleibt offen: Das zeigt der PR.
8. Pushen und PR öffnen.
9. **Haupt-Session:** Review durch den `reviewer`. Bei grünem „PR ok“ den PR als bereit melden; die Person mergt, auch im Schnellmodus.
