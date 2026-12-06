---
type: knowledge-base
category: technisch
project: AskBoard
status: template
---
# Technische Dokumentation: AskBoard

> **Workshop-Aufgabe (Schritt 10):** Nach dem Deploy auf Render prüft dein AI-Agent den echten Code und synchronisiert alle Pfade, Endpunkte, Befehle und Abweichungen hier.

## 1. Repository-Struktur
```text
askboard/
├── AGENTS.md                   # Verbindliche Regeln für AI-Agents
├── render.yaml                 # Render Hosting Blueprint (IaC)
├── .github/workflows/pr.yml    # PR: nur betroffene Tests, Gitleaks
├── .github/workflows/main.yml  # main: volle Suite, Gitleaks, Trivy
├── docs/                       # Obsidian Vault (Vision, Architektur, Tasks, KB)
├── backend/                    # Python + FastAPI + SQLite + Pytest
├── frontend/                   # Vite + React + TypeScript
└── e2e/                        # Playwright Multi-Context E2E Suite
```

## 2. Lokales Setup & Entwicklung
```bash
# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend (zweites Terminal)
cd frontend
npm install
npm run dev
```

## 3. Tests & Quality Gates
```bash
# Backend Lint & Unit/API Tests
cd backend && ruff check . && pytest -v

# Frontend Typecheck & Production Build
cd frontend && npm run build

# Playwright E2E Tests (startet FastAPI + gebaute SPA)
cd e2e && npx playwright test
npx playwright show-report
```

## 4. API-Referenz & Datenbank
- Vollständige Spezifikation: [[02-Architektur/Architektur|Architektur & API-Vertrag]]
- Interaktive OpenAPI-Doku lokal: `http://localhost:8000/docs`
- Datenbankpfad konfigurierbar via Umgebungsvariable `DATABASE_PATH`.

## 5. Deployment & Betrieb auf Render
- Deployment erfolgt automatisch über `render.yaml` Blueprint bei Push auf `main` (nach grüner CI).
- **Build Command:** Baut `frontend/dist` und installiert Python-Dependencies.
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- **Healthcheck:** `GET /api/health` → `200 {"status": "ok"}`.
- **Bekannte Einschränkung (Free Tier):** SQLite liegt unter `/tmp/askboard.db` (flüchtig bei Redeploy/Spin-Down; siehe [[02-Architektur/ADR-001-Stack-und-Deployment|ADR-001]]).

## 6. Abweichungen vom ursprünglichen Plan
*(Wird am Ende von Schritt 10 dokumentiert — falls nichts abwich, explizit „Keine“ vermerken.)*
