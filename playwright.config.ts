import { defineConfig } from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const host = '127.0.0.1';
const baseURL = `http://${host}:3300`;
const providerURL = `http://${host}:3301/v1`;
const directory = process.env.E2E_DB_DIR ?? mkdtempSync(join(tmpdir(), 'local-ai-chat-e2e-'));
if (!process.env.E2E_DB_DIR) {
  process.env.E2E_DB_DIR = directory;
  process.on('exit', () => rmSync(directory, { recursive: true, force: true }));
}

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  use: { baseURL },
  webServer: [
    { command: 'node tests/e2e/provider.mjs', url: `http://${host}:3301/health` },
    { command: 'npm run dev -- --port 3300', url: baseURL, timeout: 120000, env: {
      DATABASE_PATH: join(directory, 'chat.db'), ALLOWED_PROVIDER_URLS: providerURL, APP_SECRET: 'throwaway-e2e-secret-not-for-real-use',
    } },
  ],
});
