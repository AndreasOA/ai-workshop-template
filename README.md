# AI-Workshop-Template

Startpunkt für den Workshop „Software Development with AI“. Du baust an einem Tag dein eigenes kleines Web-Produkt, mit Frontend und Backend, zusammen mit einem Coding-Agenten. Den Stack wählst du selbst.

## Loslegen
```bash
gh repo create mein-projekt --template AndreasOA/ai-workshop-template --private --clone
cd mein-projekt
```
Dann folge [`WORKSHOP-ABLAUF.md`](WORKSHOP-ABLAUF.md): der Leitfaden mit allen Schritten von Setup bis live, mit Skills, Prompts und Links.

## Inhalt
| Pfad | Zweck |
| --- | --- |
| `WORKSHOP-ABLAUF.md` | Alle Schritte von Setup bis live: Skills, Prompts, Haltepunkte, Ressourcen |
| `VOM-WORKSHOP-ZUM-PRODUKT.md` | Was nach dem Workshop für ein echtes Produkt dazukommt: Betrieb, Datenbank, E-Mail, Domain, Hosting, Login, Recht, Analytics, Team |
| `.claude/settings.json` | Sperrt `.env` für Claude Code |
| `AGENTS.md` | Regeln für jeden Agenten (`CLAUDE.md` und `GEMINI.md` verweisen darauf) |
| `docs/` | Dein Obsidian-Vault: leere Seiten für Vision, Requirements, Design (`DESIGN.md`), Architektur, dazu die Vorlage für Tasks |
| `beispiel-askboard/docs/` | Ausgefülltes Beispiel (AskBoard, ein Live-Q&A-Board), zum Nachschauen |
| `.claude/`, `.codex/`, `.opencode/`, `.agents/`, `.github/agents/`, `.gemini/` | Rollen für Sub-Agents, je Werkzeug (Codex ohne `hauptsession`, Gemini nur `implementer` und `reviewer`) |
| `.github/workflows/pr.yml` | PR-Pipeline: nur betroffene Tests, Gitleaks, Trivy bei neuen Paketen |
| `.github/workflows/main.yml` | Nach dem Merge: volle Suite, Gitleaks, Trivy; erst dann deployt Render |
| `.github/dependabot.yml` | Hält die gepinnten Actions aktuell, mit 7 Tagen Wartezeit; Blöcke für pip und npm schaltest du im Walking Skeleton frei |
| `.env.example` | Namen der Secrets für lokal, nie Werte; die Werte kommen auf Render ins Dashboard |
| `render.yaml` | Hosting auf Render, Deploy nach grüner CI (Beispiel, an deinen Stack anpassen) |
