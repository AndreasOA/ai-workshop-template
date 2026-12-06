---
version: 2
id: epic-XX-name/tXX-kurzname
title: "TXX: Kurzer, klarer Titel"
status: scheduled
priority: normal
owner: team
depends_on: []
gates:
  - packages_checked
  - tests_red
  - tests_green
  - verified
---
# TXX: Kurzer, klarer Titel

> Format angelehnt an [agenttasks.dev](https://agenttasks.dev/): Ordner = Task, Pfad = ID, `task.md` = Vertrag, `state.md` = Resume-Point für die nächste AI-Session.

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
4. Verifikations-Output in `state.md` festhalten und `status: done` setzen.
