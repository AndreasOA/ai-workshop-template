/**
 * Proof of a visible change (AGENTS.md, "Beweis im PR"): runs one flow on desktop and phone, records image and video
 * of each, and checks layout, browser console and accessibility. It does not compare images with the mockup.
 */
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import {
  expect,
  test,
  type APIRequestContext,
  type BrowserContext,
  type Page,
  type TestInfo,
} from '@playwright/test';
import { desktop, phone } from './viewports';

/** What the flow of a proof test gets. */
export interface ProofFlow {
  /** The page, already in the size of this run. */
  page: Page;
  context: BrowserContext;
  request: APIRequestContext;
  testInfo: TestInfo;
  /** Saves an image of a main step, e.g. proof/phone-1-leere-liste.png, and checks the page in this state. */
  step: (name: string) => Promise<void>;
}

/** Options of a proof test. */
export interface ProofOptions {
  /** Console errors the flow causes on purpose, e.g. /422/ for a rejected input. */
  expectedConsoleErrors?: RegExp[];
}

// The label with the action is off: it shows typed text in clear, also a PIN.
const visibleActions = {
  style: {
    point: 'width: 28px; height: 28px; border-radius: 50%; background: rgb(229 72 77 / 50%)',
    highlight: 'outline: 3px solid rgb(229 72 77)',
    title: 'display: none',
  },
};

const sizes = [
  { name: 'desktop', use: { viewport: desktop } },
  { name: 'phone', use: phone },
];

/**
 * Registers the proof test twice, as desktop and as phone run. Each run writes its files to e2e/proof/.
 * @param title What the proof shows, e.g. "T03 Eintrag erscheint in der Liste".
 * @param flow The flow of the feature with real checks. Its last state becomes desktop.png and phone.png.
 * @param options Console errors that belong to the flow.
 */
export function proofTest(
  title: string,
  flow: (run: ProofFlow) => Promise<void>,
  options: ProofOptions = {},
): void {
  for (const size of sizes) {
    test.describe(size.name, () => {
      test.use(size.use);
      test(`Beweis: ${title}`, async ({ page, context, request }, testInfo) => {
        // Highlighted clicks take half a second each, and a video may last up to 30 seconds.
        test.setTimeout(90_000);
        const file = proofFiles(size.name, testInfo);
        const consoleErrors = collectConsoleErrors(page, options.expectedConsoleErrors ?? []);
        let steps = 0;
        const step = (name: string) => capture(page, file(`-${++steps}-${slug(name)}.png`), name);

        // Repeated runs (--repeat-each) test the flow only: many videos at once overload a laptop.
        if (testInfo.repeatEachIndex === 0) {
          await page.screencast.start({ path: file('.webm'), size: size.use.viewport });
          await page.screencast.showActions(visibleActions);
        }
        try {
          await flow({ page, context, request, testInfo, step });
          await capture(page, file('.png'), 'Endzustand');
        } finally {
          await page.screencast.stop();
        }
        expect.soft(consoleErrors, 'Fehler in der Browser-Konsole').toEqual([]);
      });
    });
  }
}

/** Removes the old files of this size, so nobody mistakes them for new ones, and returns a function for file paths. */
function proofFiles(size: string, testInfo: TestInfo): (ending: string) => string {
  // Repeated runs work at the same time and must not write the same files.
  const folder = testInfo.repeatEachIndex === 0 ? 'proof' : testInfo.outputPath('proof');
  mkdirSync(folder, { recursive: true });
  // Only this size: the other one runs at the same time.
  const old = readdirSync(folder).filter((name) => name.startsWith(size));
  old.forEach((name) => rmSync(`${folder}/${name}`));
  return (ending) => `${folder}/${size}${ending}`;
}

/** Collects uncaught exceptions and console errors, except the expected ones. */
function collectConsoleErrors(page: Page, expected: RegExp[]): string[] {
  const errors: string[] = [];
  const add = (text: string) => {
    if (!expected.some((pattern) => pattern.test(text))) errors.push(text);
  };
  page.on('pageerror', (error) => add(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') add(`${message.text()} (${message.location().url})`);
  });
  return errors;
}

/** Takes the image first, so a failed check still has one. Soft checks: one run reports all problems. */
async function capture(page: Page, path: string, name: string): Promise<void> {
  await finishAnimations(page);
  // The mouse pointer and the highlights belong into the video, not into the image.
  await page.screencast.hideActions();
  await page.screenshot({ path, fullPage: true, scale: 'css' });
  await page.screencast.showActions(visibleActions);
  expect.soft(await sidewaysScroll(page), `Zu breit für den Bildschirm (${name})`).toEqual([]);
  expect.soft(await accessibilityFindings(page), `Barrierefreiheit (${name})`).toEqual([]);
}

/** Waits for running animations with an end: a half faded-in text has too little contrast. */
async function finishAnimations(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const running = document
      .getAnimations()
      .filter(
        (a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity,
      );
    await Promise.allSettled(running.map((a) => a.finished));
  });
}

/** Returns nothing when the page fits, else its width and some elements that reach beyond the right edge. */
function sidewaysScroll(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    if (scrollWidth <= clientWidth) return [];
    const tooWide = [...document.body.querySelectorAll('*')]
      .filter((element) => element.getBoundingClientRect().right > clientWidth + 1)
      .map((element) => element.outerHTML.slice(0, 80));
    return [`Seite ${scrollWidth} px, Bildschirm ${clientWidth} px`, ...tooWide.slice(0, 3)];
  });
}

/** Returns the serious and critical findings of axe, each with the first elements it names. */
async function accessibilityFindings(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, help, nodes }) => {
      const places = nodes.slice(0, 3).map((node) => node.target.join(' '));
      return `${id}: ${help} (${places.join(', ')})`;
    });
}

/** Turns a step name into a file name: "Leere Übersicht" becomes "leere-ubersicht". */
function slug(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
}
