---
type: requirement
id: NFR-S4
kind: nfr
---
# NFR-S4 PIN

Teil von [[Requirements]] · Umgesetzt in: noch offen (Schritt 5)

Gilt, sobald es einen Admin-Bereich mit PIN gibt. Die PIN wird nur gehasht gespeichert (z. B. PBKDF2 oder Argon2), mit Constant-Time-Vergleich geprüft und steht in keiner API-Antwort und keinem Log. Ist der Hash in der Env-Variable leer oder ungültig (z. B. der Platzhalter aus dem ersten Deploy), öffnet keine PIN den Admin-Bereich.

## Akzeptanzkriterien
| ID | Gegeben … wenn … dann … | Test |
| --- | --- | --- |
| AC-S4 | Gegeben eine gesetzte Admin-PIN, wenn jemand sich mit der richtigen und mit einer falschen PIN anmeldet, dann gelingt nur die richtige, und weder PIN noch Hash stehen in Antwort oder Log. Ist der Hash leer oder ungültig, gelingt keine Anmeldung, und die Antwort ist kein `500`. | Unit |
