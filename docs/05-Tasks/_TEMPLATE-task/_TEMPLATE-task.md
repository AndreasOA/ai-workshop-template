---
version: 2
id: tXX-kurzname
title: "TXX: Kurzer, klarer Titel"
epic: "[[epic-XX-name]]"
status: scheduled       # scheduled | in_progress | blocked | done
priority: normal
owner: team
depends_on: []          # z. B. ["[[t00-walking-skeleton]]"]
model: standard         # Implementer: günstig | standard | stark (Arbeiten-mit-Sub-Agents.md, „Modell je Task“)
review_model: standard  # Reviewer: standard | stark (Sicherheit), nie günstig
gates:
  - packages_checked
  - tests_red
  - tests_green
  - verified
  - pr_ok
---
# TXX: Kurzer, klarer Titel

Bezug: [[FR-X-name]] (AC-…) · [[NFR-X-name]] (AC-…) · [[Architektur]] · [[ADR-00X-thema]]

> Format angelehnt an [agenttasks.dev](https://agenttasks.dev/): ein Ordner pro Task. Task-Datei und State-Datei heißen wie der Ordner (z. B. `t02-eintraege-api.md`, `t02-eintraege-api-state.md`), damit der Obsidian-Graph lesbare Namen zeigt. `epic` und `depends_on` sind Wikilinks, also Linien im Graph.

## 1. Ist-Zustand
Was ist heute wahr? (Beleg: fehlende Datei, fehlgeschlagener Test, aktuelles Verhalten.)

## 2. Zielzustand
Was ist konkret und beobachtbar wahr, wenn wir fertig sind? Bei einem Frontend-Task: welches Mockup und welcher Zustand darin (z. B. leere Liste, Fehler).

## 3. Verifikation
- [ ] Konkreter Test / Befehl 1
- [ ] Konkreter Test / Befehl 2

## 4. Ansatz
Dateien, die der Task ändert: …

1. **Haupt-Session:** Branch `tXX-kurzname` vom aktuellen `main` anlegen, sobald alle Tasks aus `depends_on` gemergt sind. Neue Pakete, hier genannt, mit Vordix prüfen und installieren.
   **Ab Schritt 2 der `implementer`:**
2. Tests zuerst schreiben (RED).
3. Minimal implementieren bis grün (GREEN).
4. Aufräumen (REFACTOR), die Tests bleiben grün.
5. Doku im Vault nachziehen, fachlich in `docs/06-Knowledge-Base/Features/<kurzname>.md`. Sichtbare Änderung: `e2e/tests/pr-proof.spec.ts` neu schreiben, mit `step(…)` für jeden Zustand aus dem Mockup.
6. Code committen. Dann Verifikations-Output und Commit-Hash in `tXX-kurzname-state.md` festhalten, Gates abhaken, `status: done` setzen und das committen. `pr_ok` bleibt offen: Das zeigt der PR.
7. Pushen und PR öffnen.
8. **Haupt-Session:** Review durch den `reviewer`. Bei grünem „PR ok“ den PR als bereit melden; die Person mergt.
