---
version: 2
id: t00-walking-skeleton
title: "T00: Walking Skeleton mit Pipeline und Render"
epic: "[[epic-00-grundgeruest]]"
status: scheduled       # scheduled | in_progress | blocked | done
priority: high
owner: team
depends_on: []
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

Bezug: [[NFR-S1-Security-Header]] (AC-S1) · [[Architektur]] · [[ADR-001-Stack]] · [[DESIGN]]

> Dieser Task kommt mit dem Template und passt zu jedem Stack: Was „der Stack“ heißt, steht in [[ADR-001-Stack]]. In Schritt 5 ergänzt der Agent nur Pakete, Dateien und Befehle.

## 1. Ist-Zustand
- Stack, Design und Task-Baum sind freigegeben. Es gibt noch keinen App-Code: `backend/`, `frontend/` und `e2e/` fehlen.
- `.github/workflows/`, `.github/dependabot.yml` und `render.yaml` sind noch das Beispiel der Vorlage (Python und Node). Die Test-Jobs werden darum übersprungen.
- Die Haupt-Session hat Werkzeuge und Pakete geprüft und installiert; Manifeste und Lockfiles liegen auf dem Branch dieses Tasks (siehe Ansatz, Schritt 1).

## 2. Zielzustand

### App
- `GET /api/health` antwortet `200`.
- `/` liefert eine leere Seite mit dem Produktnamen als `<h1>`, im Look aus `docs/04-Design/tokens.css`. Das Backend liefert das gebaute Frontend selbst aus.
- Keine Features und keine Datenbank-Zugriffe. Die kommen mit den nächsten Tasks.

### Qualität und Tests
- Linter, Formatter und strenge Typen laufen mit den Regeln aus `AGENTS.md`, „Code-Qualität“.
- Es gibt mindestens je einen Unit-Test für Backend und Frontend.
- Playwright läuft unter `e2e/`, wie in `AGENTS.md` („Tech Stack“) beschrieben. `e2e/tests/pr-proof.spec.ts` zeigt die leere Seite.

### Sicherheit
- Jede Antwort trägt die Security-Header aus [[NFR-S1-Security-Header]].

### Pipeline
- `pr.yml` und `main.yml` passen in Pfaden, Versionen und Befehlen zum Stack. Auch die Erkennung der geänderten Teile passt, damit kein Test-Job still übersprungen wird.
- In `dependabot.yml` sind die Blöcke für die Paketmanager des Stacks aktiv.

### Render
- `render.yaml` passt zum Stack: `runtime`, `buildCommand`, `startCommand` und Versionen. Der Healthcheck zeigt auf `/api/health`.
- Alle Namen aus `envVars`, deren Wert die Person einträgt, stehen auch in `.env.example`.

### Doku
- „Lokale Befehle“ in `AGENTS.md` sind ausgefüllt. [[Technische-Doku]] beschreibt Aufbau, Befehle und Deploy.

## 3. Verifikation

### Vor dem Merge
- [ ] Unit-Tests grün: Health `200`, Security-Header auf `/` und `/api/health` (AC-S1), `/` liefert die Seite.
- [ ] Linter, Formatter, Typprüfung und Build grün, mit den Befehlen aus „Lokale Befehle“.
- [ ] `cd e2e && npx playwright test --project=chromium` grün.
- [ ] Jedes Lockfile mit Vordix geprüft, kein offener Befund (Befehl in `AGENTS.md`). Kein Workflow installiert ein Paket ohne feste Version.
- [ ] „PR ok“ grün. Im Pipeline-Lauf sind Backend, Frontend und E2E gelaufen, nicht übersprungen.

### Nach dem Merge (die Person)
- [ ] Render einrichten: `WORKSHOP-ABLAUF.md`, Schritt 6a, „Live auf Render“.
- [ ] `<URL>/api/health` antwortet `200`. Der Agent trägt die Live-URL in [[Technische-Doku]] ein.

## 4. Ansatz
1. **Haupt-Session, vor dem Start des Sub-Agenten:** Branch anlegen, Werkzeuge und Pakete des Stacks mit Vordix prüfen und installieren, auch Linter und Test-Werkzeuge. Alle Versionen festnageln und jedes Lockfile prüfen (`AGENTS.md`, „Alles festnageln“), dann Manifeste und Lockfiles committen. Gate `packages_checked` in der State-Datei abhaken.
2. **Ab hier der `implementer`:** Tests zuerst schreiben (RED): Health, Security-Header, Startseite.
3. Minimal implementieren bis grün (GREEN), dann aufräumen (REFACTOR).
4. Linter, Typen und Playwright einrichten.
5. Workflows, `dependabot.yml`, `render.yaml` und `.env.example` anpassen.
6. Doku nachziehen: „Lokale Befehle“ und [[Technische-Doku]].
7. Verifikations-Output in `t00-walking-skeleton-state.md` festhalten und `status: done` setzen.
8. PR öffnen. Bei grünem „PR ok“ als bereit melden; die Person mergt.
