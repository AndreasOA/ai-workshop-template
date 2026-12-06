---
type: knowledge-base
category: fachlich
project: AskBoard
status: template
---
# Fachliche Dokumentation: AskBoard

> **Workshop-Aufgabe (Schritt 10):** Nach dem Deploy auf Render aktualisiert dein AI-Agent diese Seite anhand des tatsächlich gebauten Codes.

## 1. Produktüberblick
AskBoard ist ein Live Q&A- und Voting-Board für Workshops, Vorlesungen und Meetups. Teilnehmer brauchen keinen Account, um Fragen zu stellen oder andere Fragen hochzuvoten.

## 2. Rollen & Berechtigungen
| Rolle | Zugang | Erlaubte Aktionen |
| --- | --- | --- |
| **Teilnehmer (Student)** | Join-Code oder direkter Raum-Link (`/room/{code}`) | Fragen lesen, neue Frage stellen, Fragen upvoten (1× pro Frage), sortieren & filtern |
| **Moderator / Speaker** | 6-stelliger Moderator-PIN (einmalig bei Raumerstellung angezeigt) | Alle Teilnehmer-Aktionen + Frage anpinnen/entpinnen, als „Beantwortet“ markieren, Frage löschen |

## 3. Geschäftsregeln
- **Raum-Titel:** 3 bis 80 Zeichen.
- **Fragetext:** 5 bis 280 Zeichen (führende/nachfolgende Leerzeichen werden entfernt).
- **Autor:** Optional, maximal 40 Zeichen, sonst automatisch `"Anonym"`.
- **Upvoting:** Maximal 1 Vote pro Frage und Browser-Session (`voter_id`).
- **Sortierung:** Angepinnte Fragen stehen immer ganz oben; danach je nach Wahl nach Vote-Anzahl (`Top`) oder Erstellungszeitpunkt (`Neueste`).
- **Status-Filter:** `Offen` (Standard), `Beantwortet`, `Alle`.

## 4. Kern-User-Flows
1. **Raum starten:** Moderator erstellt Raum → notiert `moderator_pin` → teilt Link/QR-Code mit Publikum.
2. **Fragen sammeln:** Teilnehmer öffnen Link am Handy → senden Fragen → upvoten wichtige Fragen.
3. **Moderieren:** Moderator entsperrt PIN → pinnt aktuelle Frage an → hakt beantwortete Fragen ab.

## 5. Glossar
- **Join-Code:** Kurzer, großgeschriebener Raum-Schlüssel (z. B. `WORKSHOP-42`).
- **Moderator-PIN:** 6-stelliger Geheimcode pro Raum zur Freischaltung der Moderationsfunktionen.
- **Voter-ID:** Anonyme, im Browser (`localStorage`) gespeicherte ID zur Vermeidung von Doppel-Votes.
