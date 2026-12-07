---
version: 2
id: t06-e2e-beweis
title: "T06: Playwright-E2E-Suite und Beweis im PR"
epic: "[[epic-02-moderation-live]]"
status: scheduled
priority: high
owner: qa
depends_on:
  - "[[t05-moderator-filter]]"
gates:
  - packages_checked
  - e2e_green
  - ci_green
  - live_healthy
---
# T06: Playwright-E2E-Suite und Beweis im PR

Bezug: [[03-Requirements/Requirements|Requirements]] (`AC-1`–`AC-10`) · [[02-Architektur/ADR-001-Stack-und-Deployment|ADR-001]]

## 1. Ist-Zustand
Pipeline und Render-Deploy laufen seit [[t01-setup-healthcheck]]. Es gibt nur den Start-Test in `e2e/`. Kein Test deckt den ganzen Ablauf mit Student und Moderator ab.

## 2. Zielzustand
- `e2e/tests/askboard.spec.ts` deckt `AC-1`–`AC-10` ab, gegen FastAPI + gebaute `frontend/dist`, inkl. Multi-Context Student + Moderator.
- `e2e/tests/pr-proof.spec.ts` zeigt den Ablauf Frage stellen, voten, anpinnen als Handy-Bild, Desktop-Bild und Video.
- Ein axe-Check prüft Start- und Raum-Seite auf Barrierefreiheit (keine Verstöße der Stufe „serious“ oder „critical“).
- Lockfiles wurden vor Release über `https://security.vordix.ai/` geprüft.

## 3. Verifikation
- [ ] `@axe-core/playwright` vor Install via `security.vordix.ai` geprüft (`packages_checked`).
- [ ] `cd e2e && npx playwright test` lokal 100 % grün ohne `waitForTimeout` (`e2e_green`).
- [ ] PR-Pipeline grün, der PR-Kommentar verlinkt die drei Beweis-Dateien, Main-Pipeline grün (`ci_green`).
- [ ] Live-Smoke-Test am Handy auf der Render-URL (`live_healthy`).

## 4. Ansatz
1. `@axe-core/playwright` über `security.vordix.ai` prüfen und in `e2e/` installieren.
2. `playwright.config.ts` (`webServer` startet FastAPI mit Temp-DB) & Multi-Context-Tests in `askboard.spec.ts` schreiben.
3. `pr-proof.spec.ts` und den axe-Check schreiben, Lockfiles auditieren, PR öffnen.
4. Nach dem Merge Live-Smoke-Test am Handy, `t06-e2e-beweis-state.md` aktualisieren, `status: done` setzen.
