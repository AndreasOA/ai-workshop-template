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
- [[t01-setup-healthcheck|T01: Walking Skeleton, live auf Render]]
- [[t02-rooms-questions-api|T02: Räume & Fragen API]]
- [[t03-upvoting-sorting|T03: Upvoting & Sortierung]]
- [[t04-student-ui|T04: Student-UI in Vite]]

## Epic-Verifikation
- [ ] `cd backend && pytest -v` komplett grün.
- [ ] `cd frontend && npm run build` ohne TypeScript-Fehler.
- [ ] Lockfiles gegen `https://security.vordix.ai/` geprüft.
- [ ] Manueller Durchstich im Browser (Raum → Frage → Upvote → Reload) erfolgreich.

## Epic-Ziel
Am Ende von Epic 1 läuft AskBoard End-to-End, lokal und live auf Render (seit T01): Ein Teilnehmer kann einen Raum erstellen, Fragen stellen, upvoten und nach einem Browser-Reload alle Daten unverändert sehen.

## Definition of Done (Epic 1)
- Alle neuen Pakete über `https://security.vordix.ai/` geprüft.
- `pytest` im Backend komplett grün.
- `npm run build` im Frontend (inkl. TypeScript-Check) ohne Fehler.
- Manueller Smoke-Test im Browser (Raum → Frage → Upvote → Reload) bestanden.
- In jedem Task-Ordner sind Task-Datei (`status: done`) und State-Datei (Evidence) aktualisiert.
