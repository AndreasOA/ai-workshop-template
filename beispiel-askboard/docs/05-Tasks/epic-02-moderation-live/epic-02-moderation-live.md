---
version: 2
id: epic-02-moderation-live
title: "Epic 2: Moderator und E2E-Suite mit Beweis"
status: scheduled
priority: high
containment: true
depends_on:
  - "[[epic-01-kern]]"
---
# Epic 2: Moderator und E2E-Suite mit Beweis

> **Containment-Regel (`agenttasks.dev`):** Dieser Parent-Task schließt erst, wenn alle Child-Tasks grün und verifiziert sind.

## Child-Tasks
- [[t05-moderator-filter|T05: Moderator-Modus & Filter]]
- [[t06-e2e-beweis|T06: Playwright-E2E-Suite und Beweis]]

## Epic-Verifikation
- [ ] `pytest` und `npx playwright test` komplett grün (lokal & in GitHub Actions).
- [ ] Live-URL auf Render antwortet auf `/api/health` mit `200 OK`.
- [ ] Lockfiles vor Release mit `https://security.vordix.ai/` auditiert.
- [ ] Knowledge Base in `06-Knowledge-Base/` synchronisiert.

## Epic-Ziel
AskBoard ist um den Moderator-Modus erweitert, vollständig über Playwright E2E in GitHub Actions abgesichert und in Obsidian dokumentiert. Live auf Render läuft es seit T01.

## Definition of Done (Epic 2)
- Alle `pytest` und `npx playwright test` Tests grün (lokal und in GitHub Actions).
- Live-URL auf Render antwortet auf `/api/health` mit `200 OK`.
- Live-Test mit echten Fragen vom Smartphone erfolgreich.
- Knowledge Base entspricht exakt dem gebauten Stand.
