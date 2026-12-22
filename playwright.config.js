import { defineConfig, devices } from '@playwright/test';
import { sinRed } from './tests/referencia/conducir.mjs';

// Local: levanta tests/server.mjs con las cabeceras de netlify.toml.
// Producción: BASE_URL=https://tu-sitio.netlify.app npm test
// CHROMIUM_PATH: usa ese Chromium en vez del que instala Playwright.
const remoto = process.env.BASE_URL;
const local = 'http://localhost:4183';

export default defineConfig({
  testDir: 'tests',
  timeout: 90_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: remoto || local,
    locale: 'es-PE',
    timezoneId: 'America/Lima',
    permissions: ['clipboard-read', 'clipboard-write'],
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined, args: [sinRed(remoto || local)] },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } }],
  webServer: remoto ? undefined : { command: 'node tests/server.mjs', url: local, reuseExistingServer: !process.env.CI },
});
