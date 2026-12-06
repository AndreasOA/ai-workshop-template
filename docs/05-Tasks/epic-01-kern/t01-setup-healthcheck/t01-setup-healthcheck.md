---
version: 2
id: t01-setup-healthcheck
title: "T01: Projekt-Setup & Healthcheck"
epic: "[[epic-01-kern]]"
status: scheduled
priority: high
owner: fullstack
depends_on: []
gates:
  - packages_checked
  - tests_green
  - verified
---
# T01: Projekt-Setup & Healthcheck

## 1. Ist-Zustand
Das Repository enthält nur `AGENTS.md` und den Obsidian-Vault in `docs/`. Weder Python-Backend noch Vite-Frontend existieren.

## 2. Zielzustand
- `backend/` enthält eine FastAPI-App (`app/main.py`) mit `GET /api/health` → `200 {"status": "ok"}`, `requirements.txt` und `tests/test_health.py`.
- `frontend/` enthält eine Vite + React + TypeScript App mit Dev-Proxy `/api` → `http://localhost:8000` und sauberem `npm run build`.
- Wenn `frontend/dist/` existiert, serviert FastAPI die gebaute SPA (inkl. Fallback auf `index.html` für Nicht-API-Routen).

## 3. Verifikation
- [ ] Alle installierten Python- & npm-Pakete wurden vorab über `https://security.vordix.ai/` geprüft.
- [ ] `cd backend && pytest` → `test_health.py` grün.
- [ ] `cd frontend && npm run build` → erzeugt `frontend/dist/index.html` ohne Fehler.
- [ ] FastAPI liefert `/api/health` und `/` (gebaute App) mit HTTP `200`.

## 4. Ansatz
1. Vorgesehene Pakete (`fastapi`, `uvicorn`, `pydantic`, `pytest`, `httpx`, `ruff`, `vite`, `react`, `typescript`) über `security.vordix.ai` prüfen.
2. `backend/` inkl. `tests/test_health.py` aufsetzen und `pytest` grün laufen lassen.
3. `frontend/` mit Vite + React + TypeScript + `/api`-Proxy aufsetzen und bauen.
4. Static-File-Auslieferung von `frontend/dist` in FastAPI einbauen.
5. Beweise in `t01-setup-healthcheck-state.md` eintragen, `status: done` setzen und committen.
