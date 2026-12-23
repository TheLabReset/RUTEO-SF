// Aceptación: cada función del inventario, usada con mouse y teclado.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { abrir, leer } from './abrir.mjs';
import { leerExcel } from './referencia/excel.mjs';

const link = page => page.locator('#url').textContent();
const op = (page, n, v) => page.check(`input[name="${n}"][value="${v}"]`, { force: true });
async function escribe(page, cb, texto, tecla = 'Tab') { await page.click(`#${cb}-i`); await page.fill(`#${cb}-i`, ''); await page.locator(`#${cb}-i`).pressSequentially(texto); if (tecla) await page.keyboard.press(tecla); }
async function elige(page, cb, v) { await page.click(`#${cb}-i`); await page.click(`#${cb}-l .dd-o[data-v="${v}"]`); }
async function pill(page, dd, v) { await page.click(`#${dd}-b`); await page.click(`#${dd}-l .dd-o[data-v="${v}"]`); }
const opciones = (page, cb) => page.evaluate(id => { const c = Object.values(linky.F).find(x => x.host.id === id); c.inp.value = ''; return c.grupos().filter(g => g.items.length).map(g => [g.label, g.items.map(i => i.id)]); }, cb);
async function pieza(page, { div = 'brand', plat = 'facebook', obj = 'conversiones', camp = 'AON', mot = 'pollo', cod = 'AON', url = 'https://delivery.sanfernando.pe/' } = {}) {
  await elige(page, 'cbPagina', url); await op(page, 'div', div); await op(page, 'plat', plat); await op(page, 'obj', obj); await elige(page, 'cbCampana', camp); await elige(page, 'cbMotivo', mot); if (div === 'brand') await elige(page, 'cbCodigo', cod);
}
const guardado = (page, k = 'utmHistory') => page.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
const CONV = 'https://delivery.sanfernando.pe/?utm_source=facebook&utm_medium=paid-social&utm_campaign=brand_conv_AON_OCTUBRE_2026&utm_content=brand_AON_01_META_pollo';

test('carga limpia: sin errores, sin violaciones de seguridad, fuentes propias', async ({ page }) => {
  await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => __csp.push(`${e.violatedDirective} ${e.blockedURI}`)); });
  const fuera = []; page.on('request', r => { if (!r.url().startsWith('http://localhost') && !process.env.BASE_URL) fuera.push(r.url()); });
  const problemas = await abrir(page); await page.waitForTimeout(300);
  expect([problemas, await page.evaluate(() => __csp), fuera]).toEqual([[], [], []]);
  expect(await page.evaluate(() => document.fonts.check('16px "Bebas Neue"') && document.fonts.check('600 14px Montserrat'))).toBe(true);
});

test('arranca en el mes y año de Lima; setiembre, años que se corren y 30 números', async ({ page }) => {
  await abrir(page, {}, '2027-01-01T03:00:00.000Z'); // en Lima todavía es 31 de diciembre
  expect(await page.evaluate(() => [linky.F.mes.value, linky.F.ano.value, linky.F.ano.items().map(i => i.id), linky.F.mes.items().length, linky.F.mes.items()[8].id, linky.F.numero.items().length, linky.F.numero.value])).toEqual(['DICIEMBRE', '2026', ['2025', '2026', '2027', '2028'], 12, 'SETIEMBRE', 30, '01']);
});

test('una pieza completa: se copia, se guarda y queda la primera', async ({ page }) => {
  await abrir(page); await pieza(page);
  expect(await link(page)).toBe(CONV);
  await page.keyboard.press('Control+Enter');
  await expect(page.locator('#btnGen')).toHaveAccessibleName('Copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CONV);
  await expect(page.locator('#hBody .fl')).toHaveCount(1);
  await expect(page.locator('#hBody .fl .t2')).toContainText('La página responde');
  expect((await guardado(page))[0].urlStatus).toEqual({ status:'ok', code:200, message:'La página responde' });
  expect(await link(page)).toBe(CONV); // el formulario queda como estaba
});

test('lo que falta se ve en el link y se marca al intentar generar', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('#btnGen')).toHaveAccessibleName('Faltan 6 campos');
  await page.click('#btnGen');
  expect(await page.locator('.field.pide').evaluateAll(e => e.map(x => x.dataset.f))).toEqual(['pagina','division','plataforma','objetivo','campana','motivo']);
  await expect(page.locator('#cbPagina-i')).toBeFocused(); await page.keyboard.press('Escape');
  await pieza(page); await page.fill('#cbCodigo-i', ''); await page.keyboard.press('Escape');
  await expect(page.locator('#btnGen')).toHaveAccessibleName('Falta el código de pieza');
  expect(await page.locator('#url .hueco').allTextContents()).toEqual(['código']);
  expect(await guardado(page)).toBeNull();
});

test('campos según la división y la plataforma', async ({ page }) => {
  await abrir(page); const ve = () => page.evaluate(() => ['cTipo','cLugar','cCodigo','cNumero'].filter(i => !document.getElementById(i).hidden));
  expect(await ve()).toEqual([]);
  await op(page, 'div', 'brand'); await op(page, 'plat', 'facebook'); expect(await ve()).toEqual(['cLugar','cCodigo','cNumero']);
  await op(page, 'div', 'ecommerce'); await op(page, 'plat', 'google'); expect(await ve()).toEqual(['cTipo']);
  await expect(page.locator('input[name=tipo][value=paid-search]')).toBeChecked();
  await op(page, 'tipo', 'display'); await op(page, 'plat', 'tiktok'); expect(await ve()).toEqual([]);
  await op(page, 'plat', 'google'); await expect(page.locator('input[name=tipo][value=paid-search]')).toBeChecked();
});

test('account_link solo aparece con Google y se suelta al cambiar', async ({ page }) => {
  await abrir(page); const hay = async () => JSON.stringify(await opciones(page, 'cbCampana')).includes('account_link');
  await op(page, 'plat', 'facebook'); expect(await hay()).toBe(false);
  await op(page, 'plat', 'google'); expect(await hay()).toBe(true);
  await elige(page, 'cbCampana', 'account_link'); await op(page, 'tipo', 'video');
  expect(await page.inputValue('#cbCampana-i')).toBe('account_link');
  await op(page, 'plat', 'tiktok'); expect(await page.inputValue('#cbCampana-i')).toBe('');
});

