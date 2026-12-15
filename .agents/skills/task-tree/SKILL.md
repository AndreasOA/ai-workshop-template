---
name: task-tree
description: "Schritt 5 des Workshops: den Task-Baum planen, mit Epics und vertikalen Tasks im Vault. Startet nur, wenn die Person ihn aufruft."
disable-model-invocation: true
argument-hint: "[optional: was zuerst live sein soll oder was wegfallen darf]"
---

# Schritt 5: Tasks & Epics

Hinweise der Person (was zuerst live sein soll, was wegfallen darf) stehen in ihrer Nachricht beim Aufruf. Sie sind optional.

**Vorher prüfen:** `docs/03-Requirements/Requirements.md` und `docs/02-Architektur/Architektur.md` haben `status: approved`, `docs/02-Architektur/ADR-001-Stack.md` hat `status: accepted`, und `git log --grep "Design freigegeben"` findet den Design-Commit. Fehlt etwas, hör auf und verweise auf den Skill `requirements`, `architecture` oder `design`.

**Vorher lesen:** die Non-Goals in `docs/01-Vision/Produktvision.md`, `Requirements.md` mit allen Dateien unter `FR/` und `NFR/`, `Architektur.md`, alle `docs/02-Architektur/ADR-*.md`, `docs/04-Design/DESIGN.md` und die Liste der Mockups, die Schritte 5 und 6 in `WORKSHOP-ABLAUF.md`, `AGENTS.md`, die Vorlage `docs/05-Tasks/_TEMPLATE-task/` und alles, was unter `docs/05-Tasks/` schon liegt, mit den State-Dateien. Die gemeinsamen Regeln aus „Schritt-Skills“ in `AGENTS.md` gelten hier.

Lade dann den Skill `grilling` und führ das Gespräch nach seiner Methode. `to-tickets` brauchst du nicht; die Regeln für den Schnitt stehen hier und gehen vor:

1. **Erst fragen, in einer Runde:** Was soll als Erstes live und benutzbar sein? Wie heißen die Epics (mit deinem Vorschlag)? Was fällt weg, wenn die Zeit knapp wird?
2. **Das Walking Skeleton liegt schon da:** `epic-00-grundgeruest/t00-walking-skeleton` ist immer der erste Task. Leg kein zweites an und streich nichts daraus. Ergänze dort nur, was der Stack braucht: Pakete (mit Version aus `ADR-001-Stack`), Dateien und Befehle. Ist `t00` schon `done`, lass ihn, wie er ist. Die ersten Feature-Tasks hängen per `depends_on` an ihm.
3. **Vertikal schneiden:** Jeder Task liefert einen lauffähigen Durchstich (Daten → API → Oberfläche → Test), den man vorführen kann. Nicht „erst die ganze Datenbank, dann die ganze Oberfläche“. Das erste Feature-Epic geht einmal durch den Kern des Produkts. Der letzte Task ergänzt die E2E-Suite über alle Abläufe.
4. **Größe:** nach `epic-00` noch 2–3 Epics mit je 2–4 Tasks. Ein Task passt in eine frische Session, Richtwert 10 Minuten für den Implementer. Was zu groß ist, zeigst du; die Person streicht oder teilt.
5. **Abdeckung:** Jedes Akzeptanzkriterium, auch jedes AC-S, hat **genau einen** Task, der es auf Unit- oder API-Ebene testet. Ist seine Testart nur E2E, testet es dieser Task im Browser. Die E2E-Suite darf alle abdecken.
6. **Tempo-Kriterien:** Das Gate in der Pipeline ist eine Messung, die nicht von der Last der Maschine abhängt, z. B. ein Unit-Test für die Rechenzeit pro Schritt oder die Zahl der Abfragen. Ein Test der Bildrate (FPS) im Browser läuft nur lokal und allein, denn auf CI-Rechnern schwankt derselbe Code stark. Er gehört in das Playwright-Projekt `fps` (`docs/00-Start/Test-Regeln.md`, „Tempo“). Schreib beides getrennt in „Verifikation“.
7. **Ehrliche Abhängigkeiten:** `depends_on` nur, wenn ein Task Code oder Daten eines anderen braucht. Nenn unter „Ansatz“ die Dateien, die der Task ändert. Tasks ohne gegenseitige Abhängigkeit und ohne gemeinsame Dateien markierst du als parallel machbar.
8. **Bekanntes gleich mitgeben:** Was „Sicherheit hinter Render“ und die Arbeitsregeln für diesen Task verlangen, steht als Prüfpunkt in Zielzustand und Verifikation, z. B. Rate Limit und Längenprüfung für einen neuen Schreib-Endpunkt. Dasselbe gilt für Review-Befunde aus erledigten Tasks. Ein Frontend-Task nennt das Mockup und den Zustand darin, den er umsetzt.
9. **Pakete vorab:** Ein neues Paket steht unter „Ansatz“. Die Haupt-Session prüft und installiert es vor dem Start der Sub-Agents.
10. **Links für den Graph:** Die Zeile „Bezug:“ verlinkt jede Requirement-Datei, die der Task umsetzt (`[[FR-1-…]]`, `[[NFR-S2-…]]`) mit ihren ACs, dazu `[[Architektur]]` und jedes ADR, das er umsetzt (`[[ADR-00N-…]]`). Frontend-Tasks nennen auch `[[DESIGN]]` und ihr Mockup. Die Epic-Datei verlinkt ihre Tasks.
11. **Modell je Task:** Setz `model` und `review_model` auf `günstig`, `standard` oder `stark`, nach „Modell je Task“ in `docs/00-Start/Arbeiten-mit-Sub-Agents.md`. Schreib nur die Stufe, nie einen Modellnamen. Ein Task mit PIN, Sitzung, Rate Limit oder Eingabeprüfung hat `review_model: stark`.

