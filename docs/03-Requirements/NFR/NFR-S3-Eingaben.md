---
type: requirement
id: NFR-S3
kind: nfr
---
# NFR-S3 Eingaben

Teil von [[Requirements]] · Umgesetzt in: noch offen (Schritt 5)

Jedes Textfeld hat eine Mindest- und Höchstlänge, die das Backend prüft (`422`). Text wird nach NFC normalisiert und an den Rändern von unsichtbaren Zeichen befreit. NUL- und Steuerzeichen lehnt das Backend ab (`400` oder `422`, nie `500`). Die Längenprüfung gilt für den normalisierten Text. Kein unescapetes HTML in der Anzeige, nur parametrisierte SQL-Abfragen.

## Akzeptanzkriterien
| ID | Gegeben … wenn … dann … | Test |
| --- | --- | --- |
| AC-S3 | Gegeben ein Textfeld, wenn es ein NUL-Zeichen enthält, dann antwortet das Backend `400` oder `422`; „é“ als ein Zeichen und als „e“ plus Akzent gelten als gleich. | Unit |