test('lo que se escribe manda sobre la opción parecida, con Tab, Enter o clic afuera', async ({ page }) => {
  await abrir(page);
  for (const t of ['Tab', 'Enter', null]) { await escribe(page, 'cbMotivo', 'huevo', t); if (!t) await page.click('#tRes'); expect(await page.inputValue('#cbMotivo-i')).toBe('huevo'); await page.keyboard.press('Escape'); }
  await escribe(page, 'cbMotivo', 'huevo', 'ArrowDown'); await page.keyboard.press('Enter'); expect(await page.inputValue('#cbMotivo-i')).toBe('huevos');
  // aunque «huevo» ya se haya usado antes: tampoco lo cambia Tab
  await page.evaluate(h => { linky.state.history = [h]; }, { ...leer('historial')[9], motivo:'huevo' }); await escribe(page, 'cbMotivo', 'huevo'); expect(await page.inputValue('#cbMotivo-i')).toBe('huevo'); await elige(page, 'cbMotivo', 'huevos');
  // y al reabrir se ven todas, no solo la elegida
  await page.keyboard.press('ArrowDown'); expect(await page.locator('#cbMotivo-l .dd-o').count()).toBe(9);
});

test('Enter genera desde un campo sin cambiar lo tecleado; con las flechas, elige', async ({ page }) => {
  await abrir(page); await pieza(page); const filas = page.locator('#hBody .fl'), n = async k => { await expect(filas).toHaveCount(k); return (await guardado(page))[0]; };
  // Lista abierta y «huevos» como parecido: un solo Enter genera con lo tecleado
  await escribe(page, 'cbMotivo', 'huevo', null); await expect(page.locator('#cbMotivo-l')).toBeVisible(); await page.keyboard.press('Enter'); expect((await n(1)).motivo).toBe('huevo'); await expect(page.locator('#cbMotivo-l')).toBeHidden();
  // Con flechas: el primer Enter elige y el segundo genera
  await escribe(page, 'cbMotivo', 'huevo', 'ArrowDown'); await page.keyboard.press('Enter'); expect(await page.inputValue('#cbMotivo-i')).toBe('huevos'); await expect(filas).toHaveCount(1); await page.keyboard.press('Enter'); expect((await n(2)).motivo).toBe('huevos');
  // Después de las flechas, seguir tecleando vuelve a mandar
  await escribe(page, 'cbCampana', 'Cybe', 'ArrowDown'); await page.keyboard.type('x'); await page.keyboard.press('Enter'); expect((await n(3)).tipoCampana).toBe('Cybex');
  // Página: una dirección completa sale tal cual, con Enter y con Tab; «vales» busca en la lista
  const u = 'https://delivery.sanfernando.pe/categorias'; await escribe(page, 'cbPagina', u); expect(await page.inputValue('#cbPagina-i')).toBe(u);
  await op(page, 'obj', 'alcance'); await escribe(page, 'cbPagina', u, 'Enter'); expect((await n(4)).urlDestino).toBe(u);
  await escribe(page, 'cbPagina', 'vales', 'Enter'); expect(await page.inputValue('#cbPagina-i')).toBe('https://delivery.sanfernando.pe/vales'); await expect(filas).toHaveCount(4);
  // Si falta algo, Enter lleva al campo; Ctrl + Enter sigue igual
  await page.fill('#cbCodigo-i', ''); await page.press('#cbCodigo-i', 'Enter'); await expect(page.locator('.field[data-f=codigo]')).toHaveClass(/pide/); await expect(filas).toHaveCount(4);
  await escribe(page, 'cbCodigo', 'HUE', null); await page.keyboard.press('Control+Enter'); expect((await n(5)).codigoPieza).toBe('HUE');
});

test('limpieza en vivo: cambia lo mismo que antes y lo dice', async ({ page }) => {
  await abrir(page);
  await escribe(page, 'cbMotivo', '¡Promoción niño!'); expect(await page.inputValue('#cbMotivo-i')).toBe('Promocion_nino');
  await expect(page.locator('#aviso-motivo')).toContainText('Cambiamos lo que no puede ir en un link');
  await escribe(page, 'cbMotivo', '2×1'); await expect(page.locator('#aviso-motivo')).toContainText('escribe la letra x: 2x1');
  await page.fill('#cbMotivo-i', ''); await elige(page, 'cbMotivo', 'pollo'); await expect(page.locator('#aviso-motivo')).toBeEmpty();
  await escribe(page, 'cbCampana', 'día🍗pollo–x'); await expect(page.locator('#aviso-campana')).toContainText('🍗 –');
  await page.getByRole('button', { name:'Dejar solo letras y números' }).click(); expect(await page.inputValue('#cbCampana-i')).toBe('diapollox');
  await op(page, 'obj', 'otro'); await expect(page.locator('#cbObj-i')).toBeFocused(); await page.keyboard.type('Recordación de Marca');
  expect(await page.inputValue('#cbObj-i')).toBe('Recordacion_de_Marca');
});