**Dateien:**
- Je Task ein Ordner `docs/05-Tasks/<epic>/<task-id>/` aus `_TEMPLATE-task`, Dateien wie der Ordner benannt, IDs fortlaufend. Alle vier Teile sind ausgefüllt, `status: scheduled`.
- Gates passend zum Task. Ein sichtbarer Task hat `e2e_green` und den Beweis-Test `e2e/tests/pr-proof.spec.ts`.
- Je Epic die Datei `<epic>.md` mit ihren Tasks und einer Tabelle AC → Task.
- In jeder Requirement-Datei trägst du bei „Umgesetzt in:“ die Tasks als Wikilinks ein.

**Kein Code:** keine Installation, keine Änderung außerhalb von `docs/05-Tasks/` und der Zeile „Umgesetzt in:“. Einzige Ausnahme: Quellen nach `AGENTS.md`, „Freigegebenes bleibt die Quelle“.

**Abschluss, zwei Freigaben:**
1. Zeig den Baum als Tabelle: Task, Epic, was er liefert, `depends_on`, ACs, parallel mit, `model` / `review_model`. Nenn deine eigenen Entscheidungen und jedes Kriterium ohne Task. Erst nach dem „ja“ schreibst du Dateien.
2. Prüf die geschriebenen Dateien mit einem Befehl, nicht aus dem Gedächtnis, und nenn das Ergebnis:
   - `depends_on` in jeder Datei ist wie in der freigegebenen Tabelle. Nur bei `t00` ist es leer; die ersten Feature-Tasks nennen `[[t00-walking-skeleton]]`.
   - Jedes AC steht in den Epic-Tabellen genau einmal (die E2E-Suite zählt nicht). Ausnahme: Die ACs von `t00` stehen in dessen Zeile „Bezug:“.
   - Jeder Wikilink hat eine Datei.
   - `t00` nennt Pakete, Dateien und Befehle des Stacks, außer er ist schon `done`.

   Dann zeig die Dateien. Alle vier Teile da? Erstes Feature-Epic ein echter Durchstich? Jedes Kriterium ein Task? Nach dem zweiten „ja“ committest du `docs/05-Tasks/` und `docs/03-Requirements/` mit der Meldung „Task-Baum freigegeben“, dazu geänderte Quellen. Frag dann, ob du pushen sollst: Der nächste Task startet vom `main` auf GitHub.

Nächster Schritt: 6a, der Task `t00-walking-skeleton`. Sag dazu, welche Tasks danach als Erste starten und welche parallel laufen können.
