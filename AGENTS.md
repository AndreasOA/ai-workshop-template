# AGENTS.md — AskBoard Workshop Leitplanken

Diese Datei gilt für alle AI-Agents und Sub-Agents in diesem Repository.

## Setup-Hilfe
- Fragt jemand nach dem Setup (GitHub CLI, Obsidian, Vordix-MCP, Render, Secrets), führe ihn Schritt für Schritt durch `PROJEKT-INTRO.md` im Repo-Root und prüfe jeden Schritt mit einem Befehl.

## Arbeitsweise mit Sub-Agents
- Rollen-Dateien liegen je Agent bereit: `.claude/agents/`, `.codex/agents/`, `.opencode/agents/`, `.agents/agents/` (Antigravity), `.github/agents/` (Copilot), `.gemini/agents/` (Gemini CLI, nur `implementer` und `reviewer`).
- **Session + Sub-Agents:** Arbeitest du als normale Haupt-Session, gib jeden Task an den Sub-Agenten `implementer` und lass ihn danach vom Sub-Agenten `reviewer` prüfen. Lies selbst nur deren Zusammenfassung und die `state.md`.
- **Drei Ebenen:** Läufst du als `hauptsession`, gib Epics an `manager`. Der manager verteilt an `implementer` und `reviewer`.

## Projekt & Single Source of Truth
- Produktvision, Architektur, Requirements, Epics, Tasks und Knowledge Base liegen im Obsidian-Vault unter `docs/`.
- **Task-Format (`agenttasks.dev`-Stil):** Jeder Task ist ein eigener Ordner unter `docs/05-Tasks/<epic>/<task-id>/` (Beispiel: `docs/05-Tasks/epic-01-kern/t01-setup-healthcheck/`). Der Epic-Ordner hat eine eigene `task.md`; er ist erst fertig, wenn alle Tasks darin fertig sind.
  Jeder Task-Ordner enthält:
  - `task.md` (YAML-Frontmatter mit `status`, `depends_on`, `gates` + die 4 Pflichtteile: Ist-Zustand, Zielzustand, Verifikation, Ansatz)
  - `state.md` (aktueller Fortschritt, Gates, Beweis-Outputs und Resume-Point für die nächste Session)
- Lies vor jedem Task zuerst `docs/02-Architektur/Architektur.md`, `docs/03-Requirements/Requirements.md` sowie `task.md` **und** `state.md` des jeweiligen Task-Ordners.

## Tech Stack (verbindlich)
- **Backend:** Python 3.12+, FastAPI, SQLite, Pydantic v2, `pytest`, `ruff`.
- **Frontend:** Vite, React, TypeScript (strict), semantisches HTML (accessible labels & roles für Playwright).
- **E2E Tests:** Playwright (TypeScript, Chromium).
- **Hosting:** Render Single Web Service (`render.yaml`) — in Production liefert FastAPI das gebaute `frontend/dist` aus.

## Dependency & Supply-Chain Security (`https://security.vordix.ai/`)
- Prüfe **vor jedem** `pip install` oder `npm install` alle neuen Pakete über Vordix Security (MCP `check_packages` auf `https://security.vordix.ai/mcp` oder per `curl`).
- Installiere **niemals** Pakete mit Verdict `do_not_install` (Malware) oder `does_not_exist` (Slopsquatting).
- Prüfe **nach** dem Installieren bzw. vor dem Release das Lockfile (`package-lock.json` / `requirements.txt`) via:
  ```bash
  curl -sS --data-binary @frontend/package-lock.json 'https://security.vordix.ai/v1/check/file?filename=package-lock.json'
  ```

## Arbeitsregeln
1. **Kein Scope Creep:** Halte dich strikt an `task.md` und die Non-Goals in `docs/01-Vision/Produktvision.md`. Kein Login/OAuth, kein WebSocket-Overkill.
2. **Test-First (TDD):** Schreibe für neue Backend-Endpunkte und Business-Regeln zuerst fehlschlagende `pytest`-Tests (RED), dann die minimale Implementierung (GREEN).
3. **Verifikation & Handover (`state.md`):** Ein Task ist erst `done`, wenn alle Gates in `task.md` grün sind. Trage den echten Test-Output und Commit-Hash in `state.md` ein, bevor du `status: done` in `task.md` setzt.
4. **Playwright-Qualität:** Nutze `getByRole`, `getByLabel`, `getByTestId`. Niemals `waitForTimeout(...)`. Jeder E2E-Test erstellt seinen eigenen isolierten Raum.
5. **Sicherheit:** Niemals Secrets, Tokens oder Klartext-PINs ins Repo, Logs oder Frontend-Bundle schreiben. Nur parametrisierte SQL-Queries verwenden.
6. **Doku synchron halten:** Aktualisiere nach Änderungen `docs/06-Knowledge-Base/Technische-Doku.md` bzw. `Fachliche-Doku.md`.

## Beweis im PR (sichtbare Änderungen)
- Ändert ein Task etwas Sichtbares (Frontend oder ein ganzes Feature), schreib `e2e/tests/pr-proof.spec.ts` neu. Die Datei zeigt immer den aktuellen PR; ihre alte Version wird ersetzt.
- Der Test läuft den Ablauf des Features mit echten Prüfungen durch und speichert drei Dateien: `proof/desktop.png` (1440 × 900), `proof/phone.png` (390 × 844) und bei einem Ablauf `proof/flow.webm` (unter 30 Sekunden).
- Die PR-Pipeline lädt die Dateien hoch und verlinkt sie als Kommentar im PR. Committe `e2e/proof/` nie; es steht in `.gitignore`.
- Keine echten Personendaten, Tokens oder PINs auf den Bildern.

```ts
import { test, expect } from '@playwright/test';

test.use({ video: { mode: 'on', size: { width: 1280, height: 720 } } });

test('Beweis: T05 Moderator blendet Frage aus', async ({ page }) => {
  await page.goto('/');
  // Ablauf des Features, mit echten Prüfungen
  await expect(page.getByRole('heading', { name: 'AskBoard' })).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: 'proof/desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'proof/phone.png', fullPage: true });

  await page.close();
  await page.video()?.saveAs('proof/flow.webm');
});
```

## Lokale Befehle
- Backend starten: `cd backend && uvicorn app.main:app --reload --port 8000`
- Backend testen: `cd backend && pytest -v`
- Frontend starten: `cd frontend && npm run dev`
- Frontend bauen & prüfen: `cd frontend && npm run build`
- E2E testen: `cd e2e && npx playwright test`
