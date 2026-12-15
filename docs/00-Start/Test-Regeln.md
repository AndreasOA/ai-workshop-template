---
type: reference
---
# Test-Regeln

Für alle, die E2E-Tests oder Tests zu Tempo und Gleichzeitigkeit schreiben oder prüfen. Den Kern nennt `AGENTS.md`, Arbeitsregel 4. Die meisten Regeln kommen aus Fehlern im Probelauf.

## Was das Template mitbringt
- `e2e/playwright.config.ts` hat zwei Projekte: `chromium` für alle Tests und `fps` nur für die Bildrate. Der Block `webServer` ist ein Beispiel für Python; `t00` passt ihn an den Stack an.
- `E2E_PORT` ist der Port der App im Test, ohne Angabe `8765`. Jeder Worktree hat seinen eigenen; `scripts/worktree.mjs run` setzt ihn. Schreib nie eine feste Adresse in einen Test: `page.goto('/')` reicht.
- Die Config startet die App immer selbst, aber sie baut das Frontend nicht. Bau es vor jedem lokalen Lauf, sonst testest du den alten Stand. Ist der Port belegt, bricht sie ab, statt einen alten oder fremden Server zu testen.
- `e2e/viewports.ts` hat die Größen. Ohne Angabe läuft ein Test auf dem Desktop. Einen Handy-Test startest du so; er geht auch in einem `describe`-Block:
  ```ts
  import { phone } from '../viewports';

  test.use(phone);
  ```
- `e2e/proof-test.ts` ist der Rahmen für den Beweis-Test, siehe unten.

## Beweis-Test
`e2e/tests/pr-proof.spec.ts` zeigt das Feature des aktuellen PR. Was er speichert und wann er rot ist, steht in `AGENTS.md`, „Beweis im PR“.

### Schreiben
- **Pakete in `e2e/`:** `@playwright/test` ab 1.64 und `@axe-core/playwright`. Mit einer älteren Version zeigt das Video den getippten Text im Klartext, auch eine PIN.
- **Ein `proofTest` je PR,** auf der obersten Ebene der Datei, nicht in `test.describe`: Die Dateien haben feste Namen, ein zweiter Test bricht darum ab. Mehrere Abläufe gehören als Schritte in denselben Test.
- **Eigene Testdaten:** Der Ablauf läuft auf Desktop und Handy gleichzeitig. Beide Läufe dürfen sich keine Daten teilen; nimm z. B. `testInfo.testId` im Namen. `proofTest` gibt dem Ablauf `page`, `context`, `request`, `testInfo` und `step`.
- **`step('Leere Liste')`** nach jedem wichtigen Zustand, auch Fehler und leere Ansichten. Es speichert z. B. `phone-1-leere-liste.png` und prüft die Seite in diesem Zustand.
- **Fehler, die zum Ablauf gehören:** Antwortet die API absichtlich mit `422`, schreibt der Browser das in die Konsole. Nenn genau diesen Fehler, nie ein Muster, das alles erlaubt:
  ```ts
  proofTest('T04 Leerer Text wird abgelehnt', ablauf, { expectedConsoleErrors: [/status of 422/] });
  ```
- **Seite zu breit:** Die Meldung nennt Elemente, die über den Rand ragen. Auf dem Handy ist die Seite auch dann zu breit, wenn im `<head>` `<meta name="viewport" …>` fehlt. Versteck das Scrollen nicht mit `overflow-x: hidden` auf `html` oder `body`: Der Inhalt bleibt dann abgeschnitten, und der Test bleibt rot. Eine breite Tabelle scrollt in ihrem eigenen Bereich.

### Prüfen (für den Reviewer)
Prüf das Ergebnis selbst im Worktree. Warte nicht auf die Pipeline; ihre Dateien ersetzen diese Prüfung nicht.
1. **Test ausführen.** Bau zuerst das Frontend (`AGENTS.md`, „Lokale Befehle“), dann in `e2e/`:
   ```bash
   node ../scripts/worktree.mjs run -- npx playwright test --project=chromium pr-proof
   ```
   Er löscht die alten Dateien und schreibt neue nach `e2e/proof/`. Das und der Build sind keine Änderung am Projekt, denn Git ignoriert sie.
