---
type: reference
---
# Test-Regeln

Für alle, die E2E-Tests oder Tests zu Tempo und Gleichzeitigkeit schreiben oder prüfen. Den Kern nennt `AGENTS.md`, Arbeitsregel 4. Die meisten Regeln kommen aus Fehlern im Probelauf.

## Was das Template mitbringt
- `e2e/playwright.config.ts` hat zwei Projekte: `chromium` für alle Tests und `fps` nur für die Bildrate. Der Block `webServer` ist ein Beispiel für Python; `t00` passt ihn an den Stack an.
- `E2E_PORT` ist der Port der App im Test, ohne Angabe `8765`. Jeder Worktree hat seinen eigenen; `scripts/worktree.mjs run` setzt ihn. Schreib nie eine feste Adresse in einen Test: `page.goto('/')` reicht.
- Die Config startet die App immer selbst, aber sie baut das Frontend nicht. Bau es vor jedem lokalen Lauf, sonst testest du den alten Stand. Ist der Port belegt, bricht sie ab, statt einen alten oder fremden Server zu testen.
- `E2E_TESTS` ist der Ordner mit den Tests, ohne Angabe `e2e/tests/`. Nur der Reviewer setzt ihn, für sein eigenes Skript (siehe „Prüfen“).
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
2. **Jedes Bild öffnen,** mit deinem Werkzeug für Dateien oder Bilder, nicht nur die Namen auflisten. Vergleich es mit dem Zielzustand der Task-Datei und mit dem Mockup: Fehlt etwas? Ist etwas abgeschnitten, verdeckt oder falsch ausgerichtet? Stimmen Texte, Farben, Abstände und der Zustand?
   - Mockups unter `docs/04-Design/mockups/` sind HTML. Das Skript in Punkt 4 macht ein Bild davon, in beiden Größen. Öffne es neben dem Bild der App. Wer nur den Quelltext liest, übersieht Abstände und fehlende Teile.
   - Ist die Seite länger als der Bildschirm, endet ein fester Hintergrund (`position: fixed`) im Bild vor dem unteren Rand, und eine feste Leiste steht mitten im Bild. Das kommt vom Bild der ganzen Seite und ist kein Befund. Im Zweifel mach ein Bild ohne `fullPage`.
3. **Den Ablauf prüfen.** Kein Agent spielt `.webm` sicher ab. Nimm darum die Bilder der Schritte. Fehlt ein wichtiger Zustand, mach das Bild in Punkt 4 selbst.
4. **Die App selbst öffnen, immer,** auch wenn die Bilder schon einen Fehler zeigen: den ganzen Ablauf bis zum letzten Zustand, auf Desktop und Handy, dazu mindestens eine falsche Eingabe. Schreib dafür `pruefung.spec.cjs` in einen neuen Temp-Ordner außerhalb des Repos, nie nach `e2e/tests/`:
   ```js
   const { pathToFileURL } = require('node:url');
   const e2e = process.cwd();
   const { test } = require(require.resolve('@playwright/test', { paths: [e2e] }));
   const sizes = {
     desktop: { viewport: { width: 1920, height: 1080 } },
     phone: { viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true },
   };

   for (const [name, use] of Object.entries(sizes)) {
     test.describe(name, () => {
       test.use(use);
       const bild = (page, titel) => page.screenshot({ path: `${__dirname}/${name}-${titel}.png`, fullPage: true });

       test('Mockups', async ({ page }) => {
         for (const datei of ['start']) { // alle Mockups, die zur Änderung gehören
           await page.goto(pathToFileURL(`${e2e}/../docs/04-Design/mockups/${datei}.html`).href);
           await bild(page, `mockup-${datei}`);
         }
       });

       test('Ablauf', async ({ page, request }, testInfo) => {
         // Testdaten zuerst anlegen, über die API (request), wie die Tests in e2e/tests/. Desktop und Handy laufen
         // gleichzeitig: Nimm je Größe eigene Daten, z. B. mit testInfo.testId im Namen.
         await page.goto('/');
         await bild(page, '1-start');
         // Jeder Schritt bis zum letzten Zustand, dazu eine falsche Eingabe. Vor jedem Bild auf den neuen Text warten:
         // await page.getByText('Gespeichert').waitFor();
       });
     });
   }
   ```
   Starte es in `e2e/`. Playwright startet die App mit den Testwerten aus der Config und beendet sie danach. Du brauchst also keine `.env` und keinen eigenen Server:
   ```bash
   E2E_TESTS=<temp-ordner> node ../scripts/worktree.mjs run -- npx playwright test --project=chromium
   ```
   In der PowerShell setzt du die Variable vorher: `$env:E2E_TESTS = '<temp-ordner>'`, und löschst sie danach mit `Remove-Item Env:E2E_TESTS`. Öffne dann jedes Bild im Temp-Ordner.
5. **Antworten:** eine Zeile je Bild mit dem, was abweicht, oder „keine Abweichung“, und dem Mockup-Bild, mit dem du es verglichen hast. Eine Abweichung, die ein Nutzer sieht, ist ein Befund. Dazu eine Zeile zur App: Größen, Schritte und was du gesehen hast.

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
