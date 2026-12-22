// Los UTM aprobados no cambian ni una letra. links.json salió de la herramienta
// original (commit 95e8088) con referencia/generar.mjs: si algo falla acá, el cambio está mal.
import { test, expect } from '@playwright/test';
import { calcular, sellado } from '../scripts/nucleo.mjs';
import { abrir, leer } from './abrir.mjs';

const { links, rechazos } = leer('links');
// Aprobado el 22/12/2026: account_link se suelta al pasar de Google a otra plataforma. Antes
// quedaba elegido y escondido. La regla sigue dando el mismo link; la pantalla ya no llega ahí.
const suelta = c => (c.antes || []).some(([k, v]) => k === 'tipoCampana' && v === 'account_link');
// Google con el tipo devuelto a «Seleccionar...» salía paid-social: ahora siempre hay un tipo elegido.
const sinTipo = c => c.entrada.mediumGoogle === '';

test('base común intacta', () => { expect(calcular()).toBe(sellado()); });

test('la referencia tiene sus 1019 links y 23 rechazos', () => {
  expect([links.length, rechazos.length]).toEqual([1019, 23]);
  expect([links.filter(suelta).length, links.filter(sinTipo).length]).toEqual([10, 2]);
});

test('regla: los 1019 links salen iguales', async ({ page }) => {
  await abrir(page);
  const mal = await page.evaluate(casos => casos.filter(c => {
    // Lo que quedó en cada campo, con las reglas de la pantalla original
    const e = { mes:'OCTUBRE', ano:'2026', numeroPieza:'01' };
    for (const [k, v] of [...(c.antes || []), ...Object.entries(c.entrada)]) { if (k === 'plataforma') delete e.mediumGoogle; e[k] = v; }
    const teclea = t => c.tecleo ? [...t].reduce((v, x) => sanitizeLive(v + x), '') : sanitizeLive(t);
    const propio = (s, x) => e[s] === 'custom' ? teclea(e[x]) : e[s];
    for (const k in c.limpio) if (k !== 'urlCustom' && teclea(c.entrada[k]) !== c.limpio[k]) return true;
    const utm = armar({ division:e.division, plataforma:e.plataforma, tipoGoogle:e.mediumGoogle, placement:e.placement, objetivo:e.objetivo === 'custom' ? '' : e.objetivo, objetivoPropio:propio('objetivo','objetivoCustom'),
      campana:propio('tipoCampana','campanaCustom'), motivo:propio('motivo','motivoCustom'), mes:e.mes, ano:e.ano, codigo:propio('codigoPieza','codigoCustom'), numero:e.numeroPieza });
    const ur = revisarUrl(e.urlDestino === 'custom' ? e.urlCustom : e.urlDestino);
    if (soloUtm(final(ur.url, utm)) !== consulta(utm)) return true;
    return !ur.ok || JSON.stringify({ ...utm, urlCompleta:final(ur.url, utm) }) !== JSON.stringify(c.salida);
  }).map(c => ({ id:c.id, grupo:c.grupo, entrada:c.entrada, debe:c.salida })), links);
  expect(mal).toEqual([]);
});

