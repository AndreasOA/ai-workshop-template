---
type: adr
id: ADR-001
status: proposed
---
# ADR-001: Stack und Deployment

> Kapitel 4. Bezug: [[Requirements]] · [[Architektur]]. Leitplanke: web-basiertes Frontend und Backend, ein Render-Dienst.

## Kontext
Was verlangen die Requirements (vor allem die NFR)? Was erlaubt das Render Free Tier?

## Entscheidung
| Teil | Wahl | Warum |
| --- | --- | --- |
| Backend | | |
| Frontend | | |
| UI-Bibliothek | | Theme aus `docs/04-Design/DESIGN.md` |
| Daten | | |
| Unit-Tests | | |
| E2E-Tests | Playwright | gleiche Werkzeuge für alle |

Lokale Befehle (Start, Test, Build) trägt das Walking Skeleton ([[t00-walking-skeleton]]) in `AGENTS.md` ein.

## Folgen
Was wird leichter, was schwerer? Was passt das Walking Skeleton in `render.yaml` und den Workflows an?
