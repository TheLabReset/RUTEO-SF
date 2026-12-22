// Maneja el formulario como una persona: elige, teclea y aprieta «Generar».
// Es para la herramienta ORIGINAL: sólo lo usa generar.mjs. La interfaz nueva la
// maneja tests/referencia.spec.js.
import { RELOJ } from './casos.mjs';

export const SALIDA = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'urlCompleta'];

// Nada sale a la red salvo la herramienta: argumento para lanzar Chromium. (Es
// tres veces más rápido que page.route, que además apaga el caché del navegador.)
export const sinRed = base => `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE ${new URL(base).hostname}`;

export async function preparar(contexto, reloj = RELOJ) {
  const page = await contexto.newPage();
  await page.clock.setFixedTime(new Date(reloj));
  return page;
}

// Página recién abierta, con lo que hubiera guardado en el navegador.
export async function abrir(page, base, guardado = {}) {
  if (!page.url().startsWith(base)) await page.goto(base);
  await page.evaluate(g => { localStorage.clear(); for (const k in g) localStorage.setItem(k, g[k]); }, guardado);
  await page.reload();
  await page.waitForFunction(() => document.querySelectorAll('#ano option').length === 4);
}

// Devuelve { limpio, avisos, bloqueo } y, si hubo link, { salida, guardado }.
export function generar(page, caso) {
  return page.evaluate(({ caso, SALIDA }) => {
    const $ = id => document.getElementById(id);
    const evento = (el, t) => el.dispatchEvent(new Event(t, { bubbles: true }));
    const poner = (id, v) => {
      const el = $(id);
      if (el.closest('.hidden')) throw new Error(`#${id} está oculto: una persona no podría llenarlo`);
      el.focus();
      if (el.tagName === 'SELECT') {
        el.value = v;
        if (el.value !== v) throw new Error(`#${id} no ofrece «${v}»`);
        if (getComputedStyle(el.selectedOptions[0]).display === 'none') throw new Error(`#${id}: «${v}» está escondida`);
        evento(el, 'input'); evento(el, 'change');
      } else if (caso.tecleo) {
        for (const letra of v) { el.value += letra; evento(el, 'input'); }
        evento(el, 'change');
      } else { el.value = v; evento(el, 'input'); evento(el, 'change'); }
    };
    for (const [id, v] of caso.antes || []) poner(id, v);
    for (const id in caso.entrada) poner(id, caso.entrada[id]);
    // Lo que quedó en cada campo de texto después de la limpieza en vivo.
    const limpio = {};
    for (const id of ['urlCustom', 'objetivoCustom', 'campanaCustom', 'motivoCustom', 'codigoCustom']) if (id in caso.entrada) limpio[id] = $(id).value;

    const leer = () => JSON.parse(localStorage.getItem('utmHistory') || '[]');
    const n = leer().length, avisosAntes = document.querySelectorAll('.toast').length;
    const malo = $('utmForm').querySelector(':invalid');
    $('utmForm').querySelector('button[type=submit]').click();
    const avisos = [...document.querySelectorAll('.toast')].slice(avisosAntes).map(t => t.textContent);
    const h = leer();
    const r = { limpio, avisos };
    if (malo) r.bloqueo = malo.id;
    if (h.length === n) return r;
    const u = h[0];
    if ($('resultText').textContent !== u.urlCompleta) throw new Error('El resultado en pantalla no es el del historial');
    r.salida = Object.fromEntries(SALIDA.map(k => [k, u[k]]));
    r.guardado = Object.fromEntries(Object.keys(u).filter(k => !SALIDA.includes(k) && !['createdAt', 'urlStatus'].includes(k)).map(k => [k, u[k]]));
    return r;
  }, { caso, SALIDA });
}

// Reparte la lista entre varias páginas a la vez.
export async function enParalelo(lista, paginas, fn) {
  let i = 0;
  await Promise.all(paginas.map(async p => { while (i < lista.length) { const k = i++; await fn(p, lista[k], k); } }));
}
