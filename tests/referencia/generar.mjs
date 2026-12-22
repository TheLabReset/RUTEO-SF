// Congela lo que hace la herramienta ORIGINAL (commit 95e8088). Los UTM ya están
// aprobados: esto se corre contra el original y nunca contra la versión nueva.
//
// Recrear el original:
//   git worktree add /tmp/linky-original 95e8088
//     (o: mkdir /tmp/linky-original && git archive 95e8088 | tar -x -C /tmp/linky-original)
//   python3 -m http.server 4190 -d /tmp/linky-original
// Generar:
//   node tests/referencia/generar.mjs http://localhost:4190
//
// El Excel del original baja SheetJS 0.20.0 de cdn.sheetjs.com. Si no hay salida
// a ese CDN, SHEETJS_MJS=/ruta/xlsx.mjs lo sirve desde un archivo; y sin eso se
// usa public/vendor/xlsx.full.min.js (columnas y valores son los mismos).
// Chromium: el de Playwright, o el de CHROMIUM_PATH.
//
// Escribe en esta carpeta: config.json, historial.json, links.json, descargas.json.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { casosDeLinks, casosRechazados, RELOJ } from './casos.mjs';
import { preparar, sinRed, abrir, generar, enParalelo } from './conducir.mjs';
import { leerExcel, fuenteSheetJS } from './excel.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2];
if (!base) { console.error('Falta la URL de la herramienta original'); process.exit(1); }
const archivo = n => new URL(n, import.meta.url);
const HILOS = Number(process.env.HILOS || 6);

const nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: [sinRed(base)] });
const contexto = () => nav.newContext({ locale: 'es-PE', timezoneId: 'America/Lima', acceptDownloads: true });

// --- Configuración propia, hecha desde Ajustes ---
async function hacerConfig() {
  const page = await preparar(await contexto(), '2026-09-01T14:00:00.000Z');
  page.on('dialog', d => d.accept());
  await abrir(page, base);
  let t = Date.parse('2026-09-01T14:00:00.000Z');
  const agregar = async (pestana, boton, campos, guardar) => {
    await page.clock.setFixedTime(new Date(t += 61_000));
    await page.click(`.config-tab-btn[data-tab=${pestana}]`);
    await page.click(`[onclick="${boton}()"]`);
    for (const [id, v] of Object.entries(campos)) /Division$/.test(id) ? await page.selectOption('#' + id, v) : await page.fill('#' + id, v);
    await page.click(`[onclick="${guardar}()"]`);
  };
  await page.click('.config-btn');
  await agregar('urls', 'showAddUrlForm', { urlLabel: 'Web – Recetas', urlValue: 'https://www.sanfernando.pe/recetas?origen=pauta', urlCategory: 'corporativo' }, 'saveNewUrl');
  await agregar('urls', 'showAddUrlForm', { urlLabel: 'Contacto', urlValue: 'https://www.sanfernando.pe/contacto#formulario' }, 'saveNewUrl');
  await agregar('campanias', 'showAddCampanaForm', { campanaName: 'BlackFriday', campanaDesc: 'Black Friday 2026' }, 'saveNewCampana');
  await agregar('campanias', 'showAddCampanaForm', { campanaName: 'DiaDelPollo', campanaDivision: 'brand' }, 'saveNewCampana');
  await agregar('motivos', 'showAddMotivoForm', { motivoName: 'promo 2x1', motivoCategoria: 'promoción' }, 'saveNewMotivo');
  await agregar('motivos', 'showAddMotivoForm', { motivoName: 'pavo', motivoDivision: 'ecommerce' }, 'saveNewMotivo');
  await agregar('codigos', 'showAddCodigoForm', { codigoName: 'verano', codigoDesc: 'Campaña Verano' }, 'saveNewCodigo');
  await page.click('.config-tab-btn[data-tab=motivos]');
  await page.click(`[onclick="deleteMotivo('mot_3')"]`);
  await page.click('.config-tab-btn[data-tab=urls]');
  await page.click(`[onclick="deleteUrl('url_5')"]`);
  const config = await page.evaluate(() => localStorage.getItem('utmGeneratorConfig'));
  await page.context().close();
  return config;
}

