---
type: architecture
status: draft
---
# Architektur

> Schritt 4, mit dem Skill `architecture`. Bezug: [[Requirements]].

## Teile und wie sie reden
Frontend, Backend, Daten. Ein Render-Dienst liefert das gebaute Frontend selbst aus.

## API
Endpunkte mit Methode, Pfad, Eingabe, Antwort und Fehlerfällen. Immer dabei: `GET /api/health` → `200`.

## Daten
Was wird gespeichert, wo, und was darf bei einem Neustart verloren gehen?

## Sicherheit
Wo im Aufbau sitzen Security-Header, Rate Limits, Eingabeprüfung und PIN? Bezug: [[NFR-S1-Security-Header]] · [[NFR-S2-Rate-Limits]] · [[NFR-S3-Eingaben]] · [[NFR-S4-PIN]] und `AGENTS.md`, „Sicherheit hinter Render“.

## Entscheidungen
Jede Entscheidung, bei der ihr Alternativen abgewogen habt, ist eine eigene Datei `ADR-00N-<thema>.md` in diesem Ordner. Hier steht je ein Satz mit Link.
- [[ADR-001-Stack]]: Stack und Deployment

## Repo-Aufbau
`backend/`, `frontend/`, `e2e/` (Playwright). Die Workflows in `.github/workflows/` erwarten diese Ordner.