test('mayúsculas y guiones bajos: avisa si ya existe escrito de otra forma, y solo cambia si la persona quiere', async ({ page }) => {
  const historial = leer('historial'); // ya usó «Fiestas–Patrias», «pollo_parrillero_video», «Recordacion» y «Dia_Pollo»
  await abrir(page, { utmHistory:historial }); await pieza(page);
  const casos = [['motivo','cbMotivo','Pollo','pollo'], ['motivo','cbMotivo','POLLO_parrillero_video','pollo_parrillero_video'], ['campana','cbCampana','CYBER','Cyber'], ['campana','cbCampana','fiestas–patrias','Fiestas–Patrias'], ['motivo','cbMotivo','pollo__parrillero_video','pollo_parrillero_video'], ['motivo','cbMotivo','_chorizo','chorizo'], ['campana','cbCampana','cyber_','Cyber'], ['codigo','cbCodigo','hue','HUE'], ['codigo','cbCodigo','dia_pollo','Dia_Pollo']];
  for (const [k, cb, mal, bien] of casos) {
    const aviso = page.locator(`#aviso-${k}`); await escribe(page, cb, mal);
    await expect(aviso).toContainText(`Analytics cuenta aparte «${mal}» y «${bien}»`); expect(await link(page)).toContain(mal);
    await aviso.getByRole('button', { name:`Usar ${bien}` }).click(); expect(await page.inputValue(`#${cb}-i`)).toBe(bien); expect(await link(page)).toContain(`_${bien}`); await expect(aviso).not.toContainText('Analytics cuenta aparte');
  }
  await op(page, 'obj', 'otro'); await page.keyboard.type('CONV'); await expect(page.locator('#aviso-objetivoPropio')).toContainText('«CONV» y «conv»');
  await page.fill('#cbObj-i', 'recordacion'); await page.keyboard.press('Escape'); await page.getByRole('button', { name:'Usar Recordacion' }).click(); expect(await page.inputValue('#cbObj-i')).toBe('Recordacion');
  // Sin tocar el botón, sale y se guarda lo escrito; y lo exacto o lo nuevo no se discute
  await escribe(page, 'cbMotivo', 'Pollo'); await page.click('#btnGen'); expect((await guardado(page))[0].utm_content).toMatch(/_Pollo$/);
  await expect(page.locator('#aviso-motivo')).toContainText('Usar pollo');
  for (const t of ['pollo', 'pol', 'pollo_nuevo']) { await escribe(page, 'cbMotivo', t); await expect(page.locator('#aviso-motivo')).not.toContainText('Analytics'); }
});

test('lo usado antes se sugiere en cada campo: 8 a lo más, sin repetir la lista', async ({ page }) => {
  const [base] = leer('historial').filter(h => h.division === 'brand'), h = (i, mas) => ({ ...base, ...mas, createdAt:new Date(Date.UTC(2026, 8, 30 - i)).toISOString() });
  const historial = [h(0, { tipoCampana:'AON', motivo:'pollo', codigoPieza:'HUE' }), ...Array.from({ length:10 }, (_, i) => h(i + 1, { tipoCampana:`Camp_${i}`, motivo:`mot_${i}`, codigoPieza:`COD${i}`, objetivo:`Obj_${i}`, utm_campaign:`brand_Obj_${i}_X` })), h(12, { tipoCampana:'Camp_0' }), { ...h(13), division:'ecommerce', codigoPieza:'ARRASTRADO' }];
  await abrir(page, { utmHistory:historial }); const antes = async cb => (await opciones(page, cb)).find(g => g[0] === 'Usados antes')[1], ocho = p => Array.from({ length:8 }, (_, i) => p + i);
  expect(await antes('cbCampana')).toEqual(ocho('Camp_')); expect(await antes('cbMotivo')).toEqual(ocho('mot_')); expect(await antes('cbCodigo')).toEqual(ocho('COD')); expect(await antes('cbObj')).toEqual(ocho('Obj_'));
  await op(page, 'obj', 'otro'); await page.keyboard.press('ArrowDown'); await page.click('#cbObj-l .dd-o[data-v="Obj_3"]'); expect(await page.evaluate(() => leer().objetivoPropio)).toBe('Obj_3');
});

test('«Guardar en Listas»: lo guarda tal cual, solo si se pide', async ({ page }) => {
  await abrir(page); await pieza(page);
  for (const [cb, k, t, lista, campo] of [['cbCampana','campana','Feria_Nueva','campanias','nombre'], ['cbMotivo','motivo','brochetas','motivos','nombre'], ['cbCodigo','codigo','Feria','codigosBrand','codigo']]) {
    await escribe(page, cb, t); const b = page.getByRole('button', { name:`Guardar «${t}» en Listas` }); await expect(b).toBeVisible();
    const hay = () => page.evaluate(([l, c, t]) => (JSON.parse(localStorage.utmGeneratorConfig || 'null')?.[l] || []).some(x => x[c] === t), [lista, campo, t]);
    expect(await hay()).toBe(false); await b.click(); expect(await hay()).toBe(true); await expect(page.locator(`#aviso-${k}`)).toContainText('Guardado en Listas');
    expect(await page.inputValue(`#${cb}-i`)).toBe(t); expect((await opciones(page, cb)).find(g => g[0] === 'De la lista')[1]).toContain(t); await page.fill(`#${cb}-i`, t); await page.keyboard.press('Escape');
  }
  await page.click('#btnNueva'); await escribe(page, 'cbCampana', 'feria_nueva'); await expect(page.locator('#aviso-campana')).toContainText('Usar Feria_Nueva'); await expect(page.locator('#aviso-campana')).not.toContainText('Guardar');
  await elige(page, 'cbMotivo', 'pollo'); await expect(page.locator('#aviso-motivo')).toBeEmpty();
});

test('página rara: el link sale como siempre, se avisa y se puede arreglar', async ({ page }) => {
  await abrir(page); await pieza(page); const cola = CONV.split('?')[1], aviso = page.locator('#avisoPagina');
  await page.fill('#cbPagina-i', 'https://www.sanfernando.pe/p?x=1&utm_source=correo#cotizar'); await page.keyboard.press('Escape');
  expect(await link(page)).toBe(`https://www.sanfernando.pe/p?x=1&utm_source=correo#cotizar&${cola}`);
  await expect(aviso).toContainText('ya trae UTM (utm_source)'); await expect(aviso).toContainText('después de #cotizar');
  await page.getByRole('button', { name:'Quitar los UTM que ya traía' }).click(); expect(await link(page)).toBe(`https://www.sanfernando.pe/p?x=1#cotizar&${cola}`);
  await page.getByRole('button', { name:'Quitar #cotizar de la página' }).click(); expect(await link(page)).toBe(`https://www.sanfernando.pe/p?x=1&${cola}`);
  await expect(aviso).toBeEmpty();
  await page.fill('#cbPagina-i', 'https://www.sanfernando.pe/a b'); await page.keyboard.press('Escape'); await page.getByRole('button', { name:'%20' }).click(); expect(await link(page)).toBe(`https://www.sanfernando.pe/a%20b?${cola}`);
  for (const [mala, buena] of [['www.sanfernando.pe/x', 'https://www.sanfernando.pe/x'], ['HTTPS://www.sanfernando.pe/', 'https://www.sanfernando.pe/']]) {
    await page.fill('#cbPagina-i', mala); await page.keyboard.press('Escape'); await expect(page.locator('#btnGen')).toHaveAccessibleName('Revisa la página');
    await expect(page.locator('#cbPagina-i')).toHaveAttribute('aria-invalid', 'true'); await page.getByRole('button', { name:`Usar ${buena}` }).click(); expect(await page.inputValue('#cbPagina-i')).toBe(buena);
  }
  await page.fill('#cbPagina-i', 'ftp://sanfernando.pe/x'); await expect(aviso).toContainText('empezar con http:// o https://'); await expect(aviso.locator('button')).toHaveCount(0);
});

