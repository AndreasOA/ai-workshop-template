---
name: architecture
description: "Schritt 4 des Workshops: Architektur und Stack per Interview entscheiden; schreibt Architektur.md, ein ADR je Entscheidung und das Glossar. Startet nur, wenn die Person ihn aufruft."
disable-model-invocation: true
argument-hint: "[optional: Sprachen oder Frameworks, die du kennst oder lernen willst]"
---

# Schritt 4: Architektur & Stack

Hinweise der Person (Sprachen, Frameworks) stehen in ihrer Nachricht beim Aufruf. Sie sind optional.

**Vorher prüfen:** `docs/01-Vision/Produktvision.md` und `docs/03-Requirements/Requirements.md` haben `status: approved`, und `git log --grep "Design freigegeben"` findet den Design-Commit. Fehlt etwas, hör auf und verweise auf den Skill `vision`, `requirements` oder `design`.

**Vorher lesen:** `Produktvision.md`, `Requirements.md` mit allen Dateien unter `FR/` und `NFR/`, `docs/04-Design/DESIGN.md`, `docs/00-Start/Workshop-Grenzen.md`, `AGENTS.md` (vor allem „Schritt-Skills“, „Tech Stack“, „Dependency & Supply-Chain Security“, „Sicherheit hinter Render“, „Code-Qualität“), die Schritte 3b („UI-Bibliotheken“) und 4 in `WORKSHOP-ABLAUF.md`, die Vorlagen unter `docs/02-Architektur/` und den Abschnitt „Glossar“ in `docs/06-Knowledge-Base/Fachliche-Doku.md`. Die gemeinsamen Regeln aus „Schritt-Skills“ gelten hier.

Lade dann die Skills `grilling` und `domain-modeling` und führ das Interview nach ihrer Methode. Nimm nicht `grill-with-docs`: Den kann nur die Person starten. Diese Regeln gehen den Skills vor:

1. **Erst die Architektur, dann der Stack.** Klär zuerst ohne Technik-Namen: die Teile und wie sie reden; die API, abgeleitet aus den FR (Methode, Pfad, Eingabe, Antwort, Fehlerfälle; immer `GET /api/health` → `200`); welche Daten gespeichert werden und was bei Neustart oder Deploy verloren gehen darf. Was die Requirements festlegen, fragst du nicht neu. Was du selbst nachsehen kannst (installierte Versionen, Dateien im Repo), fragst du auch nicht.
2. **Feste Stack-Regeln:** `AGENTS.md`, „Tech Stack“, und die Liste in Schritt 4, ohne Ausnahme. Müssen Daten einen Deploy überleben, brauchen sie eine Datenbank außerhalb des Dateisystems (z. B. Render Postgres Free).
3. **Genau zwei Stacks vorschlagen,** je mit Backend, Frontend, UI-Bibliothek (Tabelle in Schritt 3b, Theme aus `DESIGN.md`), Datenhaltung und Unit-Tests. Nenn Vor- und Nachteile für diese Requirements und diese Person, dazu deine Empfehlung mit Grund. „Ohne UI-Bibliothek, nur `tokens.css`“ ist erlaubt, wenn das Design kaum Standard-Komponenten braucht. Die Person wählt.
4. **Nativ oder Docker fragen,** sobald der Stack gewählt ist, als eigene Frage. Gib deine Empfehlung und je einen Satz für beide Seiten (`WORKSHOP-ABLAUF.md`, Schritt 4, „Nativ oder Docker?“). Empfiehl nativ, außer ein Requirement oder Paket braucht etwas, das Render nativ nicht hat. Entscheide nie selbst.
   - Läuft die Sprache auf Render nicht nativ (Liste in Schritt 4), frag nicht: Sag, dass dieser Stack Docker braucht, und biete nativ nicht an. Sag das schon beim Vorschlag in Regel 3.
   - Bei Docker: Prüf mit `docker info`, ob es auf dem Laptop läuft. Wenn nicht, sag der Person, dass sie es vor Schritt 6a installieren oder starten muss.
   - Die Antwort kommt in `ADR-001-Stack.md`: Zeile „Betrieb“ mit `nativ` oder `Docker` und dem Grund.
