---
version: 2
id: epic-02-moderation-live/t06-e2e-ci-render
title: "T06: Playwright E2E, GitHub Actions CI & Render Deploy"
status: scheduled
priority: high
owner: qa-devops
depends_on:
  - epic-02-moderation-live/t05-moderator-filter
gates:
  - packages_checked
  - e2e_green
  - ci_green
  - live_healthy
---
# T06: Playwright E2E, GitHub Actions CI & Render Deploy

Bezug: [[03-Requirements/Requirements|Requirements]] (`AC-1`–`AC-10`) · [[02-Architektur/ADR-001-Stack-und-Deployment|ADR-001]]

## 1. Ist-Zustand
Backend-Tests und Frontend-Build laufen lokal, aber es gibt noch keine End-to-End Browser-Tests, keine GitHub-Actions-Pipeline und kein Live-Hosting auf Render.

## 2. Zielzustand
- `e2e/` enthält Playwright-Suite (`e2e/tests/askboard.spec.ts`), die gegen FastAPI + gebaute `frontend/dist` läuft (inkl. Multi-Context Student + Moderator).
- `.github/workflows/ci.yml` führt `ruff`, `pytest`, `vite build` und `playwright test` automatisch aus und lädt den HTML-Report als Artifact hoch.
- `render.yaml` im Repo-Root ermöglicht Blueprint-Deploy auf Render inkl. `/api/health`.
- Lockfiles wurden vor Release über `https://security.vordix.ai/` geprüft.

## 3. Verifikation
- [ ] `@playwright/test` vor Install via `security.vordix.ai` geprüft (`packages_checked`).
- [ ] `cd e2e && npx playwright test` lokal 100 % grün ohne `waitForTimeout` (`e2e_green`).
- [ ] GitHub Actions auf `main` grün (`ci_green`).
- [ ] `curl https://<app>.onrender.com/api/health` → `200 {"status": "ok"}` + Live-Smoke-Test am Handy (`live_healthy`).

## 4. Ansatz
1. `@playwright/test` über `security.vordix.ai` prüfen und in `e2e/` installieren.
2. `playwright.config.ts` (`webServer` startet FastAPI mit Temp-DB) & Multi-Context-Tests in `askboard.spec.ts` schreiben.
3. `.github/workflows/ci.yml` & `render.yaml` hinzufügen, Lockfiles auditieren, pushen.
4. Render Blueprint verbinden, Deploy & `/api/health` prüfen, `state.md` aktualisieren, `status: done` setzen.
