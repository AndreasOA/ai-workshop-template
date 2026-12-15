---
type: requirements
status: draft
---
# Requirements

> Schritt 3a, mit dem Skill `requirements`. Danach folgt das Design (3b) in `04-Design/DESIGN.md`. Bezug: [[Produktvision]]. Ziel: etwa 6 FR, 4 NFR, 10 Akzeptanzkriterien.

Diese Seite ist der Index. Jede Anforderung steht mit ihren Akzeptanzkriterien in einer eigenen Datei unter `FR/` oder `NFR/` (Vorlage: `_TEMPLATE-requirement.md`). So verlinkt ein Task genau das, was er umsetzt, und der Graph zeigt es. Freigegeben wird alles zusammen: Der `status` steht nur hier.

## Rollen
Wer nutzt das Produkt? Möglich sind Gast und Admin (mit PIN).

## Funktionale Requirements (FR)
Was das System tut.

| Requirement | Akzeptanzkriterien |
| --- | --- |
| FR-1 … (Link auf die Datei) | AC-1 |

## Nicht-funktionale Requirements (NFR)
Wie gut es das tut.

| Requirement | Akzeptanzkriterien |
| --- | --- |
| NFR-1 … (Link auf die Datei) | AC-2 |

Diese Sicherheits-NFR gelten in jedem Projekt. Passe nur die Zahlen an.

| Requirement | Akzeptanzkriterien |
| --- | --- |
| [[NFR-S1-Security-Header]] | AC-S1 |
| [[NFR-S2-Rate-Limits]] | AC-S2 |
| [[NFR-S3-Eingaben]] | AC-S3, AC-S5 |
| [[NFR-S4-PIN]] | AC-S4, AC-S6 |

## Nicht gebaut
Was im Interview ausdrücklich wegfiel. Die großen Grenzen stehen in den Non-Goals der [[Produktvision]].