2. **Jedes Bild öffnen,** mit deinem Werkzeug für Dateien oder Bilder, nicht nur die Namen auflisten. Vergleich es mit dem Mockup unter `docs/04-Design/mockups/` und mit dem Zielzustand der Task-Datei: Fehlt etwas? Ist etwas abgeschnitten, verdeckt oder falsch ausgerichtet? Stimmen Texte, Farben, Abstände und der Zustand?
3. **Den Ablauf prüfen.** Kein Agent spielt `.webm` sicher ab. Nimm darum die Bilder der Schritte. Fehlt ein wichtiger Zustand, mach das Bild in Punkt 4 selbst.
4. **Die App selbst öffnen, immer,** auch wenn die Bilder schon einen Fehler zeigen: auf Desktop und Handy, und den Ablauf durchgehen, auch mit einer falschen Eingabe. Start sie mit dem Befehl aus „Lokale Befehle“ über `worktree.mjs run` und beende sie danach. Hast du kein Browser-Werkzeug, schreib ein Skript in einen Temp-Ordner außerhalb des Repos und starte es in `e2e/` mit `node ../scripts/worktree.mjs run -- node <temp-ordner>/pruefung.cjs`:
   ```js
   const { chromium } = require(require.resolve('@playwright/test', { paths: [process.cwd()] }));
   const sizes = {
     desktop: { viewport: { width: 1920, height: 1080 } },
     phone: { viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true },
   };
   (async () => {
     const browser = await chromium.launch();
     for (const [name, size] of Object.entries(sizes)) {
       const page = await browser.newPage(size);
       await page.goto(`http://127.0.0.1:${process.env.E2E_PORT || 8765}/`);
       // Ablauf durchgehen, nach jedem Schritt ein Bild. Warte vorher auf den neuen Text, sonst zeigt es den Stand davor:
       // await page.getByText('Gespeichert').waitFor();
       await page.screenshot({ path: `${__dirname}/${name}-1.png`, fullPage: true });
     }
     await browser.close();
   })();
   ```
5. **Antworten:** eine Zeile je Bild mit dem, was abweicht, oder „keine Abweichung“. Eine Abweichung, die ein Nutzer sieht, ist ein Befund. Dazu eine Zeile zur App: Größen, Schritte und was du gesehen hast.

**Kannst du keine Bilder öffnen,** schreib „Bilder nicht geprüft“ und nenn die Dateien. Gib dann kein „PR ok“: Die Haupt-Session prüft die Bilder oder zeigt sie der Person. Welcher Agent Bilder öffnen kann, steht in [[Arbeiten-mit-Sub-Agents]], „Bilder prüfen“.

## Welcher Browser
| Lauf | Browser | Wofür |
| --- | --- | --- |
| `npx playwright test --project=chromium` | Chromium von Playwright, feste Version | der Alltag und jede lange Wiederholung |
| dasselbe mit `CI=1` | Google Chrome, das auf dem Rechner installiert ist | einmal vor dem PR, der die Startseite anlegt oder ihren `<head>` ändert, und wenn die Pipeline rot ist, dein Lauf aber grün |

Mit `CI=1` läuft fast alles wie in der Pipeline:
```bash
# macOS, Linux, Git Bash
CI=1 npx playwright test --project=chromium
```
```powershell
# Windows PowerShell
$env:CI = '1'; npx playwright test --project=chromium; Remove-Item Env:CI
```
Fehlt Google Chrome auf dem Rechner, bricht der Lauf ab. Dann prüft es die Pipeline.

- **Favicon:** Google Chrome fragt nach `/favicon.ico`, wenn die Seite kein Icon nennt. Das gibt `404` und einen Fehler in der Konsole. Das Chromium von Playwright fragt nicht, darum war der Test lokal grün und in der Pipeline rot. Ein `data:`-Icon hilft nicht, die CSP blockiert es. Die Seite nennt darum eine echte Datei: `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`.
- **Lange Wiederholungen ohne `CI=1`:** Google Chrome aktualisiert sich selbst, auch mitten im Lauf. Im Probelauf brach so einer von 660 Tests ab, ohne Fehler im Code.

Im Worktree kommt `node ../scripts/worktree.mjs run --` vor jeden `npx`-Befehl dieser Seite, damit Port und Datenbank stimmen.

## „Nur einmal, während eine Anfrage läuft“
Ein Doppelklick darf nicht zweimal speichern oder löschen. Antwortet der Mock im Test sofort, ist die erste Anfrage vor dem zweiten Klick fertig, und der Test ist auch ohne den Schutz grün. Halte die Antwort darum zurück:
```ts
test('Ein Doppelklick löscht nur einmal', async ({ page }) => {
  let anfragen = 0;
  let antworten = () => {};
  const freigabe = new Promise<void>((weiter) => (antworten = weiter));
  await page.route('**/api/eintraege/1', async (route) => {
    anfragen += 1;
    await freigabe;
    await route.fulfill({ status: 204 });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Löschen' }).dblclick();
  await expect.poll(() => anfragen).toBe(1);
  antworten();
  await expect(page.getByText('Mein Eintrag')).toBeHidden();
  expect(anfragen).toBe(1);
});
```
Prüf den Test einmal ohne den Schutz im Code: Er muss rot werden. In Unit-Tests gilt dasselbe, mit einem Promise, das der Test selbst auflöst.

## Tempo
- **Die Pipeline misst nichts, was von der Last der Maschine abhängt.** Auf den Rechnern von GitHub kam derselbe Code auf 35 bis 60 Bilder pro Sekunde. Das Gate ist ein Unit-Test, z. B. die Rechenzeit pro Schritt mit viel Abstand zur Grenze oder die Zahl der Abfragen.
- **Die Bildrate (FPS) im Browser misst du nur lokal.** Der Test liegt in einer Datei, die auf `fps.spec.ts` endet. Das Projekt `fps` gibt es mit `CI` gar nicht. Einzeln, vor einem Release und wenn sonst nichts läuft:
  ```bash
  npx playwright test --project=fps --no-deps
  ```
  Ohne `--no-deps` oder ohne `--project` laufen zuerst alle anderen Tests und dann `fps`, nie beides zugleich.

## Wacklige Tests
Lass einen neuen E2E-Test einmal mit `--repeat-each=20` laufen. Ein einmal roter Lauf ohne Ursache wird ein eigener Task, kein Rerun. Darum steht `retries` auf `0`.
