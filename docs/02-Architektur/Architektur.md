---
type: architecture
status: draft
---
# Architektur

> Kapitel 4, mit `/grill-with-docs`. Entscheidungen stehen als ADR daneben, z. B. [[ADR-001-Stack]].

## Teile und wie sie reden
Frontend, Backend, Daten. Ein Render-Dienst liefert das gebaute Frontend selbst aus.

## API
Endpunkte mit Methode, Pfad, Eingabe, Antwort und Fehlerfällen. Immer dabei: `GET /api/health` → `200`.

## Daten
Was wird gespeichert, wo, und was darf bei einem Neustart verloren gehen?

## Repo-Aufbau
`backend/`, `frontend/`, `e2e/` (Playwright). Die Workflows in `.github/workflows/` erwarten diese Ordner.