test('copiar solo los UTM: para «Parámetros de URL» de Meta', async ({ page }) => {
  await abrir(page); const pega = () => page.evaluate(() => navigator.clipboard.readText()), utm = CONV.split('?')[1];
  await page.click('#btnUtm'); await expect(page.locator('.field.pide')).not.toHaveCount(0); expect(await guardado(page)).toBeNull(); await page.keyboard.press('Escape');
  // Aunque la página traiga UTM y ancla, salen solo los nuestros
  await pieza(page); await page.fill('#cbPagina-i', 'https://www.sanfernando.pe/p?utm_source=correo#cotizar'); await page.keyboard.press('Escape'); const entero = `https://www.sanfernando.pe/p?utm_source=correo#cotizar&${utm}`;
  await page.click('#btnUtm'); await expect(page.locator('#notaGen')).toContainText('Parámetros de URL'); expect(await pega()).toBe(utm); expect((await guardado(page))[0].urlCompleta).toBe(entero);
  await page.click('[data-act=copy]'); await expect(page.locator('[data-act=copy]')).toHaveText('Copiado'); expect(await pega()).toBe(entero);
  await page.click('[data-act=utm]'); await expect(page.locator('[data-act=utm]')).toHaveText('Copiado'); expect(await pega()).toBe(utm);
  for (const u of ['https://www.sanfernando.pe/p?utm_source=correo&utm_content=viejo', 'https://www.sanfernando.pe/p#x?utm_source=correo&utm_campaign=viejo', 'https://www.sanfernando.pe/p?utm_source=a#b&utm_source=c']) expect(await page.evaluate(([u, utm]) => soloUtm(final(u, Object.fromEntries(new URLSearchParams(utm)))), [u, utm]), u).toBe(utm);
  await pill(page, 'ddNumero', '02'); await page.click('#btnGen'); await expect(page.locator('#hBody .fl')).toHaveCount(2); expect(await pega()).toBe(entero.replace('AON_01', 'AON_02'));
});

test('errores de pegado y páginas sin medición: avisa y el link sale igual', async ({ page }) => {
  await abrir(page); await pieza(page); const cola = CONV.split('?')[1], aviso = page.locator('#avisoPagina'), pon = async u => { await page.fill('#cbPagina-i', u); await page.keyboard.press('Escape'); await expect(page.locator('#btnGen')).toHaveAccessibleName('Generar y copiar'); };
  const u = 'https://www.sanfernando.pe/promo';
  await pon(u + u); await expect(aviso).toContainText('dos links seguidos'); expect(await link(page)).toBe(`${u}${u}?${cola}`);
  await page.getByRole('button', { name:'Dejar solo el primero' }).click(); expect(await link(page)).toBe(`${u}?${cola}`); await expect(aviso).toBeEmpty();
  await pon('https://linky-sf.netlify.app/'); await expect(aviso).toContainText('dirección de Linky');
  for (const g of ['https://docs.google.com/forms/d/e/abc/viewform', 'https://forms.gle/abc']) { await pon(g); await expect(aviso).toContainText('Analytics no va a ver estas visitas'); expect(await link(page)).toBe(`${g}?${cola}`); }
  await pon('https://www.sanfernando.pe/docs.google.com'); await expect(aviso).toBeEmpty();
});

/* En un campo libre gana lo escrito. Historial y Listas van llenos de valores parecidos a propósito. */
const PARECIDOS = (() => {
  const [b] = leer('historial').filter(h => h.division === 'brand'), h = (i, mas) => ({ ...b, ...mas, createdAt:new Date(Date.UTC(2026, 8, 20, 0, i)).toISOString() });
  const t = ['cyb', 'NAB', 'ñ', 'huevo', 'pol', 'Pollo', 'cyber', 'hue', 'E', 'trafico', 'conv'].map(x => x.replace('ñ', 'n'));
  const c = leer('config'); c.campanias.push({ id:'camp_x', nombre:'cyb_2026', descripcion:'', isCore:false, division:'both' }); c.motivos.push({ id:'mot_x', nombre:'huevo_frito', categoria:'general', division:'both' });
  return { utmGeneratorConfig:c, utmHistory:[...t, ...t.map(x => x + '_largo')].map((x, i) => h(i, { tipoCampana:x, motivo:x, codigoPieza:x, objetivo:x, utm_campaign:`brand_${x}_x`, urlDestino:['https://delivery.sanfernando.pe/categorias/pollo/entero', 'https://www.sanfernando.pe', 'https://WWW.sanfernando.pe/Recetas'][i % 3] })) };
})();
const LIBRES = { cbCampana:['campana', x => `brand_conv_${x}_`], cbMotivo:['motivo', x => `_META_${x}`], cbCodigo:['codigo', x => `utm_content=brand_${x}_01`], cbObj:['objetivoPropio', x => `utm_campaign=brand_${x}_AON`], cbPagina:['pagina', x => x] };
const TECLEOS = ['cyb', 'NAB', 'ñ', 'huevo', 'pol', 'POLLO', 'Cyber', 'cyber', 'hue', 'E', 'trafico', 'conv', 'nada_parecido'];
const PAGINAS = ['https://delivery.sanfernando.pe', 'https://delivery.sanfernando.pe/', 'https://delivery.sanfernando.pe/categorias', 'https://delivery.sanfernando.pe/categorias/', 'https://delivery.sanfernando.pe/v', 'https://www.sanfernando.pe', 'https://WWW.SanFernando.pe/recetas', 'https://delivery.sanfernando.pe/categorias/pollo'];
for (const [cb, [k, sale]] of Object.entries(LIBRES)) test(`gana lo escrito en ${k}: Tab, Enter, clic afuera, mouse encima y pegar`, async ({ page }) => {
  await abrir(page, PARECIDOS); await pieza(page); if (cb === 'cbObj') { await op(page, 'obj', 'otro'); await page.keyboard.press('Escape'); } const inp = page.locator(`#${cb}-i`);
  for (const t of cb === 'cbPagina' ? PAGINAS : TECLEOS) for (const como of ['Tab', 'Enter', 'clic', 'mouse', 'pegar']) {
    const v = cb === 'cbPagina' ? t : t.replace('ñ', 'n'), que = `${t} + ${como}`;
    await inp.click(); await inp.fill(''); if (como === 'pegar') await page.keyboard.insertText(t); else await page.keyboard.type(t);
    if (como === 'mouse') { const o = page.locator(`#${cb}-l .dd-o`).first(); if (await o.isVisible()) { const r = await o.boundingBox(); await page.mouse.move(r.x + 9, r.y + 9); await page.mouse.move(r.x + 14, r.y + 12); } }
    if (como === 'clic') await page.click('#tRes'); else await page.keyboard.press(como === 'Enter' ? 'Enter' : 'Tab');
    if (await page.locator('#dlgDup').isVisible()) await page.click('#dupNueva');
    expect(await inp.inputValue(), que).toBe(v); expect(await link(page), que).toContain(sale(v));
    if (como === 'Enter') expect((await guardado(page))[0][{ campana:'tipoCampana', codigo:'codigoPieza', objetivoPropio:'objetivo', pagina:'urlDestino' }[k] || k], que).toBe(v);
  }
});

