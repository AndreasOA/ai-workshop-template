---
name: requirements
description: "Schritt 3a des Workshops: Requirements per Interview klären und als eine Datei je FR und NFR nach docs/03-Requirements/ schreiben. Startet nur, wenn die Person ihn aufruft."
disable-model-invocation: true
argument-hint: "[optional: was dir für die Requirements wichtig ist]"
---

# Schritt 3a: Requirements

Hinweise der Person stehen in ihrer Nachricht beim Aufruf. Sie sind optional.

**Vorher prüfen:** Hat `docs/01-Vision/Produktvision.md` nicht `status: approved`, hör auf und verweise auf den Skill `vision`.

**Vorher lesen:** `docs/01-Vision/Produktvision.md`, `docs/00-Start/Workshop-Grenzen.md`, alles unter `docs/03-Requirements/`, Schritt 3a in `WORKSHOP-ABLAUF.md` und in `AGENTS.md` den Abschnitt „Schritt-Skills“. Seine gemeinsamen Regeln gelten hier.

Lade dann den Skill `grilling` und führ das Interview nach seiner Methode. Diese Regeln gehen seinen Vorgaben vor:

1. **Auf der Vision aufbauen:** Was sie entschieden hat (Zielgruppe, Gerät, Non-Goals), fragst du nicht neu. Widerspricht eine Antwort der Vision, sag es und frag, ob die Vision geändert werden soll.
2. **Das Was, nicht das Wie und nicht der Look:** kein Stack, keine Endpunkte, keine Tabellen (Schritt 4); keine Farben, Schriften oder Layouts (Schritt 3b). Beschreib, was jemand tut und sieht und welche Regeln gelten.
3. **Grenzen:** Schlag nichts vor, was `Workshop-Grenzen.md` fest ausschließt. Bringt die Person so etwas, nenn die Grenze, biete eine machbare Variante an und schreib das Gestrichene nach ihrer Zustimmung als Non-Goal in die Vision.
4. **Was das Interview klärt** (ein Gebiet, kein Fragebogen): Features mit Rollen (Gast, Admin mit PIN), Regeln und Grenzwerte (Längen, Zahlen, Reihenfolge, Gleichstand), Gerät laut Vision, Fehlerfälle (leere und zu lange Eingabe, falsche PIN, Reload, keine Daten, langsame Datenbank), Sicherheit, Barrierefreiheit (Tastatur, Kontrast, Screenreader), Antwortzeit, und was ausdrücklich nicht gebaut wird.
5. **Alles prüfbar:** Jede FR und NFR hat mindestens ein Akzeptanzkriterium „Gegeben … wenn … dann …“, mit einer Zahl oder einem sichtbaren Ergebnis, und die Testart (Unit oder E2E). Aus „schnell“ oder „gut bedienbar“ machst du mit der Person Zahlen.
6. **Größen:** Desktop 1920 × 1080, Handy 414 × 896. Was ohne Scrollen sichtbar sein muss, gilt für die Seitenfläche 1920 × 950, denn Tabs, Adressleiste und Taskleiste brauchen den Rest.
7. **Umfang:** etwa 6 FR, 4 NFR (dazu NFR-S1 bis NFR-S4) und 10 Akzeptanzkriterien. Das ist ein Richtwert; Regel 5 geht vor. Nenn vor der Freigabe die Anzahl, zeig, was zu groß für einen Tag ist, und lass die Person streichen.
8. **Sicherheits-NFR bleiben:** NFR-S1 bis NFR-S4 und ihre Kriterien bleiben stehen. Lies die vier Dateien ganz, bevor du die erste Frage stellst: Deine Vorschläge zu PIN, Längen und Sperren nennen ihre Zahlen. Pass nur die Zahlen an die Features an. NFR-S4 entfällt nur, wenn es keine PIN gibt und die Person zustimmt. Dann verschwindet sie ganz, sonst bleiben tote Links:
   - Lösch `docs/03-Requirements/NFR/NFR-S4-PIN.md` und ihre Zeile im Index.
   - Such die Links mit `git grep -n NFR-S4-PIN` und nimm nur den Verweis heraus, nicht den Rest des Satzes. Betroffen sind `NFR-S2-Rate-Limits.md` (der Satz zur PIN entfällt), `docs/00-Start/Workshop-Grenzen.md`, `docs/00-Start/Sicherheit-hinter-Render.md` und `docs/02-Architektur/Architektur.md`. Am Ende findet die Suche nur noch diesen Skill.
   - `ADMIN_PIN_HASH` in `render.yaml` und `.env.example` lässt du stehen. Das löscht `t00`.

**Dateien:**
- Jede Anforderung ist eine eigene Datei, kopiert aus `docs/03-Requirements/_TEMPLATE-requirement.md`: `FR/FR-<n>-<kurzname>.md` oder `NFR/NFR-<n>-<kurzname>.md`. So verlinkt jeder Task genau das, was er umsetzt.
- Ihre Akzeptanzkriterien stehen in derselben Datei. Die IDs (AC-1, AC-2, …) laufen über alle Dateien weiter.
- Die Zeile „Umgesetzt in:“ bleibt auf „noch offen“. Schritt 5 trägt die Tasks ein, z. B. `[[t01-kurzname]]`.
- `Requirements.md` ist der Index: Status, Rollen, je Anforderung eine Zeile mit Link und ihren Kriterien, dazu „Nicht gebaut“. Die Texte stehen nur in den Einzeldateien.
- Dateinamen ohne Leerzeichen und Umlaute.

**Abschluss:** Eigene Entscheidungen nennen, Ergebnis zeigen, Freigabe abwarten. Dann im Index `status: approved` setzen und `docs/03-Requirements/` mit der Meldung „Requirements“ committen, dazu `Produktvision.md`, falls sie mit Zustimmung geändert wurde, und ohne NFR-S4 die drei Dateien aus Regel 8 unter `docs/00-Start/` und `docs/02-Architektur/`. Nächster Schritt: `design`.
