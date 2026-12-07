---
type: vision
project: AskBoard
status: approved
---
# Produktvision: AskBoard

## Problem
In Vorlesungen, Talks und Workshops stellen oft nur die 2–3 lautesten Personen Fragen. Gute Fragen aus dem Publikum gehen verloren, und Speaker wissen nicht, welche Themen die Mehrheit wirklich interessieren.

## Zielgruppe
1. **Teilnehmer (Students / Publikum):** Wollen in 5 Sekunden ohne Account am Handy eine Frage einreichen oder andere Fragen hochvoten.
2. **Moderatoren / Speaker:** Wollen einen Raum in einem Klick erstellen, wichtige Fragen anpinnen und beantwortete Fragen abhaken.

## Core Value
Ein schlankes, mobile-first Q&A- und Voting-Board (*Slido-lite*), das ohne Login funktioniert und in Echtzeit zeigt, welche Fragen dem Raum am wichtigsten sind.

## Erfolgsmetriken (für unseren Workshop)
- Am Ende des Workshops ist AskBoard live auf Render erreichbar.
- Mindestens 15 Studierende reichen gleichzeitig vom Handy Fragen ein und voten.
- Alle Kern-User-Flows sind durch automatisierte Playwright E2E-Tests abgesichert.

## Explizite Non-Goals (Scope-Guard!)
Um das Produkt in 8 Stunden sauber von Vision bis Live-Deploy zu bringen, bauen wir **bewusst NICHT**:
- Kein User-Login, keine Registrierung, kein OAuth.
- Kein WebSocket-Cluster / Redis PubSub (regelmäßiges Polling alle 5 Sekunden + Refresh nach Aktion reicht für MVP).
- Keine Multi-Tenant-Billing- oder Admin-Plattform.
- Keine Bild-Uploads oder Rich-Text-Editoren in Fragen.
- Kein benutzerdefiniertes Branding / Theme-Builder.

## Weiterführend
- [[02-Architektur/Architektur|Architektur & Stack]]
- [[03-Requirements/Requirements|Requirements]]
