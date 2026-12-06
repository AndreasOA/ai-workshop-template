# Projekt-Intro: Setup Schritt für Schritt

Diese Datei liegt im Root deines Projekt-Repos. Arbeite die Schritte der Reihe nach ab; es sind dieselben acht wie auf der Aufgabenliste im Workshop.
Hakt etwas, frag deinen Coding-Agenten: „Lies `PROJEKT-INTRO.md` und hilf mir bei Schritt 5.“

> **Für den Agenten:** Führe die Person Schritt für Schritt durch diese Liste. Prüfe jeden Schritt mit einem Befehl, bevor du zum nächsten gehst. Installiere kein Paket ohne Vordix-Check (Schritt 7). Lies oder zeige niemals den Inhalt von `.env`.

## 1. GitHub-Account anlegen
Lege einen Account auf github.com/signup an und schalte den Zwei-Faktor-Login ein.

## 2. GitHub CLI installieren und anmelden
Installiere `gh`: `brew install gh` (macOS), `winget install GitHub.cli` (Windows) oder `sudo apt install gh` (Linux).
Melde dich mit `gh auth login` an; das richtet auch `git push` ein. Prüfen: `gh auth status` und `git --version` (fehlt git: Windows `winget install Git.Git`).

## 3. Projekt-Repo auschecken
Lege dein Repo aus dem Workshop-Template an: `gh repo create mein-projekt --template AndreasOA/ai-workshop-template --private --clone`.
Wechsle hinein mit `cd mein-projekt`. Ab jetzt startest du deinen Agenten immer in diesem Ordner.

## 4. Obsidian installieren
Installiere Obsidian von obsidian.md; es ist kostenlos.

## 5. Vault anlegen
**Empfohlen:** *Open folder as vault* → den Ordner `docs/` in deinem Repo. Prüfe, dass `docs/.obsidian/workspace*.json` in `.gitignore` steht.
**Eigener Ordner:** Lege einen Vault an (z. B. `~/Notes/Projekt`), kopiere den Inhalt von `docs/` hinein und frag deinen Agenten: „Mein Vault liegt unter `<Pfad>`. Wie gebe ich dir Lese- und Schreibzugriff auf diesen Ordner?“

## 6. IDE oder Terminal einrichten
Nimm, was du kennst: VS Code, Cursor, JetBrains oder nur ein Terminal. Öffne den Projektordner, nicht deinen Home-Ordner.

## 7. Coding-Agent installieren
Installiere deinen Agenten nach seiner offiziellen Anleitung und melde dich an; ein Abo für etwa 20 $ im Monat reicht. Prüfen: z. B. `claude --version`.
Lies `AGENTS.md` einmal ganz. Für Claude Code enthält `CLAUDE.md` nur die Zeile `@AGENTS.md`; Gemini CLI liest `GEMINI.md` mit demselben Inhalt.
Füge Vordix Security als MCP hinzu; es prüft Pakete vor der Installation. Claude Code: `claude mcp add --transport http vordix-security https://security.vordix.ai/mcp`. Andere Agents: frag deinen Agenten, wie er einen HTTP-MCP-Server hinzufügt. Prüfen: „Prüfe das Paket `express` mit Vordix.“
Installiere die Werkzeuge deines Stacks, z. B. Node.js LTS oder Python 3.12. Prüfen: `node -v` bzw. `python3 --version`.

## 8. Render-Account anlegen
Melde dich auf render.com mit *Sign up with GitHub* an und erlaube den Zugriff auf dein Projekt-Repo; für den Free Tier ist keine Kreditkarte nötig.
Leg noch keinen Dienst an. Deployt wird in Kapitel 7 über *New → Blueprint* mit der `render.yaml` aus deinem Repo.

## Danach: Secrets und erster Commit
Lokale Secrets gehören in `.env` (steht in `.gitignore`), auf Render in *Environment*, in GitHub Actions in *Repository secrets*. Ein Secret im Chat, im Code oder in einem Commit gilt als verbrannt: sofort widerrufen und neu erzeugen.
Committe den Ausgangsstand: `git status` prüfen (keine `.env`), dann `git add -A`, `git commit -m "Setup"` und `git push`.

## Check in einer Minute
```bash
gh auth status
git --version
claude --version          # oder dein Agent
node -v                   # oder: python3 --version
```
Alles grün? Dann bist du bereit für Kapitel 2, die Produktvision.

