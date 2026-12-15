/**
 * Screen sizes of the project (AGENTS.md, "Größen") for the Playwright config and the tests.
 * A phone test starts with: test.use(phone);
 */
import { devices } from '@playwright/test';

/** Desktop screen. */
export const desktop = { width: 1920, height: 1080 };

/** Page area of that screen without tabs, address bar and taskbar: for "visible without scrolling". */
export const desktopPage = { width: 1920, height: 950 };

// Playwright allows defaultBrowserType only at the top of a file. Without it, phone also works in a describe block.
const { defaultBrowserType: _browser, ...pixel7 } = devices['Pixel 7'];

/** Phone with touch and mobile Chromium. An iPhone profile would start WebKit, which CI does not install. */
export const phone = { ...pixel7, viewport: { width: 414, height: 896 } };
