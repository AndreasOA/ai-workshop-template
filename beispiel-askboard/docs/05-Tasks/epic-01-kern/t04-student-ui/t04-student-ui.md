---
version: 2
id: t04-student-ui
title: "T04: Student-UI in Vite"
epic: "[[epic-01-kern]]"
status: scheduled
priority: high
owner: frontend
depends_on:
  - "[[t01-setup-healthcheck]]"
  - "[[t03-upvoting-sorting]]"
gates:
  - build_green
  - e2e_green
  - verified
---
# T04: Student-UI in Vite

Bezug: [[03-Requirements/Requirements|Requirements]] (`FR-1`–`FR-5`, `NFR-1`, `NFR-4`) · [[02-Architektur/Architektur|Architektur]]

## 1. Ist-Zustand
Das Backend stellt alle Endpoints für Räume, Fragen, Upvotes und Sortierung bereit; das Vite-Frontend zeigt noch nur das Starter-Template.

## 2. Zielzustand
- **Startseite (`/`):** Formular „Raum erstellen“ (`Raum-Titel`, optional `Wunsch-Code`, Button `Raum erstellen`) inkl. einmaliger Anzeige von `join_code` & `moderator_pin` + Formular „Raum beitreten“ (`Join-Code`, Button `Beitreten`).
- **Raum-Ansicht (`/room/{code}`):** Raum-Titel, Join-Code + Link kopieren, Formular „Frage einreichen“ (`Deine Frage`, `Dein Name (optional)`, Button `Frage absenden`), Sortierung (`Top` / `Neueste`), Fragenliste mit `data-testid="vote-count"` & `Upvote`-Button (persistente `voter_id` in `localStorage`), 5s Polling.
- Mobile-First (390×844 ohne horizontales Scrollen) & accessible Labels (`getByRole` / `getByLabel`).
- `e2e/tests/pr-proof.spec.ts` zeigt Raum erstellen, Frage stellen, upvoten als Handy-Bild, Desktop-Bild und Video.

## 3. Verifikation
- [ ] `cd frontend && npm run build` (inkl. `tsc`) erfolgreich (`build_green`).
- [ ] `cd e2e && npx playwright test tests/pr-proof.spec.ts` grün (`e2e_green`).
- [ ] Manueller Check gegen laufendes Backend: Raum → Frage → Upvote → Reload bestanden (`verified`).

## 4. Ansatz
0. Design: [[DESIGN]] gilt verbindlich. Nur Tokens aus `04-Design/tokens.css`, Layout nach `04-Design/mockups/start.html` und `04-Design/mockups/raum.html`.
1. Typisierten API-Client (`frontend/src/api.ts`) gemäß `Architektur.md` anlegen.
2. Startseite und Raum-Ansicht mit semantischem HTML umsetzen.
3. Responsive Styling & 5s Polling ergänzen.
4. `pr-proof.spec.ts` neu schreiben.
5. Build & Browser-Test prüfen, `t04-student-ui-state.md` aktualisieren, `status: done` setzen und committen.