## Optional: mit Sub-Agents arbeiten
Im Repo liegen vier Rollen für jeden Agenten: `hauptsession`, `manager`, `implementer`, `reviewer`. Der Inhalt ist überall gleich, nur das Dateiformat unterscheidet sich.

**Session + Sub-Agents:** Starte deinen Agenten normal und sag: „Setze den Task `<Ordner>` mit dem implementer um und lass ihn danach vom reviewer prüfen.“

**Drei Ebenen (Haupt-Session → Manager → Sub-Agents):** Starte die Haupt-Session als Rolle `hauptsession` und gib ihr ein Epic.

| Agent | Dateien | Haupt-Session starten | Hinweis |
| --- | --- | --- | --- |
| Claude Code | `.claude/agents/*.md` | `claude --agent hauptsession` | Sub-Agents dürfen standardmäßig bis drei Ebenen tief eigene Sub-Agents starten. |
| Codex CLI | `.codex/agents/*.toml` | `codex`, dann: „Arbeite als Haupt-Session nach AGENTS.md.“ | Ohne Haupt-Session-Datei. Ob ein Sub-Agent weitere Sub-Agents starten darf, ist nicht dokumentiert: sonst die zwei Ebenen nutzen. |
| OpenCode | `.opencode/agents/*.md` | In der TUI mit Tab `hauptsession` wählen | Rechte über `permissions` (V2-Format). |
| Antigravity (`agy`) | `.agents/agents/*.md` | Im Panel `/agents` `hauptsession` wählen | Ein falscher Tool-Name in `tools` kann den Sub-Agenten hängen lassen. |
| Gemini CLI | `.gemini/agents/*.md` | `gemini`, dann: „Arbeite als Haupt-Session nach AGENTS.md.“ | Nur zwei Ebenen: Sub-Agents dürfen keine weiteren Sub-Agents starten. Darum nur `implementer` und `reviewer`. |
| GitHub Copilot | `.github/agents/*.agent.md` | `copilot --agent hauptsession`, in VS Code im Agent-Menü | In VS Code nur mit Einstellung `chat.subagents.allowInvocationsFromSubagents: true` drei Ebenen tief. |

Mehr Sub-Agents heißt mehr Tokens. Für kleine Fixes reicht eine Session.

## Links zum Weiterlesen
Alles, was im Workshop vorkommt, falls du tiefer einsteigen willst.

**Coding-Agents**
- Claude Code: https://code.claude.com/docs
- Codex CLI: https://github.com/openai/codex
- Gemini CLI: https://github.com/google-gemini/gemini-cli
- OpenCode: https://opencode.ai

**Editoren und IDEs**
- VS Code: https://code.visualstudio.com · GitHub Copilot: https://github.com/features/copilot
- JetBrains AI: https://www.jetbrains.com/ai/
- Cursor: https://cursor.com

**Remote und parallele Agents**
- Rex (Superlogical): https://superlogical.com/rex
- Herdr: https://herdr.dev · Code: https://github.com/ogulcancelik/herdr
- T3 Code: https://t3.codes · Code: https://github.com/pingdotgg/t3code
- Capy: https://capy.ai

**Skills und Task-Format**
- skills.sh (Verzeichnis und Installer): https://skills.sh
- Superpowers: https://github.com/obra/superpowers
- Matt Pocock Skills (u. a. grill-me): https://github.com/mattpocock/skills
- agenttasks.dev (Task-Ordner mit `task.md` und `state.md`): https://agenttasks.dev
- Model Context Protocol (MCP): https://modelcontextprotocol.io

**Sub-Agents je Agent (offizielle Doku)**
- Claude Code: https://code.claude.com/docs/en/sub-agents
- Codex: https://developers.openai.com/codex/subagents
- OpenCode: https://opencode.ai/docs/agents
- Antigravity: https://antigravity.google/docs/subagents
- Gemini CLI: https://geminicli.com/docs/core/subagents/
- GitHub Copilot CLI: https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli · VS Code: https://code.visualstudio.com/docs/copilot/customization/custom-agents

**Werkzeuge im Projekt**
- Obsidian: https://obsidian.md
- Vordix Security: https://security.vordix.ai
- GitHub CLI: https://cli.github.com
- Render Free Tier: https://render.com/docs/free · Blueprint (`render.yaml`): https://render.com/docs/blueprint-spec
- Playwright: https://playwright.dev
- Trivy: https://trivy.dev

**Git lernen**
- Learn Git Branching (interaktiv im Browser): https://learngitbranching.js.org
