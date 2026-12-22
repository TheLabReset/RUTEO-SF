import { defineConfig, devices } from '@playwright/test';

// Local: levanta tests/server.mjs con las cabeceras de netlify.toml.
// Producción: BASE_URL=https://tu-sitio.netlify.app npm test
// CHROMIUM_PATH: usa ese Chromium en vez del que instala Playwright.
const remoto = process.env.BASE_URL, puerto = process.env.PORT || '4183', local = `http://localhost:${puerto}`;

export default defineConfig({
  testDir: 'tests',
  timeout: 180_000, // los recorridos largos toman 30 s, y más si la máquina está ocupada
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: remoto || local, locale: 'es-PE', timezoneId: 'America/Lima', permissions: ['clipboard-read', 'clipboard-write'] },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], locale: 'es-PE', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined }, viewport: { width: 1440, height: 1000 } } }],
  webServer: remoto ? undefined : { command: 'node tests/server.mjs', env: { PORT: puerto }, url: local, reuseExistingServer: !process.env.CI },
});
