---
version: 2
id: t05-moderator-filter
title: "T05: Moderator-Modus & Filter"
epic: "[[epic-02-moderation-live]]"
status: scheduled
priority: high
owner: fullstack
depends_on:
  - "[[t04-student-ui]]"
gates:
  - tests_red
  - tests_green
  - build_green
  - e2e_green
  - verified
---
# T05: Moderator-Modus & Filter

Bezug: [[03-Requirements/Requirements|Requirements]] (`FR-5`, `FR-6`, `AC-7`, `AC-8`, `AC-9`, `NFR-2`)

## 1. Ist-Zustand
Teilnehmer können Fragen stellen und upvoten, aber Moderatoren können noch keine Fragen anpinnen, als beantwortet markieren, löschen oder nach Status filtern.

## 2. Zielzustand
- **Backend:**
  - `POST /api/rooms/{code}/moderator/verify` prüft PIN (Constant-Time-Hash-Vergleich) → `200 {"valid": true}` oder `403`.
  - `PATCH /api/rooms/{code}/questions/{id}` (`X-Moderator-Pin`) setzt `pinned` / `answered` (falscher/fehlender PIN → `403`).
  - `DELETE /api/rooms/{code}/questions/{id}` (`X-Moderator-Pin`) löscht Frage (sonst `403`).
  - `GET /api/rooms/{code}/questions?status=open|answered|all` filtert korrekt (Default: `open`).
- **Frontend:**
  - Filter-Tabs (`Offen`, `Beantwortet`, `Alle`).
  - Moderator-Panel (`Moderator-PIN` + Button `Entsperren`, Fehler bei falschem PIN).
  - Aktions-Buttons nach Entsperren: `Anpinnen` / `Entpinnen`, `Beantwortet` / `Wieder öffnen`, `Löschen` + `Angepinnt`-Badge.
- `e2e/tests/pr-proof.spec.ts` zeigt Entsperren, Anpinnen und Filter „Beantwortet“.

## 3. Verifikation
- [ ] TDD: `pytest`-Tests für AC-7 (`403`), AC-8 (Pin + Sortierung), AC-9 (Beantwortet + Filter), AC-11 (`429` nach 5 falschen PINs), Rate Limit für `PATCH` und `DELETE` (NFR-6) und Delete (`tests_red` → `tests_green`).
- [ ] `cd frontend && npm run build` grün (`build_green`).
- [ ] `cd e2e && npx playwright test tests/pr-proof.spec.ts` grün (`e2e_green`).
- [ ] `ruff check .` sauber (`verified`).

## 4. Ansatz
0. Design: [[DESIGN]] gilt verbindlich. Nur Tokens aus `04-Design/tokens.css`, Layout nach `04-Design/mockups/moderator.html`.
1. Backend-Tests zuerst (RED), dann PIN-Check, `PATCH`, `DELETE` & Filter implementieren (GREEN).
2. Frontend um Filter-Tabs und Moderator-Panel erweitern (PIN niemals im Bundle hartcodieren).
3. `pr-proof.spec.ts` neu schreiben.
4. Verifizieren, `t05-moderator-filter-state.md` aktualisieren, `status: done` setzen und committen.