5. **Pakete prüfen, nicht installieren:** Prüf jedes Paket beider Vorschläge mit Vordix, bevor du es empfiehlst. Schlag nichts mit `do_not_install`, `does_not_exist` oder `vulnerable` vor. Prüf dann, ob die Versionen zusammenpassen, bevor du sie in den ADR schreibst: `npm view <paket>@<version> peerDependencies`, bei Python `requires_python` und `requires_dist` unter `https://pypi.org/pypi/<paket>/<version>/json`. Die neueste Hauptversion einer Sprache passt oft noch nicht zu Linter und Test-Werkzeugen, z. B. TypeScript 7 nicht zu einem `typescript-eslint`, das eine Version unter 6.1 verlangt. Nimm dann die neueste Version, die alle erlauben. Das gilt auch für Python und Node: Geh von den Versionen in `.github/workflows/pr.yml` aus, nicht von denen auf diesem Rechner, denn Schritt 6a installiert die richtigen. Versionen und Prüfdatum kommen in den ADR.
6. **Sicherheit gehört in die Architektur:** Der Abschnitt „Sicherheit“ in `Architektur.md` sagt, an welcher Stelle im Aufbau jede Regel aus „Sicherheit hinter Render“ und jede NFR-S umgesetzt wird. Secrets nennst du nur mit Namen, nie mit Wert.
7. **Jede echte Entscheidung ist ein eigenes ADR.** Echt heißt: Es gab mindestens eine brauchbare Alternative, und ihr habt abgewogen, z. B. Datenhaltung, Sitzung für den Admin, Ort der Rate-Limit-Zähler. Dann gibt es die Datei `docs/02-Architektur/ADR-00N-<thema>.md`. Was `AGENTS.md` fest vorgibt, braucht keins. `ADR-001-Stack` bleibt der Stack, auch mit „nativ oder Docker“.

**Dateien:**
- `docs/02-Architektur/Architektur.md`: Gliederung der Vorlage. Der Abschnitt „Entscheidungen“ verlinkt jedes ADR mit einem Satz.
- `docs/02-Architektur/ADR-001-Stack.md`: die Tabelle mit Versionen und der Zeile „Betrieb“, der verworfene Stack mit Grund, die Folgen für `render.yaml`, `.github/workflows/` und `.github/dependabot.yml`.
- Weitere ADRs: Frontmatter wie `ADR-001` (`type`, `id`, `status`), dann „Kontext“, „Entscheidung“, „Verworfene Alternativen“ mit Grund und „Folgen“. Eine halbe Seite reicht.
- Glossar: Zeilen „**Begriff:** Bedeutung“ in `docs/06-Knowledge-Base/Fachliche-Doku.md`. Kein `GLOSSARY.md` und kein `docs/adr/`, auch wenn `domain-modeling` das vorgibt.
- Verweise als Wikilinks auf die Einzeldateien, z. B. `[[NFR-S2-Rate-Limits]]`, `[[ADR-001-Stack]]`.

**Kein Code:** keine Installation, kein Grundgerüst, keine Änderung an `Dockerfile.example`, `render.yaml`, Workflows, `dependabot.yml` oder `AGENTS.md`. Das macht der Task `t00-walking-skeleton` in Schritt 6a.

**Abschluss:** Eigene Entscheidungen nennen, Ergebnis zeigen, Freigabe abwarten. Dann `Architektur.md` auf `status: approved` und jedes ADR auf `status: accepted` setzen und `docs/02-Architektur/` mit `Fachliche-Doku.md` unter der Meldung „Architektur und Stack“ committen, dazu geänderte Quellen (`AGENTS.md`, „Freigegebenes bleibt die Quelle“). Frag dann, ob du pushen sollst. Nächster Schritt: `task-tree`. Gebaut wird erst danach.
