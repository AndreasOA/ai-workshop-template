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
  - pr_ok
---
# T06: Playwright-E2E-Suite und Beweis im PR

Bezug: [[03-Requirements/Requirements|Requirements]] (`AC-1`–`AC-12`) · [[02-Architektur/ADR-001-Stack|ADR-001]]

## 1. Ist-Zustand
Pipeline und Render-Deploy laufen seit [[t01-setup-healthcheck]]. Es gibt nur den Start-Test in `e2e/`. Kein Test deckt den ganzen Ablauf mit Student und Moderator ab.

## 2. Zielzustand
- `e2e/tests/askboard.spec.ts` ist die E2E-Ebene für `AC-1`–`AC-12` (die API-Tests liegen in t01–t05), gegen FastAPI + gebaute `frontend/dist`, inkl. Multi-Context Student + Moderator.
- `e2e/tests/pr-proof.spec.ts` zeigt den Ablauf Frage stellen, voten, anpinnen als Handy-Bild, Desktop-Bild und Video.
- Ein axe-Check prüft Start- und Raum-Seite auf Barrierefreiheit (keine Verstöße der Stufe „serious“ oder „critical“).
- Lockfiles wurden vor Release über `https://security.vordix.ai/` geprüft.

## 3. Verifikation
- [ ] `@axe-core/playwright` vor Install via `security.vordix.ai` geprüft (`packages_checked`).
- [ ] `cd e2e && npx playwright test` lokal 100 % grün ohne `waitForTimeout` (`e2e_green`).
- [ ] PR-Pipeline grün, der PR-Kommentar verlinkt die drei Beweis-Dateien (`pr_ok`).
- Nach dem Merge prüft die Person: Main-Pipeline grün, Live-Smoke-Test am Handy auf der Render-URL.

## 4. Ansatz
1. `@axe-core/playwright` über `security.vordix.ai` prüfen und in `e2e/` installieren.
2. `playwright.config.ts` (`webServer` startet FastAPI mit Temp-DB) & Multi-Context-Tests in `askboard.spec.ts` schreiben.
3. `pr-proof.spec.ts` und den axe-Check schreiben, Lockfiles auditieren.
4. `t06-e2e-beweis-state.md` aktualisieren, `status: done` setzen, PR öffnen und bei grünem „PR ok“ als bereit melden.
