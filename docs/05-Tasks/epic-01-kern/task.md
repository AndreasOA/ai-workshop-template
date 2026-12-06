---
version: 2
id: epic-01-kern
title: "Epic 1: Core MVP (Vertikaler Durchstich)"
status: scheduled
priority: high
containment: true
---
# Epic 1: Core MVP

> **Containment-Regel (`agenttasks.dev`):** Dieser Parent-Task kann erst auf `done` gesetzt werden, wenn alle 4 Child-Tasks abgeschlossen und verifiziert sind.

## Child-Tasks
- [[05-Tasks/epic-01-kern/t01-setup-healthcheck/task|T01: Projekt-Setup & Healthcheck]]
- [[05-Tasks/epic-01-kern/t02-rooms-questions-api/task|T02: Räume & Fragen API]]
- [[05-Tasks/epic-01-kern/t03-upvoting-sorting/task|T03: Upvoting & Sortierung]]
- [[05-Tasks/epic-01-kern/t04-student-ui/task|T04: Student-UI in Vite]]

## Epic-Verifikation
- [ ] `cd backend && pytest -v` komplett grün.
- [ ] `cd frontend && npm run build` ohne TypeScript-Fehler.
- [ ] Lockfiles gegen `https://security.vordix.ai/` geprüft.
- [ ] Manueller Durchstich im Browser (Raum → Frage → Upvote → Reload) erfolgreich.

## Epic-Ziel
Am Ende von Epic 1 läuft AskBoard lokal End-to-End: Ein Teilnehmer kann einen Raum erstellen, Fragen stellen, upvoten und nach einem Browser-Reload alle Daten unverändert sehen.

## Definition of Done (Epic 1)
- Alle neuen Pakete über `https://security.vordix.ai/` geprüft.
- `pytest` im Backend komplett grün.
- `npm run build` im Frontend (inkl. TypeScript-Check) ohne Fehler.
- Manueller Smoke-Test im Browser (Raum → Frage → Upvote → Reload) bestanden.
- In jedem Task-Ordner sind `task.md` (`status: done`) und `state.md` (Evidence) aktualisiert.
