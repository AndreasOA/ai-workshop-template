/**
 * Playwright configuration: the tests run against the backend, which serves the built frontend.
 * It does not build the frontend. The rules behind it are in docs/00-Start/Test-Regeln.md.
 * The walking skeleton (task t00-walking-skeleton) adapts "webServer" to the stack in ADR-001-Stack.md.
 */
import { existsSync } from 'node:fs';
import { defineConfig, devices, type Project } from '@playwright/test';
import { desktop } from './viewports';

// GitHub sets CI. CI=1 on your own machine runs the tests like the pipeline, in the installed Google Chrome.
const isCI = Boolean(process.env.CI);

// Every worktree has its own port (scripts/worktree.mjs), so no test reaches the server of another task.
const port = Number(process.env.E2E_PORT || 8765);
const baseURL = `http://127.0.0.1:${port}`;

// Example for a Python backend: its .venv on your machine, the Python of the runner in CI.
// The path counts from e2e/, where every documented command runs. No import.meta: it needs "type": "module".
const venv = ['.venv/bin/python', '.venv/Scripts/python.exe'].find((file) =>
  existsSync(`../backend/${file}`),
);

const FPS_TESTS = /fps\.spec\.ts$/;

// Only on your own machine: CI runners draw without a graphics card, so the same code gives 35 to 60 fps there.
const fps: Project = {
  name: 'fps',
  testMatch: FPS_TESTS,
  // Starts after all other tests and uses one worker, so nothing else takes computing time.
  dependencies: ['chromium'],
  workers: 1,
  use: { ...devices['Desktop Chrome'], viewport: desktop, trace: 'off', video: 'off' },
};

export default defineConfig({
  // The reviewer runs an own script from a folder outside the repo (docs/00-Start/Test-Regeln.md).
  testDir: process.env.E2E_TESTS || './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // A test that is red once gets its own task, not a second try (AGENTS.md).
  retries: 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    {
      name: 'chromium',
      testIgnore: FPS_TESTS,
      use: {
        ...devices['Desktop Chrome'],
        viewport: desktop,
        ...(isCI && { channel: 'chrome' }),
      },
    },
    ...(isCI ? [] : [fps]),
  ],
  webServer: {
    // Quoted, because cmd.exe on Windows does not start an unquoted path with "/".
    command: `"${venv ?? 'python'}" -m uvicorn app.main:app --host 127.0.0.1 --port ${port} --no-proxy-headers`,
    cwd: '../backend',
    // Values the app needs go into "env" here, as fixed test values. The tests must run without a .env file.
    // DATABASE_URL is different: scripts/worktree.mjs sets it per worktree, and "env" would win over it.
    // Write: DATABASE_URL: process.env.DATABASE_URL ?? '<local test database>'.
    url: `${baseURL}/api/health`,
    // Never test against a server that is already running: it can be an old build or another task.
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
