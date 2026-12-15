---
version: 2
id: tXX-kurzname
title: "TXX: Kurzer, klarer Titel"
epic: "[[epic-XX-name]]"
status: scheduled       # scheduled | in_progress | blocked | done
priority: normal
owner: team
depends_on: []          # z. B. ["[[t00-walking-skeleton]]"]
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
Was ist konkret und beobachtbar wahr, wenn wir fertig sind?

## 3. Verifikation
- [ ] Konkreter Test / Befehl 1
- [ ] Konkreter Test / Befehl 2

## 4. Ansatz
1. Neue Pakete hier nennen. Die Haupt-Session prüft sie mit Vordix und installiert sie, bevor der Sub-Agent startet.
2. Tests zuerst schreiben (RED).
3. Minimal implementieren bis grün (GREEN).
4. Aufräumen (REFACTOR), die Tests bleiben grün.
5. Doku im Vault nachziehen. Sichtbare Änderung: `e2e/tests/pr-proof.spec.ts` neu schreiben.
6. Verifikations-Output in `tXX-kurzname-state.md` festhalten und `status: done` setzen.
7. PR öffnen. Bei grünem „PR ok“ als bereit melden; die Person mergt.
