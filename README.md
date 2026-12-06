# AI-Workshop-Template

Startpunkt für den Workshop „Software Development with AI“. Du baust an einem Tag dein eigenes kleines Web-Produkt, mit Frontend und Backend, zusammen mit einem Coding-Agenten. Den Stack wählst du selbst.

## Loslegen
```bash
gh repo create mein-projekt --template AndreasOA/ai-workshop-template --private --clone
cd mein-projekt
```
Dann folge [`PROJEKT-INTRO.md`](PROJEKT-INTRO.md) Schritt für Schritt, oder lass deinen Agenten dich durchführen.

## Inhalt
| Pfad | Zweck |
| --- | --- |
| `PROJEKT-INTRO.md` | Setup in acht Schritten |
| `AGENTS.md` | Regeln für jeden Agenten (`CLAUDE.md` und `GEMINI.md` verweisen darauf) |
| `docs/` | Dein Obsidian-Vault: leere Seiten für Vision, Architektur, Requirements, dazu die Vorlage für Tasks |
| `beispiel-askboard/docs/` | Ausgefülltes Beispiel (AskBoard, ein Live-Q&A-Board), zum Nachschauen |
| `.claude/`, `.codex/`, `.opencode/`, `.agents/`, `.github/agents/`, `.gemini/` | Rollen für Sub-Agents, je Werkzeug |
| `.github/workflows/pr.yml` | PR-Pipeline: nur betroffene Tests, Gitleaks, Trivy bei neuen Paketen |
| `.github/workflows/main.yml` | Nach dem Merge: volle Suite, Gitleaks, Trivy; erst dann deployt Render |
| `.github/dependabot.yml` | Hält die gepinnten Actions aktuell |
| `render.yaml` | Hosting auf Render, Deploy nach grüner CI (Beispiel, an deinen Stack anpassen) |
