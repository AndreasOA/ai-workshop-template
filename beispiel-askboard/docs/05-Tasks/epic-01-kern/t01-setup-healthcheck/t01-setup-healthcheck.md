---
version: 2
id: t01-setup-healthcheck
title: "T01: Walking Skeleton: Grundgerüst live auf Render"
epic: "[[epic-01-kern]]"
status: scheduled
priority: high
owner: fullstack
depends_on: []
gates:
  - packages_checked
  - tests_red
  - tests_green
  - pr_ok
---
# T01: Walking Skeleton: Grundgerüst live auf Render

Bezug: [[02-Architektur/ADR-001-Stack|ADR-001]] · [[02-Architektur/Architektur|Architektur]]

> Walking Skeleton: das kleinste Grundgerüst, das schon den ganzen Weg geht, vom Code über die Pipeline bis live. Jeder spätere Task geht denselben Weg.

## 1. Ist-Zustand
Das Repository enthält nur `AGENTS.md`, die Workflows aus dem Template und den Obsidian-Vault in `docs/`. Es gibt keinen Code und keinen Render-Dienst.

## 2. Zielzustand
- `backend/` enthält eine FastAPI-App (`app/main.py`) mit `GET /api/health` → `200 {"status": "ok"}`, `requirements.txt` und `tests/test_health.py`.
- `frontend/` enthält eine Vite + React + TypeScript App mit Dev-Proxy `/api` → `http://localhost:8000` und sauberem `npm run build`.
- FastAPI serviert die gebaute SPA aus `frontend/dist/` (inkl. Fallback auf `index.html` für Nicht-API-Routen).
- Eine Middleware setzt die Security-Header aus [[Requirements]] NFR-5 auf jede Antwort (AC-12).
- Linter und Formatter sind eingerichtet und prüfen die Komplexität: `ruff` mit `C901` (`max-complexity = 10`) und `D` (Docstrings), ESLint mit `complexity: ["error", 10]`.
- `pr.yml`, `main.yml` und `render.yaml` passen zum Stack. `.github/dependabot.yml` überwacht zusätzlich `pip` (`backend/`) und `npm` (`frontend/`, `e2e/`).
- `e2e/` enthält einen ersten Playwright-Test: die Startseite lädt.
- Der Dienst läuft auf Render, `/api/health` liefert 200.

## 3. Verifikation
- [ ] Alle installierten Python- & npm-Pakete wurden vorab über `https://security.vordix.ai/` geprüft (`packages_checked`).
- [ ] `cd backend && ruff check . && pytest` grün, inkl. Tests für `/api/health` (AC-10) und die Security-Header (AC-12), vorher rot (`tests_red`); `cd frontend && npm run lint && npm run build` grün (`tests_green`).
- [ ] PR-Pipeline mit „PR ok“ grün (`pr_ok`).
- Nach dem Merge prüft die Person: Main-Pipeline grün, `curl https://<app>.onrender.com/api/health` → `200 {"status": "ok"}`.

## 4. Ansatz
1. Vorgesehene Pakete (`fastapi`, `uvicorn`, `pydantic`, `pytest`, `httpx`, `ruff`, `vite`, `react`, `typescript`, `eslint`, `@playwright/test`) über `security.vordix.ai` prüfen.
2. `backend/` inkl. `tests/test_health.py` aufsetzen: Test rot, Code, Test grün.
3. `frontend/` mit Vite + React + TypeScript + `/api`-Proxy aufsetzen und bauen. Static-File-Auslieferung in FastAPI einbauen.
4. Linter-Regeln für Komplexität und Docstrings eintragen.
5. Workflows, `render.yaml` und `dependabot.yml` anpassen. State-Datei mit Beweis, `status: done`, PR öffnen, bei grünem „PR ok“ als bereit melden.
6. Die Person mergt und verbindet den Render-Blueprint. Danach prüft sie `/api/health` und trägt die Live-URL in `Technische-Doku.md` ein.
