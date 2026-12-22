import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { preparar, abrir } from './referencia/conducir.mjs';
import { leerExcel } from './referencia/excel.mjs';

const leer = n => JSON.parse(readFileSync(new URL(`./referencia/${n}`, import.meta.url), 'utf8'));
const historial = leer('historial.json'), config = leer('config.json'), descargas = leer('descargas.json');
const guardado = { utmHistory: JSON.stringify(historial), utmGeneratorConfig: JSON.stringify(config), theme: 'ocean' };

test('Limpiar deja mes y año actuales y esconde los campos condicionales', async ({ context, baseURL }) => {
  const page = await preparar(context);
  await abrir(page, baseURL);
  const visibles = () => page.evaluate(() => [...document.querySelectorAll('#utmForm input, #utmForm select')].filter(e => e.offsetParent).map(e => `${e.id}=${e.value}`));
  const alAbrir = await visibles();
  expect(alAbrir).toContain('mes=OCTUBRE');
  expect(alAbrir).toContain('ano=2026');
  for (const [id, v] of [['division', 'brand'], ['plataforma', 'google'], ['mediumGoogle', 'display'], ['urlDestino', 'custom'], ['objetivo', 'custom'], ['tipoCampana', 'custom'], ['motivo', 'custom'], ['codigoPieza', 'custom'], ['mes', 'MARZO'], ['ano', '2028']]) await page.selectOption('#' + id, v);
  await page.fill('#urlCustom', 'https://www.sanfernando.pe/x');
  expect((await visibles()).length).toBeGreaterThan(alAbrir.length);
  await page.getByRole('button', { name: 'LIMPIAR' }).click();
  expect(await visibles()).toEqual(alAbrir);
  await expect(page.locator('.toast').last()).toHaveText('Formulario limpiado');
  expect(await page.locator('#accountLinkOption').evaluate(o => o.style.display)).toBe('none');
  // con Meta también, y account_link vuelve sólo con Google
  await page.selectOption('#plataforma', 'facebook');
  await page.getByRole('button', { name: 'LIMPIAR' }).click();
  expect(await visibles()).toEqual(alAbrir);
});

test('el historial, la configuración y el tema guardados siguen cargando', async ({ context, baseURL }) => {
  const page = await preparar(context);
  await abrir(page, baseURL, guardado);
  await expect(page.locator('#totalCount')).toHaveText('10');
  await expect(page.locator('#brandCount')).toHaveText('4');
  await expect(page.locator('#ecomCount')).toHaveText('6');
  await expect(page.locator('.utm-item')).toHaveCount(historial.length);
  await expect(page.locator('.url-status-badge')).toHaveText(['Verificando...', 'Error (TIMEOUT)', 'OK (200)', 'Redirect (300)', 'OK (CORS)', 'Error (404)', 'OK (200)', 'OK (200)', 'OK (200)', 'OK (200)']);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'ocean');
  const opciones = id => page.locator(`#${id} option`).evaluateAll(o => o.map(x => x.value));
  expect(await opciones('tipoCampana')).toEqual(['', ...config.campanias.map(c => c.nombre), 'account_link', 'custom']);
  expect(await opciones('motivo')).toEqual(['', ...config.motivos.map(c => c.nombre), 'custom']);
  expect(await opciones('codigoPieza')).toEqual(['', ...config.codigosBrand.map(c => c.codigo), 'custom']);
  expect(await opciones('urlDestino')).toEqual(['', ...config.urls.map(c => c.url), 'custom']);
  // abrir la página no reescribe nada
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual(guardado);
  await page.locator('.utm-item').nth(2).getByRole('button', { name: 'Copiar' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(historial[2].urlCompleta);
});

test('CSV y Excel salen como los del original', async ({ context, baseURL }) => {
  const page = await preparar(context), pedidos = [];
  page.on('request', r => pedidos.push(r.url()));
  await abrir(page, baseURL, guardado);
  const bajar = async nombre => { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: nombre }).click()]); return [d.suggestedFilename(), readFileSync(await d.path())]; };
  const [csv, texto] = await bajar('CSV');
  expect({ archivo: csv, texto: texto.toString('utf8') }).toEqual(descargas.csv);
  const [xls, datos] = await bajar('Excel');
  expect({ archivo: xls, ...await leerExcel(datos) }).toEqual(descargas.excel);
  expect(pedidos.filter(u => u.includes('xlsx'))).toEqual([new URL('/vendor/xlsx.full.min.js', baseURL).href]);
});

test('sólo se publica public/', async ({ request }) => {
  for (const r of ['/README.md', '/Identidad%20Visual%20Reset.md', '/package.json', '/package-lock.json', '/netlify.toml', '/test-fonts.html', '/tests/server.mjs', '/docs/inventario.md', '/css/forms.css', '/src/form.js', '/.git/config', '/no-existe']) expect((await request.get(r)).status(), r).toBe(404);
  for (const r of ['/', '/index.html', '/linky-logo.png', '/assets/js/main.js', '/assets/css/forms.css', '/src/main.js', '/vendor/LICENSE-sheetjs.txt']) expect((await request.get(r)).status(), r).toBe(200);
});

test('lo que cambia se revalida; sólo lo de terceros queda en caché', async ({ request }) => {
  for (const r of ['/', '/index.html', '/assets/js/main.js', '/assets/css/forms.css', '/src/main.js']) {
    const h = (await request.get(r)).headers();
    expect(h['cache-control'], r).toMatch(/max-age=0, ?must-revalidate/);
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['x-content-type-options']).toBe('nosniff');
  }
  expect((await request.get('/vendor/xlsx.full.min.js')).headers()['cache-control']).toContain('immutable');
});

test('un HTML viejo en caché salta a la página nueva una sola vez', async ({ page, baseURL }) => {
  const visitas = [];
  await page.route(baseURL + '/', r => r.fulfill({ contentType: 'text/html', body: '<script type="module" src="./src/main.js"></script>viejo' }));
  page.on('framenavigated', f => visitas.push(new URL(f.url()).pathname + new URL(f.url()).search));
  await page.goto('/');
  await page.waitForURL('**/?v=3');
  await expect(page.locator('#utmForm')).toBeVisible();
  await page.waitForTimeout(500);
  expect(visitas).toEqual(['/', '/?v=3']);
});
