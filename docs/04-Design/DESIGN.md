---
version: alpha
name: Mein Produkt
description: Ein Satz zum Look, z. B. ruhig und sachlich, zuerst fürs Handy.
---

# DESIGN.md

> Schritt 3b, mit dem Skill `design`. Format: [DESIGN.md](https://github.com/google-labs-code/design.md). Bezug: [[Requirements]] · [[Produktvision]].
> Daraus entstehen in diesem Ordner: `@tokens.css` (die Tokens als CSS-Variablen), `@favicon.svg` (ersetzt das neutrale der Vorlage), `@styleguide.html` (Style Tile: Farben mit Kontrast, Schrift, Komponenten in allen Zuständen, hell und dunkel) und je Hauptscreen eine Datei unter `mockups/`.
> Die Werte unten sind Platzhalter. Ersetze sie im Interview. Prüfen: `npx @google/design.md@<version> lint docs/04-Design/DESIGN.md`.

## Overview

Wer nutzt das Produkt, wo und wie (Handy, Saal, Büro)? Wie soll es wirken: ruhig oder verspielt, dicht oder luftig?

## Colors

Eine Primary-Farbe für die eine Hauptaktion pro Screen. Status-Farben nur für Status. Jeder Text hält 4,5 : 1 Kontrast.

```yaml
colors:
  primary: "#3346C8"
  on-primary: "#FFFFFF"
  error: "#B42318"
  light:
    surface: "#F6F4EF"
    surface-container: "#FFFFFF"
    on-surface: "#1B1D24"
    on-surface-muted: "#5B6070"
    outline: "#D9D4C8"
  dark:
    surface: "#14161C"
    surface-container: "#1D2029"
    on-surface: "#ECEDF1"
    on-surface-muted: "#A3A8B6"
    outline: "#2E323D"
```

## Typography

```yaml
typography:
  headline-lg:
    fontFamily: system-ui
    fontSize: 28px
    fontWeight: 650
    lineHeight: 1.2
  body-md:
    fontFamily: system-ui
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: system-ui
    fontSize: 14px
    fontWeight: 650
    lineHeight: 1.2
```

## Layout

Hauptgerät laut Vision. Breite, Raster, Seitenrand am Desktop (1920 × 1080) und am Handy (414 × 896). Was muss ohne Scrollen sichtbar sein (Seitenfläche 1920 × 950)? Breakpoint: ab welcher Breite gilt die Handy-Ansicht? Tippflächen mindestens 44 × 44px.

```yaml
spacing:
  sm: 8px
  md: 16px
  lg: 24px
```

## Shapes

```yaml
rounded:
  md: 10px
  lg: 16px
  full: 999px
```

## Voice & Content Strategy

Sprache, Anrede, Ton. Wie klingen Fehlermeldungen und leere Zustände?

## Components

Jede Komponente mit allen Zuständen: normal, Hover, Fokus, deaktiviert, Fehler. Varianten als eigene Schlüssel, z. B. `button-primary-hover`.

```yaml
components:
  page:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
  page-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
  card:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.light.on-surface-muted}"
    rounded: "{rounded.lg}"
  card-dark:
    backgroundColor: "{colors.dark.surface-container}"
    textColor: "{colors.dark.on-surface-muted}"
  divider:
    backgroundColor: "{colors.light.outline}"
  divider-dark:
    backgroundColor: "{colors.dark.outline}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
  input-error:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.error}"
```

## Do's and Don'ts

- Do: genau eine Primary-Aktion pro Screen.
- Do: jede Eingabe hat ein sichtbares Label; Fehler stehen als Text unter dem Feld.
- Don't: Text unter 14px oder Tippflächen unter 44px.
