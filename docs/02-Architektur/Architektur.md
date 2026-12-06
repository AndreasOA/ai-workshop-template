---
type: architecture
project: AskBoard
status: draft
---
# Architektur & Stack: AskBoard

Siehe auch [[02-Architektur/ADR-001-Stack-und-Deployment|ADR-001: Stack & Single-Service Deployment]].

## Systemüberblick

```mermaid
flowchart LR
    B["Browser (Handy / Desktop)"] -->|"HTTP / JSON + Static UI"| API["FastAPI (Python 3.12)"]
    API -->|"sqlite3 / SQLAlchemy"| DB[("SQLite DB")]
    E2E["Playwright E2E"] -->|"Chromium Multi-Context"| API
```

## Tech Stack
- **Backend:** Python 3.12+, FastAPI, Uvicorn, Pydantic v2, SQLite (`DATABASE_PATH` konfigurierbar), `pytest`, `httpx`, `ruff`.
- **Frontend:** Vite, React, TypeScript (strict). Im Dev-Modus proxyt Vite `/api` auf `http://localhost:8000`.
- **E2E Tests:** Playwright (TypeScript, Chromium) gegen die real gebaute Anwendung.
- **CI/CD:** GitHub Actions: `.github/workflows/pr.yml` prüft nur, was ein PR ändert; `.github/workflows/main.yml` läuft nach dem Merge mit voller Suite, Gitleaks und Trivy. Render deployt erst, wenn main grün ist.
- **Hosting:** Render Single Web Service (`render.yaml`). FastAPI serviert in Production `frontend/dist` inkl. SPA-Fallback auf `index.html`.

## Datenmodell (SQLite)

### `rooms`
| Spalte | Typ | Beschreibung |
| --- | --- | --- |
| `id` | INTEGER PK | Interne ID |
| `join_code` | TEXT UNIQUE | Kurzcode (z. B. `WORKSHOP-42`, Großbuchstaben) |
| `title` | TEXT | Titel des Raums |
| `moderator_pin_hash` | TEXT | Hash des Moderator-PINs (niemals im Klartext zurückgeben!) |
| `created_at` | TEXT | ISO-8601 UTC Timestamp |

### `questions`
| Spalte | Typ | Beschreibung |
| --- | --- | --- |
| `id` | INTEGER PK | Fragen-ID |
| `room_id` | INTEGER FK | Verweis auf `rooms.id` |
| `text` | TEXT | Fragetext (5–280 Zeichen) |
| `author` | TEXT | Optionaler Name (Default: `"Anonym"`) |
| `pinned` | INTEGER | `0` oder `1` |
| `answered` | INTEGER | `0` oder `1` |
| `created_at` | TEXT | ISO-8601 UTC Timestamp |

### `question_votes`
| Spalte | Typ | Beschreibung |
| --- | --- | --- |
| `question_id` | INTEGER FK | Verweis auf `questions.id` |
| `voter_id` | TEXT | Browser-Session-ID (`X-Voter-Id`) |
| `UNIQUE(question_id, voter_id)` | Constraint | Verhindert Doppel-Upvotes |

## API-Vertrag (REST)

| Methode | Pfad | Beschreibung | Auth / Header |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Healthcheck → `{"status": "ok"}` | – |
| `POST` | `/api/rooms` | Raum erstellen (`{title, join_code?}`) → liefert `join_code`, `title`, `moderator_pin` (einmalig!) | – |
| `GET` | `/api/rooms/{code}` | Raum-Metadaten abrufen (ohne PIN!) | – |
| `GET` | `/api/rooms/{code}/questions` | Fragen abrufen (`?sort=top\|newest&status=open\|answered\|all`) | optional `X-Voter-Id` (für `voted_by_me`) |
| `POST` | `/api/rooms/{code}/questions` | Frage einreichen (`{text, author?}`) | – |
| `POST` | `/api/rooms/{code}/questions/{id}/vote` | Upvote abgeben (idempotent je `X-Voter-Id`) | `X-Voter-Id` (Pflicht) |
| `PATCH` | `/api/rooms/{code}/questions/{id}` | Moderator-Aktion (`{pinned?, answered?}`) | `X-Moderator-Pin` (Pflicht) |
| `DELETE` | `/api/rooms/{code}/questions/{id}` | Frage löschen | `X-Moderator-Pin` (Pflicht) |
| `POST` | `/api/rooms/{code}/moderator/verify` | Prüft PIN (`{"pin": "..."}`) → `200` oder `403` | – |
