---
name: design
description: "Schritt 3b des Workshops: Look und Screens festlegen; schreibt DESIGN.md, tokens.css, styleguide.html und die Mockups nach docs/04-Design/. Startet nur, wenn die Person ihn aufruft."
disable-model-invocation: true
argument-hint: "[optional: Stimmung, Vorbilder, Farben, die du im Kopf hast]"
---

# Schritt 3b: Design

Hinweise der Person (Stimmung, Vorbilder, Farben, Skizze) stehen in ihrer Nachricht beim Aufruf. Sie sind optional.

**Vorher prüfen:** Hat `docs/01-Vision/Produktvision.md` oder `docs/03-Requirements/Requirements.md` nicht `status: approved`, hör auf und verweise auf den Skill `vision` oder `requirements`.

**Vorher lesen:** `Produktvision.md`, `Requirements.md` mit allen Dateien unter `FR/` und `NFR/`, `docs/00-Start/Workshop-Grenzen.md`, die Vorlage `docs/04-Design/DESIGN.md`, Schritt 3b in `WORKSHOP-ABLAUF.md` und in `AGENTS.md` den Abschnitt „Schritt-Skills“. Seine gemeinsamen Regeln gelten hier.

Lade dann den Skill `frontend-design` und arbeite nach seiner Methode. Diese Regeln gehen seinen Vorgaben vor:

## Ablauf
1. **Erst fragen, in einer Runde:** Stimmung, Vorbilder (was gefällt, was nicht), Farben, hell, dunkel oder beides, Sprache und Anrede. Gib zu jeder Frage deine Empfehlung, so dass „ja“ reicht. Was Vision oder Requirements festlegen, fragst du nicht.
2. **Dann ein Plan, noch ohne Dateien:** 4–6 benannte Farben mit Hex-Wert und Kontrast, Schriften und ihre Rollen, die Liste der Screens, je Screen eine ASCII-Skizze, das eine Element, das den Look trägt, die Breakpoint-Regel (ab welcher Breite gilt die Handy-Ansicht?) und das Favicon. Erst nach dem „ja“ schreibst du Dateien.
3. **Dann bauen:** `DESIGN.md` → `tokens.css` → `styleguide.html` → `mockups/<screen>.html`. Bei jeder späteren Änderung dieselbe Reihenfolge.
4. **Selbst prüfen:** Lint und Screenshots (unten), bevor die Person etwas ansieht.
5. **Ansehen lassen:** Sag der Person, welche Dateien sie im Browser öffnet und in welcher Fenstergröße.

## Screens und Größen
- Jeder Screen, den eine FR beschreibt, bekommt ein Mockup mit echten Texten, auch für Fehler, Laden und „noch keine Daten“.
- Entworfen wird zuerst für das Hauptgerät aus der Vision. Jedes Mockup funktioniert auf Desktop (1920 × 1080) und Handy (414 × 896). Ist ein Gerät ein Non-Goal, zeigt das Mockup dort, was die Person laut Requirements sieht.
- Was ohne Scrollen sichtbar sein muss, prüfst du auf der Seitenfläche 1920 × 950.
- Beispieldaten passen zusammen: Summen, Reihenfolgen und „3 von 12“ stimmen auf allen Screens überein.
- Kein `autofocus`: Mehrere Zustände auf einer Seite springen sonst zum letzten. Zeig den Fokus mit einer Klasse, z. B. `is-focus`.

## Tokens
- `DESIGN.md` ist die Quelle, im Format der Vorlage: Farben, Typografie, Abstände, Radien, Komponenten mit allen Zuständen (normal, Hover, Fokus, deaktiviert, Fehler). Breakpoint-Regel und Favicon stehen unter „Layout“ und „Components“.
- Die Hauptfarbe heißt `primary`, nicht nach ihrem Aussehen. Sonst warnt der Lint.
- Reine Grafikteile (Symbol, Figur, Trennlinie) bekommen `backgroundColor`, nicht `textColor`. Sonst prüft der Lint sie als Text.
- `npx @google/design.md@<version> export --format css-vars docs/04-Design/DESIGN.md` erzeugt Farben, Abstände und Radien für `tokens.css`. Typografie und Komponenten fehlen darin: Trag sie von Hand nach und markier im Kommentar, welcher Teil erzeugt ist.
- Style Tile und Mockups binden `tokens.css` ein und nutzen nur diese Werte.

## Was im Browser später erlaubt ist
- Die App sendet `default-src 'self'` (NFR-S1). Darum keine Schriften, Bilder, Skripte oder Styles von fremden Servern und keine `data:`-Bilder. Nimm Systemschriften oder freie Schriften (z. B. SIL OFL), die im Repo liegen, mit Lizenz und Quelle im Plan.
- Das Favicon ist eine eigene Datei: `docs/04-Design/favicon.svg`. Dort liegt ein neutrales; ersetz es unter demselben Namen. Nimm ein quadratisches SVG, das bei 16 px noch erkennbar ist, mit Farben als Attribut (`fill="#…"`), ohne `<style>` und Skript. Gibt es schon App-Code, kopier es auch dorthin, wo die App es ausliefert (Pfad in `docs/06-Knowledge-Base/Technische-Doku.md`).
- Eigener Look: keine Logos, Figuren, Namen oder Farbschemata bestehender Produkte nachbauen.
- Kein Stack: keine UI-Bibliothek, kein Framework, kein Build. Die Mockups sind statisches HTML ohne Logik.

## Qualität
- Text hat mindestens 4,5 : 1 Kontrast und 14 px. Tippflächen haben mindestens 44 × 44 px. Der Tastatur-Fokus ist sichtbar, `prefers-reduced-motion` wird beachtet.
- Eingabefelder und sekundäre Buttons heben sich auch auf Karten und Panels ab, durch einen festen Rand oder einen anderen Hintergrund.
- **Lint:** Prüf `@google/design.md` mit Vordix (`AGENTS.md`, „Dependency & Supply-Chain Security“) und nimm die Version aus `use`: `npx @google/design.md@<version> lint docs/04-Design/DESIGN.md`. Er läuft ohne Fehler.
- **Screenshots:** Der Lint sieht keine unsichtbaren Felder. Mach von jedem Mockup ein Bild in 1920 × 950 und eins für das Handy und sieh beide an. Chrome ohne Fenster wird nicht schmaler als etwa 500 px. Lade die Seite fürs Handy darum in einem `<iframe width="414" height="896">`. Hast du keinen Browser, sag es und bitte die Person, genau darauf zu achten.

**Abschluss:** Eigene Entscheidungen nennen, Freigabe für Style Tile und Mockups abwarten. Dann `docs/04-Design/` mit der Meldung „Design freigegeben“ committen. `DESIGN.md` bekommt kein Feld `status`; die Freigabe ist dieser Commit. Nächster Schritt: `architecture`.