// Llena la pantalla con los controles, como una persona, y devuelve el link que se ve.
const llenar = (page, casos) => page.evaluate(casos => {
  const F = linky.F, $ = s => document.querySelector(s), ev = (el, t) => el.dispatchEvent(new Event(t, { bubbles:true })), errores = [], salen = [];
  const ops = (n, v) => { const r = $(`input[name="${n}"][value="${v}"]`); if (r.closest('[hidden]')) throw new Error(`${n} está escondido`); r.click(); };
  const texto = (inp, t, tecleo) => { inp.value = ''; ev(inp, 'input'); if (tecleo) for (const x of t) { inp.value += x; ev(inp, 'input'); } else { inp.value = t; ev(inp, 'input'); } };
  const elige = (c, v) => { if (c.host.closest('[hidden]')) throw new Error(`${c.host.id} está escondido`); if (!v) return texto(c.inp, ''); texto(c.inp, ''); c.show(false); const o = c.opts().find(o => o.dataset.v === v); if (!o) throw new Error(`${c.host.id} no ofrece «${v}»`); o.click(); };
  const COMBO = { urlDestino:'pagina', tipoCampana:'campana', motivo:'motivo', codigoPieza:'codigo' }, PROPIO = { urlCustom:'pagina', objetivoCustom:'objetivoPropio', campanaCustom:'campana', motivoCustom:'motivo', codigoCustom:'codigo' }, RADIO = { division:'div', plataforma:'plat', mediumGoogle:'tipo', placement:'lugar' }, PILL = { mes:'mes', ano:'ano', numeroPieza:'numero' };
  for (const c of casos) {
    $('#btnNueva').click(); for (const n of ['div','plat']) document.querySelectorAll(`input[name=${n}]`).forEach(r => r.checked = false);
    F.mes.pick('OCTUBRE'); F.ano.pick('2026');
    try {
      for (const [k, v] of [...(c.antes || []), ...Object.entries(c.entrada)]) {
        if (k === 'objetivo') { if (v) ops('obj', v === 'custom' ? 'otro' : v); }
         else if (COMBO[k]) v === 'custom' ? texto(F[COMBO[k]].inp, '') : elige(F[COMBO[k]], v);
        else if (PROPIO[k]) { const cb = F[PROPIO[k]]; texto(cb.inp, v, c.tecleo); cb.close(); cb.confirmar(); }
        else if (RADIO[k]) ops(RADIO[k], v); else { if (F[PILL[k]].host.closest('[hidden]')) throw new Error(`${k} está escondido`); F[PILL[k]].pick(v); }
      }
    } catch (e) { errores.push({ id:c.id, error:e.message }); continue; }
    salen.push({ id:c.id, link:$('#url').textContent, boton:[...$('#btnGen').querySelectorAll('.base span')].find(s => s.style.visibility === 'visible').textContent });
  }
  return { errores, salen };
}, casos);

for (const conConfig of [false, true]) test(`pantalla: los mismos links llenando el formulario${conConfig ? ', con una configuración propia' : ''}`, async ({ page }) => {
  const casos = links.filter(c => !!c.config === conConfig && !suelta(c) && !sinTipo(c));
  expect(casos.length).toBe(conConfig ? 51 : 956);
  await abrir(page, conConfig ? { utmGeneratorConfig: leer('config') } : {});
  const { errores, salen } = await llenar(page, casos);
  expect(errores).toEqual([]);
  expect(salen.filter((s, i) => s.link !== casos[i].salida.urlCompleta || s.boton !== 'Generar y copiar').map(s => ({ ...s, debe: casos.find(c => c.id === s.id) }))).toEqual([]);
});

test('lo que antes no se convertía en link tampoco sale ahora', async ({ page }) => {
  // «mes: ''» ya no se puede: el mes siempre tiene uno elegido.
  // «url escondida»: el texto malo se reemplaza al elegir otra página, así que ahí sí sale el link.
  const casos = rechazos.filter(c => c.entrada.mes !== '' && c.grupo !== 'url escondida'); expect(casos.length).toBe(21);
  await abrir(page);
  const { errores, salen } = await llenar(page, casos);
  expect(errores).toEqual([]);
  expect(salen.filter(s => !/^(Falta|Revisa la página)/.test(s.boton))).toEqual([]);
});

test('lo que se guarda al generar es lo aprobado, campo por campo', async ({ page }) => {
  const muestra = links.filter((c, i) => !c.config && !suelta(c) && !sinTipo(c) && i % 25 === 0); expect(muestra.length).toBeGreaterThan(35);
  await abrir(page);
  for (const c of muestra) {
    await llenar(page, [c]);
    const [ult] = await page.evaluate(() => { document.querySelector('#btnGen').click(); const d = document.querySelector('#dlgDup'); if (d.open) document.querySelector('#dupNueva').click(); return JSON.parse(localStorage.utmHistory); });
    // Fuera de Brand no hay código ni número, fuera de Meta no hay lugar, y META ya no queda en blanco.
    const g = { ...c.guardado, ...(c.guardado.division === 'brand' ? {} : { codigoPieza:'', numeroPieza:'' }), placement: c.guardado.plataforma === 'facebook' ? c.guardado.placement || 'META' : '' };
    const { createdAt, urlStatus, ...resto } = ult;
    expect(resto).toEqual({ ...g, ...c.salida });
    expect(createdAt).toBe('2026-10-15T15:00:00.000Z'); expect(urlStatus).toEqual({ status:'checking' });
  }
});