test('lo que queda vacío al limpiarse no mete ninguna sugerencia', async ({ page }) => {
  await abrir(page, PARECIDOS); await pieza(page);
  for (const [cb, falta] of [['cbCampana', 'Falta la campaña'], ['cbMotivo', 'Falta el motivo'], ['cbCodigo', 'Falta el código de pieza']]) {
    const antes = await page.inputValue(`#${cb}-i`);
    for (const t of ['...', '¡!', '%', 'x\b']) for (const tecla of ['Tab', 'Enter']) {
      await page.click(`#${cb}-i`); await page.fill(`#${cb}-i`, ''); for (const x of t) await page.keyboard.press(x === '\b' ? 'Backspace' : x === '¡' ? 'x' : x); if (t === '¡!') { await page.fill(`#${cb}-i`, ''); await page.keyboard.insertText(t); }
      await page.keyboard.press(tecla); expect(await page.inputValue(`#${cb}-i`), `${cb} ${t} ${tecla}`).toBe(''); await expect(page.locator('#btnGen')).toHaveAccessibleName(falta);
    }
    await page.keyboard.press('Escape'); await elige(page, cb, antes);
  }
  expect((await guardado(page)).length).toBe(PARECIDOS.utmHistory.length);
});

test('dos pestañas: ningún link ni valor de Listas se pierde', async ({ context }) => {
  const [a, b] = [await context.newPage(), await context.newPage()]; await abrir(a); await abrir(b); await pieza(a); await pieza(b, { mot:'chorizo' });
  await a.click('#btnGen'); await expect(b.locator('#hBody .fl')).toHaveCount(1); await b.click('#btnGen'); await expect(a.locator('#hBody .fl')).toHaveCount(2);
  await expect.poll(async () => (await guardado(a)).map(h => h.urlStatus.status)).toEqual(['ok', 'ok']);
  // Si una guarda con una copia de antes, la revisión que ya terminó en la otra se repone
  await b.evaluate(() => { const h = JSON.parse(localStorage.utmHistory); h.forEach(x => x.urlStatus = { status:'checking' }); localStorage.utmHistory = JSON.stringify(h); });
  await expect.poll(async () => (await guardado(a)).map(h => h.urlStatus.status)[1]).toBe('ok');
  // Quitar en una lo que la otra ya cambió: sale esa fila y no otra
  await a.locator('[data-act=del]').nth(1).click(); await b.locator('[data-act=del]').first().click(); await b.click('#cfOk'); await expect(b.locator('#hBody .fl')).toHaveCount(1); await a.click('#cfOk'); await expect(b.locator('#hBody .fl')).toHaveCount(0); expect(await guardado(a)).toEqual([]);
  await escribe(a, 'cbMotivo', 'brochetas'); await a.getByRole('button', { name:'Guardar «brochetas» en Listas' }).click();
  await expect.poll(async () => (await opciones(b, 'cbMotivo'))[0][1].includes('brochetas')).toBe(true); await escribe(b, 'cbMotivo', 'anticucho'); await b.getByRole('button', { name:'Guardar «anticucho» en Listas' }).click();
  expect((await guardado(b, 'utmGeneratorConfig')).motivos.slice(-2).map(m => m.nombre)).toEqual(['brochetas', 'anticucho']);
});

test('datos guardados dañados: la página abre y sirve', async ({ browser }) => {
  for (const antes of [{ utmHistory:'[null]' }, { utmHistory:'5' }, { utmHistory:'{}' }, { utmHistory:'[{}]' }, { utmHistory:'{roto' }, { utmHistory:'[{"urlDestino":5,"motivo":7,"tipoCampana":null,"createdAt":0}]' }, { utmGeneratorConfig:'5' }, { utmGeneratorConfig:'"x"' }, { utmGeneratorConfig:'{"urls":5,"motivos":[null,{"nombre":3}]}' }, { theme:'5' }]) {
    const cx = await browser.newContext({ permissions:['clipboard-read', 'clipboard-write'] }), p = await cx.newPage(), problemas = await abrir(p, antes);
    await elige(p, 'cbPagina', 'https://delivery.sanfernando.pe/'); await op(p, 'div', 'ecommerce'); await op(p, 'plat', 'tiktok'); await op(p, 'obj', 'alcance'); await escribe(p, 'cbCampana', 'AON'); await escribe(p, 'cbMotivo', 'pollo'); await p.click('#btnListas'); await p.keyboard.press('Escape'); await p.click('#btnGen');
    await expect(p.locator('#hBody .lnk').first()).toHaveText('https://delivery.sanfernando.pe/?utm_source=tiktok&utm_medium=paid-social&utm_campaign=ecommerce_alc_AON_OCTUBRE_2026&utm_content=ecom_TIKTOK_pollo'); expect(problemas, JSON.stringify(antes)).toEqual([]); await cx.close();
  }
});

