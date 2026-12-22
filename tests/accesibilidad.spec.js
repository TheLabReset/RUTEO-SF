// WCAG 2.2 AA en cada estado de la pantalla, en oscuro y claro. Una prueba por tramo para que corran a la vez.
import { test } from '@playwright/test';
import { abrir, leer } from './abrir.mjs';
import { ANCHOS, axe, bordes, expect, medidas } from './visual.mjs';
const tecla = (page, k = 'Escape') => page.keyboard.press(k);
const base = (page, i) => page.locator('[data-act=base]').nth(i).click();
const TRAMOS = {
  async anchos(page, ver) { expect(await bordes(page)).toEqual([]); for (const w of ANCHOS) { await page.setViewportSize({ width: w, height: 900 }); await ver(w); } await page.locator('.gen:visible').click(); await tecla(page); await ver('faltan campos'); },
  async estados(page, ver) {
    await base(page, 8); await ver('Brand en Meta'); await base(page, 6); await ver('Google'); await base(page, 2); await ver('página con ancla y caracteres raros');
    await page.check('input[name=obj][value=otro]', { force: true }); await page.keyboard.type('Día uno'); await tecla(page); await ver('objetivo propio');
    await page.fill('#cbPagina-i', 'www.sanfernando.pe'); await tecla(page); await ver('página inválida');
    await page.click('#cbCampana-i'); await ver('campo abierto'); await tecla(page); await page.fill('#cbMotivo-i', 'pol'); await ver('escribiendo'); await tecla(page); await page.fill('#cbMotivo-i', 'Pollo'); await tecla(page); await ver('mayúsculas distintas');
    await page.click('#ddMes-b'); await ver('desplegable abierto'); await tecla(page);
    for (const w of [390, 320]) { await page.setViewportSize({ width: w, height: 800 }); await base(page, 8); await ver(`lleno ${w}`); }
  },
  async dialogos(page, ver) {
    await base(page, 8); await page.click('#btnGen'); await ver('repetido'); await tecla(page);
    await page.click('#btnVaciar'); await ver('confirmar'); await tecla(page);
    for (const w of [1440, 320]) { await page.setViewportSize({ width: w, height: 800 }); await page.click('#btnAyuda'); await ver(`ayuda ${w}`); await tecla(page); }
  },
  async listas(page, ver) {
    await page.click('#btnListas');
    for (const w of [1440, 390, 320]) { await page.setViewportSize({ width: w, height: 800 }); for (const k of await page.locator('#segListas input').evaluateAll(e => e.map(x => x.value))) { await page.check(`#segListas input[value=${k}]`, { force: true }); await ver(`${k} ${w}`); } }
    await page.check('#segListas input[value=campanias]', { force: true }); await page.fill('#cfg-nombre', 'cyber'); await page.click('#cfgAdd'); await ver('repetida en la lista');
  },
};
for (const tema of ['dark', 'light']) for (const [n, recorrer] of Object.entries(TRAMOS)) test(`AA ${tema}: ${n}`, async ({ page }) => {
  await abrir(page, { utmHistory: leer('historial'), utmGeneratorConfig: leer('config'), theme: tema });
  const mal = {}; await recorrer(page, async q => { const m = [...await axe(page), ...await medidas(page)]; if (m.length) mal[q] = m; });
  expect(mal).toEqual({});
});
