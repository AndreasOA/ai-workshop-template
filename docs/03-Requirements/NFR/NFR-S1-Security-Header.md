---
type: requirement
id: NFR-S1
kind: nfr
---
# NFR-S1 Security-Header

Teil von [[Requirements]] · Umgesetzt in: [[t00-walking-skeleton]]

Jede Antwort, auch jeder Fehler, setzt `Content-Security-Policy` (mindestens `default-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` und `Referrer-Policy: strict-origin-when-cross-origin`.

## Akzeptanzkriterien
| ID | Gegeben … wenn … dann … | Test |
| --- | --- | --- |
| AC-S1 | Gegeben die App läuft, wenn `/`, `/api/health` und ein unbekannter Pfad aufgerufen werden und wenn eine Route einen unerwarteten Fehler wirft (`500`), dann trägt jede Antwort die vier Security-Header. | Unit |
