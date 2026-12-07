---
version: alpha
name: AskBoard
description: Ruhiges, gut lesbares Q&A-Board für Säle und Handys. Ein Akzent für Aktionen, klare Zustände.
---

# DESIGN.md: AskBoard

> Kapitel 3, Teil Design. Format: [DESIGN.md](https://github.com/google-labs-code/design.md). Bezug: [[Requirements]] · [[Produktvision]].
> Ansicht im Browser: `@styleguide.html` (Style Tile) und die Mockups unter `@mockups/start.html`, `@mockups/raum.html`, `@mockups/moderator.html`. Die Tokens als CSS-Variablen: `@tokens.css`.

## Overview

AskBoard läuft im Hörsaal auf dem Handy, oft mit einer Hand und schlechtem Licht. Es wirkt ruhig und sachlich, nicht verspielt.
Die Fragen stehen im Mittelpunkt. Ein einziger Akzent (Indigo) markiert, was man tun kann: fragen und voten.
Angepinnte Fragen bekommen Orange, beantwortete Grün. Mobil zuerst (390 × 844), Desktop zeigt dieselbe Spalte breiter.

## Colors

- **Primary (#3346C8):** Indigo für die eine Hauptaktion pro Screen (Frage senden, Raum erstellen) und für den gevoteten Zustand.
- **Pinned (#B54708):** Orange nur für das Pin-Badge und den Rand angepinnter Fragen.
- **Success (#1F7A4D):** Grün nur für „Beantwortet“.
- **Error (#B42318):** Rot nur für Fehlermeldungen und „Löschen“.
- **Neutrals:** warmes Papier (#F6F4EF) als Fläche, Weiß für Karten, Tinte (#1B1D24) für Text.

```yaml
colors:
  primary: "#3346C8"
  primary-hover: "#2737A6"
  on-primary: "#FFFFFF"
  pinned: "#B54708"
  success: "#1F7A4D"
  error: "#B42318"
  light:
    surface: "#F6F4EF"
    surface-container: "#FFFFFF"
    on-surface: "#1B1D24"
    on-surface-muted: "#5B6070"
    outline: "#D9D4C8"
    disabled: "#E8E4DA"
  dark:
    surface: "#14161C"
    surface-container: "#1D2029"
    on-surface: "#ECEDF1"
    on-surface-muted: "#A3A8B6"
    outline: "#2E323D"
```

Im dunklen Modus werden Primary und die Status-Farben heller: siehe `@tokens.css`. Jeder Text hält 4,5 : 1 Kontrast zur Fläche; `@styleguide.html` rechnet das nach.

## Typography

Systemschrift, damit nichts nachlädt und Umlaute überall stimmen. Zwei Gewichte: 400 und 650.

```yaml
typography:
  headline-lg:
    fontFamily: system-ui
    fontSize: 28px
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-md:
    fontFamily: system-ui
    fontSize: 20px
    fontWeight: 650
    lineHeight: 1.3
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
  body-sm:
    fontFamily: system-ui
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
```

## Layout

Eine Spalte, höchstens 640px breit, mittig. Abstände in 4er-Schritten. Seitenrand am Handy 16px.
Tippflächen sind mindestens 44 × 44px.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
```

## Shapes

```yaml
rounded:
  sm: 6px
  md: 10px
  lg: 16px
  full: 999px
```

Karten `lg`, Buttons und Eingaben `md`, Badges und der Vote-Button `full`.

## Motion

Zustandswechsel: 150ms, `ease-out`. Nur Farbwechsel bei Hover, Fokus und Vote. Keine Animationen beim Laden der Liste.

## Voice & Content Strategy

Deutsch, Du-Form, kurz. Fehlermeldungen sagen, was zu tun ist: „Die Frage braucht mindestens 5 Zeichen.“ Leerer Zustand: „Noch keine Fragen. Stell die erste!“

## Components

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.light.disabled}"
    textColor: "{colors.light.on-surface-muted}"
  button-secondary:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.md}"
    padding: 12px
  button-danger:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.error}"
    rounded: "{rounded.md}"
    padding: 12px
  input-default:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.md}"
    padding: 12px
  input-error:
    textColor: "{colors.error}"
  question-card:
    backgroundColor: "{colors.light.surface-container}"
    rounded: "{rounded.lg}"
    padding: 16px
  question-card-pinned:
    backgroundColor: "{colors.light.surface-container}"
  vote-button:
    backgroundColor: "{colors.light.surface-container}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.full}"
    size: 44px
  vote-button-voted:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  badge-pinned:
    textColor: "{colors.pinned}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
  page:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
  divider:
    backgroundColor: "{colors.light.outline}"
  page-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
  question-card-dark:
    backgroundColor: "{colors.dark.surface-container}"
    textColor: "{colors.dark.on-surface}"
  meta-text-dark:
    backgroundColor: "{colors.dark.surface-container}"
    textColor: "{colors.dark.on-surface-muted}"
  divider-dark:
    backgroundColor: "{colors.dark.outline}"
  badge-answered:
    textColor: "{colors.success}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
```

Zustände, die jede Komponente zeigt: normal, Hover, Fokus (2px Ring in Primary mit 2px Abstand), deaktiviert, Fehler. Alle Varianten stehen gerendert in `@styleguide.html`.

## Do's and Don'ts

- Do: genau eine Primary-Aktion pro Screen.
- Do: jede Eingabe hat ein sichtbares `<label>`; Fehler stehen unter dem Feld, nicht nur als Farbe.
- Do: Vote-Zahl und Zustand auch als Text („12 Stimmen, du hast gevotet“) für Screenreader.
- Don't: Orange, Grün oder Rot als Fläche für ganze Karten.
- Don't: Text unter 14px oder Tippflächen unter 44px.
- Don't: Schatten stapeln; Karten haben einen 1px-Rand, keinen Schatten.
