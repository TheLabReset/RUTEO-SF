// Abre la página con reloj fijo, sin red y con lo que hubiera guardado en el navegador.
import { readFileSync } from 'node:fs';
export const leer = n => JSON.parse(readFileSync(new URL(`./referencia/${n}.json`, import.meta.url), 'utf8'));
export const HOY = '2026-10-15T15:00:00.000Z';
export async function abrir(page, antes = {}, hoy = HOY) {
  const problemas = [];
  page.on('pageerror', e => problemas.push(`JS: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problemas.push(`consola: ${m.text()}`); });
  await page.clock.setFixedTime(new Date(hoy));
  await page.route(/^https:\/\/([\w.-]+\.)?(sanfernando\.pe|wa\.me)[/?:#]/, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: '' }));
  await page.addInitScript(o => { if (sessionStorage.sembrado) return; sessionStorage.sembrado = 1; for (const k in o) localStorage.setItem(k, typeof o[k] === 'string' ? o[k] : JSON.stringify(o[k])); }, antes);
  await page.goto('/'); await page.waitForFunction(() => window.linky);
  return problemas;
}
