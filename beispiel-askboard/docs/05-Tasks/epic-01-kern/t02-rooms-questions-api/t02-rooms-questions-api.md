---
version: 2
id: t02-rooms-questions-api
title: "T02: Räume & Fragen API (Backend)"
epic: "[[epic-01-kern]]"
status: scheduled
priority: high
owner: backend
depends_on:
  - "[[t01-setup-healthcheck]]"
gates:
  - tests_red
  - tests_green
  - verified
---
# T02: Räume & Fragen API (Backend)

Bezug: [[03-Requirements/Requirements|Requirements]] (`FR-1`, `FR-2`, `FR-3`) · [[02-Architektur/Architektur|Architektur]]

## 1. Ist-Zustand
Nur `GET /api/health` existiert. Räume und Fragen können noch weder erstellt noch persistent in SQLite gespeichert werden.

## 2. Zielzustand
- SQLite-Datenbank (Pfad via `DATABASE_PATH`, Default `askboard.db`) mit Tabellen `rooms` und `questions`.
- `POST /api/rooms`: Erstellt Raum, liefert `join_code`, `title` und einmalig `moderator_pin`; speichert nur den Hash des PINs.
- `GET /api/rooms/{code}`: Gibt Raum-Metadaten (ohne PIN/Hash) oder `404`.
- `POST /api/rooms/{code}/questions`: Validiert `text` (5–280 Zeichen, getrimmt; sonst `422`), Default `author = "Anonym"`.
- `GET /api/rooms/{code}/questions`: Liefert alle Fragen des Raums.

## 3. Verifikation
- [ ] TDD: Fehlschlagende Tests in `backend/tests/test_askboard_api.py` für AC-1, AC-2, AC-3, `404`, die Längen aus NFR-6 (Raum-Titel 3–80, Name bis 40) und das Rate Limit aus NFR-6 (`429` ab der elften Frage oder dem elften neuen Raum pro Minute) geschrieben & rot laufen lassen (`tests_red`).
- [ ] `cd backend && pytest -v` komplett grün (`tests_green`).
- [ ] `cd backend && ruff check .` meldet 0 Fehler (`verified`).

## 4. Ansatz
1. Tests in `backend/tests/test_askboard_api.py` mit isolierter Temp-SQLite-DB schreiben und RED-Output in `t02-rooms-questions-api-state.md` notieren.
2. `backend/app/db.py`, `schemas.py` und Endpunkte mit parametrisiertem SQL implementieren.
3. `pytest` + `ruff` ausführen, `t02-rooms-questions-api-state.md` aktualisieren, `status: done` setzen und committen.
