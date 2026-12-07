---
type: requirements
project: AskBoard
status: approved
---
# Requirements & Acceptance Criteria: AskBoard

Bezug: [[01-Vision/Produktvision|Produktvision]] · [[02-Architektur/Architektur|Architektur]]

## Funktionale Requirements (FR)

- **FR-1 Raum erstellen:** Ein Moderator gibt einen Raum-Titel (3–80 Zeichen) und optional einen Wunsch-Code an. Das System erzeugt einen eindeutigen `join_code` (Großbuchstaben/Zahlen) und einen 6-stelligen `moderator_pin`, der einmalig angezeigt wird.
- **FR-2 Raum beitreten:** Teilnehmer öffnen `/room/{join_code}` oder geben den Code auf der Startseite ein. Unbekannte Codes liefern eine klare Fehlermeldung (HTTP `404`).
- **FR-3 Frage einreichen:** Teilnehmer senden eine Frage (`text`: 5–280 Zeichen, getrimmt) und optional einen Namen (`author`: max. 40 Zeichen, Default `"Anonym"`).
- **FR-4 Upvoting:** Jede Browser-Session hat eine eindeutige `voter_id` (im `localStorage`). Pro Frage zählt maximal 1 Upvote pro `voter_id`. Doppelklicks erhöhen den Zähler nicht.
- **FR-5 Sortierung & Filter:**
  - Sortierung: `top` (Standard: `pinned DESC, votes DESC, created_at DESC`) oder `newest` (`pinned DESC, created_at DESC`).
  - Filter: `open` (Standard), `answered`, `all`.
- **FR-6 Moderator-Modus:** Mit dem korrekten `moderator_pin` entsperrt der Moderator Aktionen pro Frage: Anpinnen/Entpinnen, als „Beantwortet“ markieren/wieder öffnen, Löschen.

## Nicht-funktionale Requirements (NFR)

- **NFR-1 Mobile-First:** Nutzbar auf Smartphone-Breite (390×844) ohne horizontales Scrollen.
- **NFR-2 Sicherheit:**
  - `moderator_pin` wird nur gehasht gespeichert (PBKDF2 oder Argon2, siehe NFR-S4 im Template) und mit Constant-Time-Vergleich geprüft.
  - Alle SQL-Abfragen sind parametrisiert.
  - Kein unescapetes HTML in der Anzeige von Fragetexten (XSS-Schutz).
- **NFR-3 Zuverlässigkeit:** Alle Fragen, Votes und Moderator-Status bleiben nach einem Browser-Reload erhalten.
- **NFR-4 Testbarkeit:** Alle UI-Controls haben klare zugängliche Labels/Rollen (`getByRole`, `getByLabel`).
- **NFR-5 Security-Header:** Jede Antwort setzt `Content-Security-Policy` (`default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` und `Referrer-Policy: strict-origin-when-cross-origin`.
- **NFR-6 Rate Limits:** Jeder Schreib-Endpunkt (Raum erstellen, Fragen, Votes, Moderator-Aktionen) höchstens 10 pro Minute und IP, PIN-Prüfung höchstens 5 Versuche pro Minute und Raum. Darüber `429` mit `Retry-After`. Ein Zähler im Speicher reicht, weil nur eine Instanz läuft. Längen: Raum-Titel 3–80, Fragetext 5–280, Name höchstens 40 Zeichen.

## Acceptance Criteria (Test-Matrix)

| # | Szenario | Erwartetes Ergebnis | Test-Ebene |
| --- | --- | --- | --- |
| AC-1 | Raum erstellen mit Titel `"AI Workshop"` | `join_code` und 6-stelliger `moderator_pin` werden angezeigt; Raum ist sofort aktiv. | pytest + Playwright |
| AC-2 | Frage mit 3 Zeichen einreichen | API liefert `422`; UI zeigt verständliche Fehlermeldung, Frage wird nicht angelegt. | pytest + Playwright |
| AC-3 | Gültige Frage ohne Namen einreichen | Frage erscheint in der Liste mit Autor `"Anonym"` und `0` Votes. | pytest + Playwright |
| AC-4 | Frage zweimal mit derselben Session upvoten | Vote-Zähler steigt genau einmal auf `1`. | pytest + Playwright |
| AC-5 | Zweiter Browser votet dieselbe Frage | Vote-Zähler steigt auf `2`; Frage rutscht vor Fragen mit weniger Votes. | pytest + Playwright |
| AC-6 | Seite neu laden (Reload) | Alle Fragen, Vote-Zahlen und „bereits gevotet“-Status bleiben erhalten. | Playwright |
| AC-7 | Moderator gibt falschen PIN ein | API liefert `403`; UI zeigt Fehler, Moderator-Aktionen bleiben gesperrt. | pytest + Playwright |
| AC-8 | Moderator entsperrt mit korrektem PIN & pinnt Frage | Frage erhält Pin-Badge und bleibt auch bei weniger Votes ganz oben. | pytest + Playwright |
| AC-9 | Moderator markiert Frage als beantwortet | Frage verschwindet aus Filter „Offen“ und erscheint unter Filter „Beantwortet“. | pytest + Playwright |
| AC-10 | `/api/health` aufrufen | HTTP `200` mit `{"status": "ok"}`. | pytest + Render |
| AC-11 | Sechster falscher PIN-Versuch innerhalb einer Minute | API liefert `429` mit `Retry-After`; auch der richtige PIN wird bis zum Ablauf abgewiesen. | pytest |
| AC-12 | `/` und `/api/health` aufrufen | Beide Antworten tragen die vier Security-Header aus NFR-5. | pytest + Playwright |