test('repetido: avisa, sugiere el número libre y deja guardarlo igual', async ({ page }) => {
  await abrir(page); await pieza(page); await page.click('#btnGen'); await page.click('#btnGen');
  await expect(page.locator('#dlgDup')).toBeVisible(); await expect(page.locator('#dupTxt')).toContainText('el 02 está libre');
  await page.click('#dupCopiar'); await expect(page.locator('#dlgDup')).toBeHidden(); expect((await guardado(page)).length).toBe(1);
  await page.click('#btnGen'); await page.click('#dupNueva'); expect((await guardado(page)).map(h => h.urlCompleta)).toEqual([CONV, CONV]);
  await elige(page, 'cbPagina', 'https://delivery.sanfernando.pe/vales'); await page.click('#btnGen'); await expect(page.locator('#dupTxt')).toContainText('Apunta a otra página: https://delivery.sanfernando.pe/.');
});

test('Nueva pieza deja división, plataforma, mes y año', async ({ page }) => {
  await abrir(page); await pieza(page, { plat:'google' }); await op(page, 'tipo', 'video'); await pill(page, 'ddMes', 'MARZO'); await pill(page, 'ddAno', '2027'); await pill(page, 'ddNumero', '09');
  await page.click('#btnNueva'); await expect(page.locator('#cbPagina-i')).toBeFocused();
  expect(await page.evaluate(() => leer())).toEqual({ url:'', division:'brand', plataforma:'google', tipoGoogle:'paid-search', placement:'', objetivo:'', objetivoPropio:'', campana:'', motivo:'', mes:'MARZO', ano:'2027', codigo:'', numero:'01' });
});

test('Ecommerce no arrastra el código ni el número de la pieza anterior', async ({ page }) => {
  await abrir(page); await pieza(page, { cod:'HUE' }); await pill(page, 'ddNumero', '07'); await op(page, 'div', 'ecommerce'); await page.click('#btnGen');
  const [h] = await guardado(page); expect([h.codigoPieza, h.numeroPieza, h.utm_content]).toEqual(['', '', 'ecom_META_pollo']);
});

test('historial, configuración y tema guardados por la versión anterior', async ({ page }) => {
  const historial = leer('historial'), config = leer('config'), antes = { utmHistory:historial, utmGeneratorConfig:config, theme:'ocean' };
  const problemas = await abrir(page, antes); expect(problemas).toEqual([]);
  await expect(page.locator('#hBody .fl')).toHaveCount(10);
  expect(await page.locator('#hGrupo span').allTextContents()).toEqual(['Todas 10', 'Brand 4', 'Ecommerce 6']);
  expect(await page.locator('#hBody .lnk').allTextContents()).toEqual(historial.map(h => h.urlCompleta));
  expect((await page.locator('#hBody .t2').allTextContents()).map(t => t.split(' · ').pop())).toEqual(['No se llegó a revisar la página', 'La página tardó demasiado', 'La página responde', 'La página redirige (300)', 'No se pudo revisar la página', 'La página da error 404', 'La página responde', 'La página responde', 'La página responde', 'La página responde']);
  expect(await opciones(page, 'cbCampana')).toEqual([['De la lista', config.campanias.map(c => c.nombre)], ['Usados antes', ['Fiestas–Patrias']]]);
  expect((await opciones(page, 'cbCodigo'))[0][1]).toEqual(config.codigosBrand.map(c => c.codigo));
  const paginas = await opciones(page, 'cbPagina'); expect(paginas.map(g => g[0])).toEqual(['Delivery', 'Corporativo', 'Custom', 'Usadas antes']);
  // La otra división va aparte, al final
  await op(page, 'div', 'ecommerce'); expect((await opciones(page, 'cbCampana')).slice(0, 2)).toEqual([['De la lista', config.campanias.filter(c => c.division !== 'brand').map(c => c.nombre)], ['Para Brand', ['DiaDelPollo']]]);
  await op(page, 'div', 'brand'); expect((await opciones(page, 'cbMotivo'))[1]).toEqual(['Para Ecommerce', ['pavo']]);
  // Mirar no reescribe nada
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ utmHistory:JSON.stringify(historial), utmGeneratorConfig:JSON.stringify(config), theme:'ocean' });
});

test('«Usar de base» rearma cada link guardado, igual', async ({ page }) => {
  const historial = leer('historial');
  historial.push({ ...historial[9], objetivo:'trafico', utm_campaign:'brand_trafico_AON_SETIEMBRE_2026', ano:'2024' }); // objetivo propio llamado «trafico», y un año que ya no está
  const u = historial[10]; u.utm_campaign = 'brand_trafico_AON_SETIEMBRE_2024'; u.urlCompleta = `${u.urlDestino}?utm_source=facebook&utm_medium=paid-social&utm_campaign=${u.utm_campaign}&utm_content=${u.utm_content}`;
  await abrir(page, { utmHistory:historial });
  for (let i = 0; i < historial.length; i++) { await page.locator('[data-act=base]').nth(i).click(); expect(await link(page), String(i)).toBe(historial[i].urlCompleta); await expect(page.locator('#notaBase')).not.toContainText('Ojo'); }
});

test('historial: filtrar, buscar, copiar, quitar y vaciar', async ({ page }) => {
  const historial = leer('historial'); await abrir(page, { utmHistory:historial }); const filas = page.locator('#hBody .fl');
  await op(page, 'hg', 'brand'); await expect(filas).toHaveCount(4); await page.fill('#hBuscar', 'hamburguesa'); await expect(filas).toHaveCount(1);
  await filas.locator('[data-act=copy]').click(); expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(historial[1].urlCompleta);
  await expect(filas.locator('[data-act=del]')).toHaveAccessibleName('Quitar'); await expect(filas.locator('[data-act=del] svg path')).toHaveCount(1); // un basurero, con su nombre
  await filas.locator('[data-act=del]').click(); await page.click('#dlgConf [data-cerrar]'); expect((await guardado(page)).length).toBe(10);
  await filas.locator('[data-act=del]').click(); await page.click('#cfOk'); await expect(page.locator('#dlgConf')).toBeHidden();
  await expect.poll(() => guardado(page)).toEqual(historial.filter((_, i) => i !== 1));
  await page.click('#btnVaciar'); await page.fill('#cfInp', 'borrar'); await page.click('#cfOk'); await expect(page.locator('#hBody')).toContainText('Los links que generes aparecen acá.'); expect(await guardado(page)).toEqual([]);
});

