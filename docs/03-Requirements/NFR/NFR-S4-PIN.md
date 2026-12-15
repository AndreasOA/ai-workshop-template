---
type: requirement
id: NFR-S4
kind: nfr
---
# NFR-S4 PIN

Teil von [[Requirements]] · Umgesetzt in: noch offen (Schritt 5)

Gilt, sobald es einen Admin-Bereich mit PIN gibt. Die PIN wird nur gehasht gespeichert (z. B. PBKDF2 oder Argon2, Mindestwerte in `AGENTS.md`, „Sicherheit hinter Render“), mit Constant-Time-Vergleich geprüft und steht in keiner API-Antwort und keinem Log. Ist der Hash in der Env-Variable leer, zu schwach oder ungültig (z. B. der Platzhalter aus dem ersten Deploy), öffnet keine PIN den Admin-Bereich.

Die Prüfung erlaubt höchstens 5 Fehlversuche pro Minute und IP und höchstens 20 pro Minute über alle Adressen zusammen. Darüber: `429` mit `Retry-After`, bevor der Hash gerechnet wird. Eine neue PIN hat 8 bis 12 Zeichen.

## Akzeptanzkriterien
| ID | Gegeben … wenn … dann … | Test |
| --- | --- | --- |
| AC-S4 | Gegeben eine gesetzte Admin-PIN, wenn jemand sich mit der richtigen und mit einer falschen PIN anmeldet, dann gelingt nur die richtige, und weder PIN noch Hash stehen in Antwort oder Log. Ist der Hash leer, zu schwach oder ungültig, gelingt keine Anmeldung, und die Antwort ist kein `500`. | Unit |
| AC-S6 | Gegeben eine gesetzte Admin-PIN, wenn in einer Minute der 6. Fehlversuch derselben IP oder der 21. aus verschiedenen Adressen kommt, dann antwortet die App `429` mit `Retry-After`, ohne den Hash zu rechnen. Eine Minute nach dem letzten gezählten Fehlversuch gelingt die richtige PIN wieder. Eine offene Admin-Sitzung bleibt die ganze Zeit gültig. | Unit |
