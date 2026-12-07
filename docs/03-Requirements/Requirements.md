---
type: requirements
status: draft
---
# Requirements

> Kapitel 3a, mit `/grill-me`. Danach folgt das Design (3b) in `04-Design/DESIGN.md`. Bezug: [[Produktvision]]. Ziel: etwa 6 FR, 4 NFR, 10 Akzeptanzkriterien.

## Funktionale Requirements (FR)
- **FR-1 …:** Was das System tut, mit Rollen und Regeln.

## Nicht-funktionale Requirements (NFR)
- **NFR-1 Mobil:** z. B. nutzbar bei 390 × 844 ohne horizontales Scrollen.

Diese Sicherheits-NFR gelten in jedem Projekt. Passe nur die Zahlen an.
- **NFR-S1 Security-Header:** Jede Antwort setzt `Content-Security-Policy` (mindestens `default-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` und `Referrer-Policy: strict-origin-when-cross-origin`.
- **NFR-S2 Rate Limits:** Schreib-Endpunkte erlauben höchstens 10 Anfragen pro Minute und IP, die PIN-Prüfung höchstens 5 Versuche pro Minute und IP. Darüber: `429` mit `Retry-After`.
- **NFR-S3 Eingaben:** Jedes Textfeld hat eine Mindest- und Höchstlänge, die das Backend prüft (`422`). Kein unescapetes HTML in der Anzeige, nur parametrisierte SQL-Abfragen.
- **NFR-S4 PIN:** Die PIN wird nur gehasht gespeichert (z. B. PBKDF2 oder Argon2), mit Constant-Time-Vergleich geprüft und steht in keiner API-Antwort und keinem Log.

## Akzeptanzkriterien
| ID | Requirement | Gegeben … wenn … dann … | Test |
| --- | --- | --- | --- |
| AC-1 | FR-1 | | Unit / E2E |
| AC-S1 | NFR-S1 | Gegeben die App läuft, wenn `/` und `/api/health` aufgerufen werden, dann tragen beide die vier Security-Header. | Unit |
| AC-S2 | NFR-S2 | Gegeben ein Schreib-Endpunkt, wenn die elfte Anfrage in einer Minute kommt, dann antwortet er `429` mit `Retry-After`. | Unit |
