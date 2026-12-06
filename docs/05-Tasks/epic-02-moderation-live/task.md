---
version: 2
id: epic-02-moderation-live
title: "Epic 2: Moderator, E2E Quality Gates, CI & Render Live-Deploy"
status: scheduled
priority: high
containment: true
depends_on:
  - epic-01-kern
---
# Epic 2: Moderator, Quality Gates & Live-Deploy

> **Containment-Regel (`agenttasks.dev`):** Dieser Parent-Task schließt erst, wenn alle Child-Tasks grün und verifiziert sind.

## Child-Tasks
- [[05-Tasks/epic-02-moderation-live/t05-moderator-filter/task|T05: Moderator-Modus & Filter]]
- [[05-Tasks/epic-02-moderation-live/t06-e2e-ci-render/task|T06: Playwright E2E, CI & Render Deploy]]

## Epic-Verifikation
- [ ] `pytest` und `npx playwright test` komplett grün (lokal & in GitHub Actions).
- [ ] Live-URL auf Render antwortet auf `/api/health` mit `200 OK`.
- [ ] Lockfiles vor Release mit `https://security.vordix.ai/` auditiert.
- [ ] Knowledge Base in `06-Knowledge-Base/` synchronisiert.

## Epic-Ziel
AskBoard ist um den Moderator-Modus erweitert, vollständig über Playwright E2E in GitHub Actions abgesichert, live auf Render erreichbar und in Obsidian dokumentiert.

## Definition of Done (Epic 2)
- Alle `pytest` und `npx playwright test` Tests grün (lokal und in GitHub Actions).
- Live-URL auf Render antwortet auf `/api/health` mit `200 OK`.
- Live-Test mit echten Fragen vom Smartphone erfolgreich.
- Knowledge Base entspricht exakt dem gebauten Stand.
