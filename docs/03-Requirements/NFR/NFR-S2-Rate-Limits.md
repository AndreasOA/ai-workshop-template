---
type: requirement
id: NFR-S2
kind: nfr
---
# NFR-S2 Rate Limits

Teil von [[Requirements]] · Umgesetzt in: noch offen (Schritt 5)

Schreib-Endpunkte erlauben höchstens 120 Anfragen pro Minute und IP. Darüber: `429` mit `Retry-After`. Die IP kommt aus `CF-Connecting-IP`, IPv6 zählt pro `/64` (siehe `AGENTS.md`, „Sicherheit hinter Render“). Im Raum teilen sich alle Handys eine öffentliche IP: darum 120 und nicht 10. Die Grenzen für die PIN stehen in [[NFR-S4-PIN]].

## Akzeptanzkriterien
| ID | Gegeben … wenn … dann … | Test |
| --- | --- | --- |
| AC-S2 | Gegeben ein Schreib-Endpunkt, wenn die 121. Anfrage derselben IP in einer Minute kommt, dann antwortet er `429` mit `Retry-After`. Ein gefälschter `X-Forwarded-For` ändert daran nichts, und gleichzeitige Anfragen rutschen nicht durch. | Unit |
