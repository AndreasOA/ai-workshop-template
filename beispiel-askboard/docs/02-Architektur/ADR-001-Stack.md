---
type: adr
id: ADR-001
status: accepted
date: 2026-12-05
---
# ADR-001: Python/FastAPI + Vite Single-Service Deployment auf Render

## Kontext
Wir bauen AskBoard gemeinsam in einem 8-Stunden-Workshop und deployen auf Render (Free Tier). Eine getrennte Auslieferung als Render Static Site (Frontend) + Render Web Service (Backend) würde CORS-Konfiguration, zwei URLs, Environment-Variablen für die API-Base-URL und zwei unabhängige Builds erfordern.

## Entscheidung
| Teil | Wahl | Warum |
| --- | --- | --- |
| Backend | Python 3.15, FastAPI, SQLAlchemy | schnell zu schreiben, OpenAPI eingebaut |
| Frontend | Vite, React, TypeScript | baut zu statischen Dateien, die FastAPI ausliefert |
| UI-Bibliothek | keine, eigenes CSS mit `04-Design/tokens.css` | nur drei Screens, Tokens direkt nutzbar |
| Daten | SQLite (Workshop) | null Setup; später Postgres (ADR-002) |
| Unit-Tests | pytest, httpx | Standard für FastAPI |
| E2E-Tests | Playwright | gleiche Werkzeuge für alle |

Details:
1. **Lokal (Entwicklung):** Vite läuft auf Port `5173` mit Dev-Proxy `/api` → `http://localhost:8000` (FastAPI).
2. **Production & E2E Tests:** `npm run build` erzeugt `frontend/dist/`. FastAPI serviert `/api/*` als REST-API und alle übrigen Pfade als statische Assets inkl. SPA-Fallback auf `frontend/dist/index.html`.
3. **Datenbank:** SQLite für den Workshop (null Infrastruktur-Setup). Die Datenzugriffsschicht bleibt sauber gekapselt, sodass später ein Wechsel auf Render PostgreSQL ohne API-Änderung möglich ist.

## Konsequenzen
- **Positiv:** Genau 1 Render Web Service, 1 URL, 0 CORS-Probleme, identisches Verhalten in Playwright E2E und Production.
- **Negativ / Trade-off:** SQLite im Render Free Tier liegt auf flüchtigem Speicher (nach einem Redeploy oder Spin-Down ist die DB leer). Für einen Workshop akzeptabel; für Dauerbetrieb folgt ADR-002 (PostgreSQL).