// --- Historial de ejemplo, generado por la herramienta, con cada estado de la URL ---
async function hacerHistorial() {
  const cx = await contexto();
  const page = await preparar(cx, '2026-09-02T14:05:09.000Z');
  const cors = { 'access-control-allow-origin': '*' };
  await page.route(u => /estado\.sanfernando\.pe$/.test(u.hostname), r => {
    const que = new URL(r.request().url()).pathname.slice(1);
    if (/^\d+$/.test(que)) return r.fulfill({ status: Number(que), headers: cors, body: '' });
    if (que === 'cors') return r.abort();
    // 'lento' y 'cerrada': nadie contesta
  });
  await page.route('https://delivery.sanfernando.pe/**', r => r.fulfill({ status: 200, headers: cors, body: '' }));
  await abrir(page, base);
  const propio = u => ({ urlDestino: 'custom', urlCustom: u });
  const filas = [
    ['2026-09-02T14:05:09.000Z', 'ok', { urlDestino: 'https://delivery.sanfernando.pe/categorias/pollo', division: 'brand', plataforma: 'facebook', placement: 'META', objetivo: 'conversiones', tipoCampana: 'AON', motivo: 'custom', motivoCustom: 'pollo parrillero video', mes: 'SETIEMBRE', ano: '2026', codigoPieza: 'AON', numeroPieza: '01' }],
    ['2026-09-02T14:06:41.000Z', 'ok', { division: 'brand', plataforma: 'facebook', placement: 'IG', numeroPieza: '14', motivo: 'VALES' }],
    ['2026-09-03T21:30:00.000Z', 'ok', { division: 'ecommerce', plataforma: 'google', mediumGoogle: 'cross-network', tipoCampana: 'account_link', motivo: 'DescuentoWeb' }],
    ['2026-09-10T05:15:59.000Z', 'ok', { plataforma: 'google', mediumGoogle: 'video', tipoCampana: 'Cyber', objetivo: 'reproducciones', motivo: 'chorizo' }],
    ['2026-09-12T16:00:00.000Z', 'error', { ...propio('https://estado.sanfernando.pe/404'), plataforma: 'tiktok', objetivo: 'custom', objetivoCustom: 'Recordación', motivo: 'huevos' }],
    ['2026-09-15T17:45:12.000Z', 'ok', { ...propio('https://estado.sanfernando.pe/cors'), division: 'brand', plataforma: 'programatica', codigoPieza: 'custom', codigoCustom: 'Día Pollo', numeroPieza: '30', objetivo: 'alcance' }],
    ['2026-09-20T13:00:00.000Z', 'warning', { ...propio('https://estado.sanfernando.pe/300'), division: 'ecommerce', plataforma: 'linkedin', objetivo: 'registros', tipoCampana: 'NAVIDADB2B' }],
    ['2026-09-28T23:59:59.000Z', 'ok', { ...propio('https://delivery.sanfernando.pe/?q="pollo"&reg=1#ofertas'), plataforma: 'twitter', objetivo: 'interacciones', tipoCampana: 'custom', campanaCustom: 'Fiestas–Patrias', mes: 'OCTUBRE', ano: '2027' }],
    ['2026-10-01T04:59:00.000Z', 'error', { ...propio('https://estado.sanfernando.pe/lento'), division: 'brand', plataforma: 'facebook', placement: 'FB', codigoPieza: 'HUE', numeroPieza: '03', motivo: 'hamburguesa' }],
    ['2026-10-14T15:20:30.000Z', 'checking', { ...propio('https://estado.sanfernando.pe/cerrada'), division: 'ecommerce', motivo: 'embutidos' }],
  ];
  for (const [hora, estado, entrada] of filas) {
    await page.clock.setFixedTime(new Date(hora));
    const r = await generar(page, { entrada });
    if (!r.salida) throw new Error('El historial de ejemplo no generó: ' + JSON.stringify(r));
    await page.waitForFunction(e => JSON.parse(localStorage.getItem('utmHistory'))[0].urlStatus.status === e, estado, { timeout: 15_000 });
  }
  const h = await page.evaluate(() => localStorage.getItem('utmHistory'));
  await cx.close();
  return h;
}

// --- Descargas del historial de ejemplo ---
async function hacerDescargas(historial) {
  const cx = await contexto();
  const page = await preparar(cx);
  const mjs = process.env.SHEETJS_MJS;
  const cuerpo = mjs && existsSync(mjs) ? await readFile(mjs, 'utf8') : `${await fuenteSheetJS()}\nexport const utils=XLSX.utils, writeFile=XLSX.writeFile;`;
  await page.route('https://cdn.sheetjs.com/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: cuerpo }));
  await abrir(page, base, { utmHistory: historial });
  const bajar = async sel => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); return { nombre: d.suggestedFilename(), datos: await readFile(await d.path()) }; };
  const csv = await bajar('[onclick="exportCSV()"]');
  const xls = await bajar('[onclick="exportExcel()"]');
  await cx.close();
  return { reloj: RELOJ, zona: 'America/Lima', csv: { archivo: csv.nombre, texto: csv.datos.toString('utf8') }, excel: { archivo: xls.nombre, ...await leerExcel(xls.datos) } };
}

// Un renglón por caso: se lee y se compara mejor en git.
const lineas = o => '{\n' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ` + (Array.isArray(v) ? '[\n' + v.map(x => JSON.stringify(x)).join(',\n') + '\n]' : JSON.stringify(v))).join(',\n') + '\n}\n';

const t0 = Date.now();
const [config, historial] = await Promise.all([hacerConfig(), hacerHistorial()]);
await writeFile(archivo('config.json'), JSON.stringify(JSON.parse(config), null, 2) + '\n');
await writeFile(archivo('historial.json'), JSON.stringify(JSON.parse(historial), null, 2) + '\n');
await writeFile(archivo('descargas.json'), JSON.stringify(await hacerDescargas(historial), null, 2) + '\n');

const paginas = await Promise.all(Array.from({ length: HILOS }, async () => preparar(await contexto())));
const links = casosDeLinks().map((c, i) => ({ id: i + 1, ...c })), rechazos = casosRechazados().map((c, i) => ({ id: i + 1, ...c }));
await enParalelo([...rechazos, ...links], paginas, async (page, c) => {
  await abrir(page, base, c.config ? { utmGeneratorConfig: config } : {});
  try { Object.assign(c, await generar(page, c)); } catch (e) { throw new Error(`${JSON.stringify(c)}: ${e.message}`); }
});
const mal = links.filter(c => !c.salida).concat(rechazos.filter(c => c.salida));
if (mal.length) { console.error('Casos en la lista equivocada:', mal); process.exit(1); }
await writeFile(archivo('links.json'), lineas({ origen: 'commit 95e8088', reloj: RELOJ, links, rechazos }));
console.log(`${links.length} links y ${rechazos.length} rechazos en ${Math.round((Date.now() - t0) / 1000)} s`);
await nav.close();