// «p. m.» lleva un espacio normal o uno de no separación según la versión de Chrome; en la original también. Solo eso se iguala.
const hora = o => JSON.parse(JSON.stringify(o).replace(/([ap]\.)[\u00a0\u202f ](?=m\.)/g, '$1 '));
test('CSV y Excel: mismas columnas, valores, hoja y nombres', async ({ page }) => {
  const ant = leer('descargas'); await abrir(page, { utmHistory:leer('historial') });
  const baja = async id => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(id)]); return [d.suggestedFilename(), readFileSync(await d.path())]; };
  // El CSV gana BOM, \r\n y comillas también en los encabezados; las celdas son las mismas.
  const celdas = t => t.replace(/^\ufeff/, '').split(/\r?\n/).map(l => l.startsWith('"') ? l.slice(1, -1).split('","') : l.split(','));
  const [n1, csv] = await baja('#btnCsv'); expect(n1).toBe(ant.csv.archivo); expect([...csv.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]); expect(csv.toString('utf8')).toContain('\r\n');
  expect(celdas(ant.csv.texto).map(f => f.length)).toEqual(Array(11).fill(18)); expect(celdas(csv.toString('utf8'))).toEqual(celdas(ant.csv.texto));
  const [n2, xls] = await baja('#btnXlsx'); expect(hora({ archivo:n2, ...await leerExcel(xls) })).toEqual(hora(ant.excel));
});

test('el Excel lleva la fecha de Lima', async ({ page }) => {
  await abrir(page, { utmHistory:leer('historial') }, '2026-10-16T02:00:00.000Z'); // 9 p. m. del 15 en Lima
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('#btnXlsx')]); expect(d.suggestedFilename()).toBe('utm_history_2026-10-15.xlsx');
});

test('listas: agregar, limpiar, no repetir, quitar y restaurar', async ({ page }) => {
  await abrir(page); await page.click('#btnListas'); const msg = page.locator('#cfgMsg'), tab = k => op(page, 'tab', k);
  const campo = (id, t) => page.locator(`#cfg-${id}`).pressSequentially(t);
  const agrega = async (o) => { for (const [k, v] of Object.entries(o)) await campo(k, v); await page.click('#cfgAdd'); };
  await agrega({ nombre:'Recetas', categoria:'corporativo', url:'www.sanfernando.pe/recetas' }); await expect(msg).toContainText('Prueba con https://www.sanfernando.pe/recetas');
  await page.fill('#cfg-url', 'https://www.sanfernando.pe/recetas'); await expect(page.locator('#cfgPrev')).toHaveText('https://www.sanfernando.pe/recetas'); await page.click('#cfgAdd'); await expect(msg).toContainText('Agregaste Recetas.');
  await agrega({ nombre:'Otra', url:'https://www.sanfernando.pe/recetas' }); await expect(msg).toContainText('ya está en la lista');
  await expect(page.locator('#cfgBody [data-cfg=quitar]')).toHaveCount(6);
  await tab('campanias'); await expect(page.locator('#cfgBody [data-cfg]')).toHaveCount(0); await expect(page.locator('#cfgBody')).toContainText('Los de fábrica no se pueden quitar.');
  await campo('nombre', 'Día del Pollo'); await expect(page.locator('#cfgPrev')).toHaveText('brand_conv_Dia_del_Pollo_OCTUBRE_2026'); await op(page, 'cfg-division', 'brand'); await page.click('#cfgAdd');
  await agrega({ nombre:'cyber' }); await expect(msg).toContainText('Ya hay una campaña con ese nombre');
  await tab('motivos'); await campo('nombre', 'promo 2x1'); await expect(page.locator('#cfgPrev')).toHaveText('brand_AON_01_META_promo_2x1'); await page.click('#cfgAdd');
  await expect(page.locator('[data-id=mot_3]')).toHaveAccessibleName('Quitar hamburguesa'); await page.click('[data-id=mot_3]'); await page.click('#cfOk'); await expect(page.locator('[data-id=mot_3]')).toHaveCount(0); await agrega({ nombre:'POLLO' }); await expect(msg).toContainText('Ya hay un motivo');
  await tab('codigosBrand'); await campo('nombre', 'verano'); await expect(page.locator('#cfgPrev')).toHaveText('brand_VERANO_01_META_pollo'); await page.click('#cfgAdd'); await expect(page.locator('#cfgBody [data-cfg]')).toHaveCount(1);
  await agrega({ nombre:'aon' }); await expect(msg).toContainText('Ya hay un código');
  const c = await guardado(page, 'utmGeneratorConfig'), t = expect.stringMatching(/^(url|camp|mot|cod)_\d{13}$/);
  expect(c.urls.at(-1)).toEqual({ id:t, label:'Recetas', url:'https://www.sanfernando.pe/recetas', isDefault:false, category:'corporativo' });
  expect(c.campanias.at(-1)).toEqual({ id:t, nombre:'Dia_del_Pollo', descripcion:'', isCore:false, division:'brand' });
  expect(c.motivos.at(-1)).toEqual({ id:t, nombre:'promo_2x1', categoria:'general', division:'both' }); expect(c.motivos.some(m => m.id === 'mot_3')).toBe(false);
  expect(c.codigosBrand.at(-1)).toEqual({ id:t, codigo:'VERANO', descripcion:'', isCore:false });
  await page.click('#cfgReset'); await page.click('#cfOk'); await expect(msg).toContainText('volvieron a los valores de fábrica');
  const config = await guardado(page, 'utmGeneratorConfig'); expect(config).toEqual(await page.evaluate(() => getDefaultConfig()));
});

