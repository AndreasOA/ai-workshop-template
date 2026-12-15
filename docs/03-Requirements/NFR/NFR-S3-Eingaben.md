---
type: requirement
id: NFR-S3
kind: nfr
---
# NFR-S3 Eingaben

Teil von [[Requirements]] · Umgesetzt in: [[t00-walking-skeleton]] (AC-S5) · AC-S3 noch offen (Schritt 5)

Jedes Textfeld hat eine Mindest- und Höchstlänge, die das Backend prüft (`422`). Text wird nach NFC normalisiert und an den Rändern von unsichtbaren Zeichen befreit. NUL- und Steuerzeichen lehnt das Backend ab (`400` oder `422`, nie `500`). Die Längenprüfung gilt für den normalisierten Text. Kein unescapetes HTML in der Anzeige, nur parametrisierte SQL-Abfragen.

Ein Body über 4 KB bekommt `413`. Keine Fehlerantwort schreibt die Eingabe oder einen Stacktrace zurück.

## Akzeptanzkriterien
| ID | Gegeben … wenn … dann … | Test |
| --- | --- | --- |
| AC-S3 | Gegeben ein Textfeld, wenn es ein NUL-Zeichen enthält, dann antwortet das Backend `400` oder `422`; „é“ als ein Zeichen und als „e“ plus Akzent gelten als gleich. Ungültige Werte (auch `NaN`, `1e400` und ein einzelnes Surrogat) geben `400` oder `422`, und die Antwort enthält die Eingabe nicht. | Unit |
| AC-S5 | Gegeben die App läuft, wenn ein Body über der Grenze kommt, mit oder ohne `Content-Length`, dann antwortet sie `413`. Wenn eine Route einen unerwarteten Fehler wirft, dann antwortet sie `500` mit festem Text, ohne Eingabe und Stacktrace. | Unit |
