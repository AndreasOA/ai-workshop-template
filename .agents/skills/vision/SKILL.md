---
name: vision
description: "Schritt 2 des Workshops: Produktvision per Interview erarbeiten und nach docs/01-Vision/Produktvision.md schreiben. Startet nur, wenn die Person ihn aufruft."
disable-model-invocation: true
argument-hint: "<deine Idee in ein, zwei Sätzen>"
---

# Schritt 2: Produktvision

Die Idee der Person steht in ihrer Nachricht beim Aufruf. Fehlt sie, frag zuerst nach ihr, in einer Frage.

**Vorher lesen:** `docs/00-Start/Workshop-Grenzen.md`, `docs/01-Vision/Produktvision.md` und in `AGENTS.md` den Abschnitt „Schritt-Skills“. Seine gemeinsamen Regeln gelten hier.

Lade dann den Skill `brainstorming` und führ das Gespräch nach seiner Methode. Diese Regeln gehen seinen Vorgaben vor:

1. **Nur die fünf Bausteine:** Problem, Zielgruppe, Kernnutzen, Erfolgsmaß, Non-Goals. Frag, bis jeder klar ist.
2. **Erfolgsmaß als Prüfpunkte:** eine Liste von Punkten, die man am Ende des Tages mit ja oder nein beantworten kann. „Nutzer finden es gut“ ist ein Wunsch; „Ein Gast legt auf der Live-URL einen Eintrag an und sieht ihn in der Liste“ ist ein Prüfpunkt.
3. **Keine Technik:** keine Ansätze, keine Architektur, kein Stack, keine Bibliotheken. Das entscheidet Schritt 4. Wo `brainstorming` Bauweisen vorschlägt, gleichst du die Idee mit den Grenzen ab.
4. **Nur Machbares vorschlagen:** nichts, was gegen die festen Grenzen verstößt, auch nicht als „später vielleicht“. Bringt die Person so etwas, nenn die Grenze, biete eine machbare Variante an und schreib das Gestrichene in die Non-Goals. Dorthin gehören auch die Render-Grenzen, die die Idee berühren.
5. **Vorgaben sind ein Standard:** Entscheidet die Person anders, gilt ihre Wahl (z. B. nur Desktop).
6. **Ziel-Datei:** `docs/01-Vision/Produktvision.md`, mit ihrem Frontmatter und ihrer Gliederung. Nichts nach `docs/superpowers/`.
7. **Hier endet `brainstorming`:** Sein eigener Abschluss gilt nicht. Kein Spec-Dokument, kein „Builder check“ mit einem Sub-Agenten und danach kein `writing-plans`, auch wenn der Skill das als harte Regel verlangt. Nach der Vision kommt der Abschluss unten.
8. **Kein Visual Companion:** nicht anbieten, keinen Server starten.

**Abschluss:** Eigene Entscheidungen nennen, Ergebnis zeigen, Freigabe abwarten. Dann `status: approved` setzen und nur diese Datei mit der Meldung „Produktvision“ committen. Nächster Schritt: `requirements`.