test('valores de fábrica: los mismos de la versión anterior', async ({ page }) => {
  await abrir(page); const c = await page.evaluate(() => getDefaultConfig()), ant = leer('config'), propio = x => /_\d{13}$/.test(x.id);
  expect(c.campanias).toEqual(ant.campanias.filter(x => !propio(x))); expect(c.codigosBrand).toEqual(ant.codigosBrand.filter(x => !propio(x)));
  expect(c.urls.slice(0, 4)).toEqual(ant.urls.filter(x => !propio(x))); expect(c.urls[4]).toEqual({ id:'url_5', label:'Delivery — Vales', url:'https://delivery.sanfernando.pe/vales', isDefault:false, category:'delivery' });
  expect(c.motivos.filter(m => m.id !== 'mot_3')).toEqual(ant.motivos.filter(x => !propio(x))); expect(c.motivos[2]).toEqual({ id:'mot_3', nombre:'hamburguesa', categoria:'producto', division:'both' });
});

test('tema: los cinco de antes pasan a oscuro o claro, y se guarda como texto', async ({ browser }) => {
  for (const [antes, claro] of [['light', true], ['dark', false], ['ocean', false], ['forest', false], ['pink', false]]) {
    const cx = await browser.newContext(), p = await cx.newPage(); await abrir(p, { theme:antes }); expect(await p.evaluate(() => document.documentElement.dataset.theme === 'light'), antes).toBe(claro);
    await p.click('#btnTema'); expect(await p.evaluate(() => localStorage.theme)).toBe(claro ? 'dark' : 'light'); await cx.close();
  }
});

test('verificación de la página: error, redirección y sin respuesta', async ({ page }) => {
  await abrir(page); await pieza(page, { div:'ecommerce' });
  for (const [codigo, texto, guarda] of [[404, 'La página da error 404', 'error'], [300, 'La página redirige (300)', 'warning'], [0, 'No se pudo revisar la página', 'ok']]) {
    await page.route('https://estado.sanfernando.pe/**', r => codigo ? r.fulfill({ status:codigo, headers:{ 'access-control-allow-origin':'*' }, body:'' }) : r.abort());
    await page.fill('#cbPagina-i', `https://estado.sanfernando.pe/${codigo}`); await page.keyboard.press('Escape'); await page.click('#btnGen');
    if (await page.locator('#dlgDup').isVisible()) await page.click('#dupNueva');
    await expect(page.locator('#hBody .fl').first()).toContainText(texto); expect((await guardado(page))[0].urlStatus.status).toBe(guarda); await page.unroute('https://estado.sanfernando.pe/**');
  }
});

test('la ayuda conserva sus datos', async ({ page }) => {
  await abrir(page); await page.click('#btnAyuda'); const t = await page.locator('#dlgAyuda').innerText();
  for (const x of ['trf', 'conv', 'rpr', 'alc', 'registros', 'paid-social', 'paid-search', 'cross-network', 'Acquisition → Traffic Acquisition', 'CONTAINS "META" | "FB" | "IG"', 'Explore → Blank', 'Unassigned', '¿Qué es account_link en Google?', 'NAB2B es Navidad B2B', 'brand_AON_01_META_pollo_parrillero_video', 'ecom_GOOGLE_VALES_descuento20', 'ecom_FB_chorizo_parrillero_2x1', 'brand_HUE_03_TIKTOK_huevos_frescos_dance', 'oferta_2x1', 'pechugaentera', 'enlaces internos']) expect(t).toContain(x);
  await page.keyboard.press('Escape'); await expect(page.locator('#dlgAyuda')).toBeHidden(); await expect(page.locator('#btnAyuda')).toBeFocused();
});

test('solo se publica public/, con sus cabeceras', async ({ request }) => {
  for (const r of ['/README.md', '/Identidad%20Visual%20Reset.md', '/package.json', '/netlify.toml', '/test-fonts.html', '/linky-logo.png', '/tests/server.mjs', '/docs/inventario.md', '/css/forms.css', '/src/form.js', '/.git/config', '/no-existe']) expect((await request.get(r)).status(), r).toBe(404);
  for (const r of ['/', '/favicon.svg', '/assets/js/app.js', '/src/main.js', '/vendor/LICENSE-sheetjs.txt']) expect((await request.get(r)).status(), r).toBe(200);
  const h = (await request.get('/')).headers(); expect(h['cache-control']).toMatch(/max-age=0, ?must-revalidate/); expect(h['x-frame-options']).toBe('DENY'); expect(h['content-security-policy']).toContain("script-src 'self';");
});

test('un HTML viejo en caché salta a la página nueva una sola vez', async ({ page, baseURL }) => {
  const visitas = []; await page.route(baseURL + '/', r => r.fulfill({ contentType:'text/html', body:'<script type="module" src="./src/main.js"></script>viejo' }));
  page.on('framenavigated', f => visitas.push(new URL(f.url()).pathname + new URL(f.url()).search));
  await page.goto('/'); await page.waitForURL('**/?v=3'); await expect(page.locator('#form')).toBeVisible(); await page.waitForTimeout(500); expect(visitas).toEqual(['/', '/?v=3']);
});

test('el foco sigue en su fila cuando termina la revisión de la página', async ({ page }) => {
  await abrir(page, { utmHistory: leer('historial') }); let soltar; const espera = new Promise(r => { soltar = r; });
  await page.route('https://**', async r => { await espera; await r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: 'ok' }); });
  const n = await page.locator('#hBody .fl').count(); await pieza(page); await page.locator('#btnGen').click(); await expect(page.locator('#hBody .fl')).toHaveCount(n + 1);
  await page.locator('[data-act=copy]').nth(3).focus(); await expect(page.locator('#hBody .fl').first()).toContainText('Revisando'); soltar();
  await expect(page.locator('#hBody .fl').first()).toContainText('La página responde');
  expect(await page.evaluate(() => { const e = document.activeElement; return [e.dataset.act, e.closest('.fl')?.dataset.i]; })).toEqual(['copy', '3']);
});

test('entrar una vez con ?v=3 renueva la portada guardada en la dirección de siempre', async ({ page }) => {
  const pide = page.waitForRequest(r => new URL(r.url()).pathname === '/' && !r.isNavigationRequest()); await page.goto('/?v=3'); await pide;
});
