# AI-Workshop-Template

Startpunkt für den Workshop „Software Development with AI“. Du baust an einem Tag dein eigenes kleines Web-Produkt, mit Frontend und Backend, zusammen mit einem Coding-Agenten. Den Stack wählst du selbst.

## Loslegen
```bash
gh repo create mein-projekt --template AndreasOA/ai-workshop-template --private --clone
cd mein-projekt
```
Starte deinen Coding-Agenten in diesem Ordner und ruf `/workshop-setup` auf (Codex: `$workshop-setup`). Er richtet den Rest ein.
Dann folge [`WORKSHOP-ABLAUF.md`](WORKSHOP-ABLAUF.md): der Leitfaden mit allen Schritten von Setup bis live, mit Skills, Prompts und Links.

## Inhalt
| Pfad | Zweck |
| --- | --- |
| `WORKSHOP-ABLAUF.md` | Alle Schritte von Setup bis live: Skills, Prompts, Haltepunkte, Ressourcen |
| `VOM-WORKSHOP-ZUM-PRODUKT.md` | Was nach dem Workshop für ein echtes Produkt dazukommt: Betrieb, Datenbank, E-Mail, Domain, Hosting, Login, Recht, Analytics, Team |
| `.agents/skills/` | Die sechs Schritt-Skills für alle Agents: `workshop-setup`, `vision`, `requirements`, `design`, `architecture`, `task-tree`. `.claude/skills/` verweist für Claude Code darauf |
| `.claude/settings.json` | Sperrt `.env` für Claude Code |
| `AGENTS.md` | Regeln für jeden Agenten (`CLAUDE.md` und `GEMINI.md` importieren sie) |
| `docs/` | Dein Obsidian-Vault: die Grenzen des Workshops, leere Seiten für Vision, Requirements, Design (`DESIGN.md`), Architektur, dazu die Vorlage für Tasks und der erste Task `t00-walking-skeleton`. Reihenfolge: Architektur und Stack, Task-Baum, Walking Skeleton, Features |
| `.claude/`, `.codex/`, `.opencode/`, `.agents/`, `.github/agents/`, `.gemini/` | Rollen für Sub-Agents, je Werkzeug (Codex ohne `hauptsession`, Gemini nur `implementer` und `reviewer`) |
| `scripts/worktree.mjs` | Bereitet je Task einen Git-Worktree vor, damit zwei Tasks parallel laufen (Regeln in `docs/00-Start/Arbeiten-mit-Sub-Agents.md`) |
| `.github/workflows/pr.yml` | PR-Pipeline: nur betroffene Tests, Gitleaks, Trivy bei neuen Paketen |
| `.github/workflows/main.yml` | Nach dem Merge: volle Suite, Gitleaks, Trivy; erst dann deployt Render |
| `.github/dependabot.yml` | Hält die gepinnten Actions aktuell, mit 3 Tagen Wartezeit; Blöcke für pip, npm und Docker schaltest du im Walking Skeleton (`t00`) frei |
| `e2e/` | Start für Playwright: `playwright.config.ts`, Bildschirmgrößen und der Rahmen für den Beweis-Test (`proof-test.ts`). Die Tests kommen mit dem Walking Skeleton |
| `.prettierrc`, `.prettierignore` | Ein Format für `frontend/` und `e2e/` |
| `.env.example` | Namen der Secrets für lokal, nie Werte; die Werte kommen auf Render ins Dashboard |
| `Dockerfile.example`, `.dockerignore.example` | Beispiel für den Betrieb mit Docker, ohne Wirkung, bis du Docker wählst (Schritt 4, „Nativ oder Docker?“) |
| `render.yaml` | Hosting auf Render, Deploy nach grüner CI (Beispiel, das Walking Skeleton passt es an deinen Stack an) |
