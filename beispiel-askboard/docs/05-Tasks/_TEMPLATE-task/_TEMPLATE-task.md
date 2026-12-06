---
version: 2
id: tXX-kurzname
title: "TXX: Kurzer, klarer Titel"
epic: "[[epic-XX-name]]"
status: scheduled
priority: normal
owner: team
depends_on: []          # z. B. ["[[t01-setup-healthcheck]]"]
gates:
  - packages_checked
  - tests_red
  - tests_green
  - verified
---
# TXX: Kurzer, klarer Titel

> Format angelehnt an [agenttasks.dev](https://agenttasks.dev/): ein Ordner pro Task. Task-Datei und State-Datei heißen wie der Ordner (`t05-moderator-filter.md`, `t05-moderator-filter-state.md`), damit der Obsidian-Graph lesbare Namen zeigt. `epic` und `depends_on` sind Wikilinks, also Linien im Graph.

## 1. Ist-Zustand
Was ist heute wahr? (Beleg: fehlende Datei, fehlgeschlagener Test, aktuelles Verhalten.)

## 2. Zielzustand
Was ist konkret und beobachtbar wahr, wenn wir fertig sind?

## 3. Verifikation
- [ ] Konkreter Test / Befehl 1
- [ ] Konkreter Test / Befehl 2

## 4. Ansatz
1. Neue Pakete zuerst über `https://security.vordix.ai/` prüfen.
2. Tests zuerst schreiben (RED).
3. Minimal implementieren bis grün (GREEN).
4. Verifikations-Output in `tXX-kurzname-state.md` festhalten und `status: done` setzen.
