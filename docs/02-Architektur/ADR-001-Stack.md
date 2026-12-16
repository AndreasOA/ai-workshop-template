---
type: adr
id: ADR-001
status: proposed
---
# ADR-001: Stack und Deployment

> Schritt 4, mit dem Skill `architecture`. Bezug: [[Requirements]] · [[Architektur]]. Leitplanke: web-basiertes Frontend und Backend, ein Render-Dienst.

## Kontext
Was verlangen die Requirements (vor allem die NFR)? Was erlaubt das Render Free Tier?

## Entscheidung
| Teil | Wahl | Version | Warum |
| --- | --- | --- | --- |
| Backend | | | |
| Frontend | | | |
| UI-Bibliothek | | | Theme aus `docs/04-Design/DESIGN.md` |
| Daten | | | |
| Betrieb | nativ oder Docker | | entscheidet die Person |
| Unit-Tests | | | |
| E2E-Tests | Playwright | | gleiche Werkzeuge für alle |

Mit Vordix geprüft am: …
Peer-Bereiche geprüft (passen alle Versionen zusammen?): …

Lokale Befehle (Start, Test, Build) trägt das Walking Skeleton ([[t00-walking-skeleton]]) in `AGENTS.md` ein.

## Verworfene Alternativen
Der zweite Stack-Vorschlag, und warum er es nicht wurde.

## Folgen
Was wird leichter, was schwerer? Was passt das Walking Skeleton in `render.yaml` und den Workflows an?
