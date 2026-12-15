---
type: dashboard
---
# Dashboard

Startseite deines Vaults. Alle Schritte, Skills und Prompts stehen in `WORKSHOP-ABLAUF.md` im Repo-Root. Dort steht auch, wie du einen Skill in deinem Agenten aufrufst.
Was im Workshop geht und was nicht: [[Workshop-Grenzen]]. Welche Sicherheitsregeln immer gelten: [[Sicherheit-hinter-Render]]. Wie der Agent Tasks verteilt: [[Arbeiten-mit-Sub-Agents]]. Was für Tests gilt: [[Test-Regeln]].

## 1. Produkt
- [[Produktvision]]: Schritt 2, Skill `vision`
- [[Requirements]]: Schritt 3a, Skill `requirements`; jede Anforderung hat eine eigene Datei

## 2. Design
- `04-Design/DESIGN.md`: Schritt 3b, Skill `design`; Farben, Schrift, Komponenten als Design Tokens
- `04-Design/styleguide.html` (Style Tile) und `04-Design/mockups/`: im Browser öffnen

## 3. Architektur
- [[Architektur]] und [[ADR-001-Stack]]: Schritt 4, Skill `architecture`; jede weitere Entscheidung ist ein eigenes ADR

## 4. Tasks
Schritt 5, Skill `task-tree`. Jeder Task ist ein Ordner unter `05-Tasks/<epic>/<task-id>/`; Vorlage: `05-Tasks/_TEMPLATE-task/`.
- [[epic-00-grundgeruest]]: Schritt 6a, der erste Task ist [[t00-walking-skeleton]]. Danach kommen die Features (Schritt 6b).

Der Graph View zeigt Epics, Tasks, Abhängigkeiten und ihren Bezug zu Requirements und ADRs.

## 5. Knowledge Base
- [[Fachliche-Doku]]: Glossar; jedes Feature hat eine eigene Datei unter `06-Knowledge-Base/Features/`
- [[Technische-Doku]]: wächst mit jedem Task
