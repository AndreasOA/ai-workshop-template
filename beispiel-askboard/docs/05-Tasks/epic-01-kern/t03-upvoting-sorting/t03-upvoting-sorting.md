---
version: 2
id: t03-upvoting-sorting
title: "T03: Upvoting & Sortierung"
epic: "[[epic-01-kern]]"
status: scheduled
priority: high
owner: backend
depends_on:
  - "[[t02-rooms-questions-api]]"
gates:
  - tests_red
  - tests_green
  - verified
---
# T03: Upvoting & Sortierung

Bezug: [[03-Requirements/Requirements|Requirements]] (`FR-4`, `FR-5`, `AC-4`, `AC-5`)

## 1. Ist-Zustand
Fragen werden gespeichert und geliefert, unterstützen aber noch keine Upvotes und keine Sortierung nach Votes/Pinned-Status.

## 2. Zielzustand
- Tabelle `question_votes(question_id, voter_id)` mit `UNIQUE(question_id, voter_id)`.
- `POST /api/rooms/{code}/questions/{id}/vote` verlangt Header `X-Voter-Id` (sonst `400`).
- Ein wiederholter Vote derselben `voter_id` auf dieselbe Frage ist idempotent (kein Doppelzählen).
- `GET /api/rooms/{code}/questions?sort=top|newest` liefert `votes` und `voted_by_me` und sortiert:
  - `top` (Default): `pinned DESC, votes DESC, created_at DESC`
  - `newest`: `pinned DESC, created_at DESC`

## 3. Verifikation
- [ ] TDD: `pytest`-Tests für AC-4, AC-5, Sortierung `newest` vs. `top`, fehlenden `X-Voter-Id` Header und das Rate Limit aus NFR-6 (`429` ab dem elften Vote pro Minute) (`tests_red`).
- [ ] Alle Tests in `backend/tests/` grün (`tests_green`).
- [ ] `ruff check .` sauber (`verified`).

## 4. Ansatz
1. Tests schreiben und RED-Output in `t03-upvoting-sorting-state.md` dokumentieren.
2. Tabelle `question_votes`, Endpoint und `INSERT OR IGNORE`-Query implementieren (GREEN).
3. Verifizieren, `t03-upvoting-sorting-state.md` aktualisieren, `status: done` setzen und committen.
