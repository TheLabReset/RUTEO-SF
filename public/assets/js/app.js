/* Linky San Fernando · app
   Estado, formulario, reglas entre campos, historial, listas y arranque. */
"use strict";

/* ============================================================ Estado */
const state = { config: loadConfig(), history: leerLista(LS.history), limpiado: {}, guardado: {}, plat:'' };
const abierta = Date.now();
const F = {}; let H, L;
const TEXTOS = { objetivoPropio:'el objetivo', campana:'la campaña', motivo:'el motivo', codigo:'el código' };
const deLista = (xs, id) => xs.find(x => x.id === id)?.label || id || '';
const guardarHistorial = () => store.set(LS.history, state.history);
/* Antes de escribir se relee: otra pestaña pudo haber guardado hace un instante. */
const ponerAlDia = () => { if (storageOk) state.history = leerLista(LS.history); };
/* Si la otra pestaña guardó con una copia de antes, la revisión de la página que ya terminó acá se repone. */
const revisadas = new Map(), clave = h => `${h.createdAt} ${h.urlCompleta}`;
function reponerRevisiones(){ let n = 0; for (const h of state.history) if (h.urlStatus?.status === 'checking' && revisadas.has(clave(h))){ h.urlStatus = revisadas.get(clave(h)); n++; } if (n) guardarHistorial(); }
const donde = e => state.history.findIndex(h => h === e || (h.createdAt === e.createdAt && h.urlCompleta === e.urlCompleta));

/* ============================================================ Formulario */
const mesesItems = () => MESES.map(m => ({ id:m.toUpperCase(), label:m }));
/* Lo escrito en piezas anteriores que no está en la lista: hasta 8, lo más nuevo primero. */
function usados(k, lista){ return { label:'Usados antes', items: [...new Set(conocidos[k]()[1])].filter(v => v && v !== ACCOUNT_LINK && !lista.some(i => i.id === v)).slice(0,8).map(v => ({ id:String(v), label:String(v) })) }; }
/* Lo de la otra división no se esconde: va al final, en su grupo. */
function porDivision(items){
  const d = radio('div'), otra = i => d && i.division && i.division !== 'both' && i.division !== d;
  return [{ label:'De la lista', items: items.filter(i => !otra(i)) }, { label:`Para ${deLista(DIVISIONES, d === 'brand' ? 'ecommerce' : 'brand')}`, items: items.filter(otra) }];
}
function gruposCampana(){
  const xs = state.config.campanias.map(c => ({ id:c.nombre, label:c.nombre, sub:c.descripcion, division:c.division }));
  if (radio('plat') === 'google') xs.push({ id:ACCOUNT_LINK, label:ACCOUNT_LINK, sub:'Elementos compartidos de Google Ads' });
  return [...porDivision(xs), usados('campana', xs)];
}
function gruposMotivo(){ const xs = state.config.motivos.map(m => ({ id:m.nombre, label:m.nombre, sub:m.categoria, division:m.division })); return [...porDivision(xs), usados('motivo', xs)]; }
function gruposCodigo(){ const xs = state.config.codigosBrand.map(c => ({ id:c.codigo, label:c.codigo, sub:c.descripcion })); return [{ label:'De la lista', items:xs }, usados('codigo', xs)]; }
const gruposObjetivo = () => [usados('objetivoPropio', [])];
function gruposPagina(){
  const xs = state.config.urls.map(u => ({ id:u.url, label:u.label, sub:String(u.url).replace(/^https?:\/\//,''), cat:u.category || '' }));
  const cats = [...new Set(xs.map(x => x.cat))], ant = [...new Set(state.history.map(h => String(h.urlDestino || '')))].filter(u => u && !xs.some(x => x.id === u)).slice(0,6);
  return [...cats.map(c => ({ label: c ? c[0].toUpperCase() + c.slice(1) : 'Páginas', items: xs.filter(x => x.cat === c) })), { label:'Usadas antes', items: ant.map(u => ({ id:u, label:u.replace(/^https?:\/\//,'') })) }];
}

/* ============================================================ Qué hay y qué falta */
function leer(){
  const division = radio('div'), plataforma = radio('plat'), objetivo = radio('obj'), brand = division === 'brand';
  return { url:F.pagina.value.trim(), division, plataforma, tipoGoogle: plataforma === 'google' ? radio('tipo') : '', placement: plataforma === 'facebook' ? radio('lugar') : '',
    objetivo: objetivo === 'otro' ? '' : objetivo, objetivoPropio: objetivo === 'otro' ? F.objetivoPropio.value : '', campana:F.campana.value, motivo:F.motivo.value,
    mes:F.mes.value, ano:F.ano.value, codigo: brand ? F.codigo.value : '', numero: brand ? F.numero.value : '' };
}
const NOMBRES = { pagina:'la página', division:'la división', plataforma:'la plataforma', objetivo:'el objetivo', campana:'la campaña', motivo:'el motivo', codigo:'el código de pieza', mes:'el mes', ano:'el año' };
function calcular(){
  const f = leer(), utm = armar(f), ur = revisarUrl(f.url);
  const hay = { pagina:ur.ok, division:f.division, plataforma:f.plataforma, objetivo:f.objetivo || f.objetivoPropio, campana:f.campana, motivo:f.motivo, codigo:f.division !== 'brand' || f.codigo, mes:f.mes, ano:f.ano };
  const falta = Object.keys(hay).filter(k => !hay[k]);
  return { f, utm, ur, falta, link: utm && ur.ok ? final(ur.url, utm) : '' };
}
const textoFalta = r => r.falta.length > 1 ? `Faltan ${r.falta.length} campos` : r.falta[0] === 'pagina' && !r.ur.vacio ? 'Revisa la página' : `Falta ${NOMBRES[r.falta[0]]}`;

/* ============================================================ Condicionales y avisos */
function condicionales(){
  const f = leer(); state.plat = f.plataforma;
  $('#cTipo').hidden = f.plataforma !== 'google'; $('#cLugar').hidden = f.plataforma !== 'facebook';
  $('#cCodigo').hidden = $('#cNumero').hidden = f.division !== 'brand';
  $('#cbObj').hidden = radio('obj') !== 'otro';
  avisosPagina(); for (const k in TEXTOS) avisosTexto(k);
  const { falta } = calcular(); $$('.field.pide').forEach(el => { if (!falta.includes(el.dataset.f)) el.classList.remove('pide'); });
}
const boton = (accion, texto) => `<button type="button" class="link-btn" data-arregla="${accion}">${esc(texto)}</button>`;
function avisosPagina(){
  const r = revisarUrl(F.pagina.value), mal = !r.ok && !r.vacio, inp = F.pagina.inp;
  inp.classList.toggle('bad', mal); inp.setAttribute('aria-invalid', String(mal));
  let html = '';
  if (mal) html = avisoHTML(r.arreglo || r.otroInicio ? 'La página tiene que empezar con http:// o https://, en minúscula.' : 'Esto no es una dirección web completa. Pega el link tal como aparece en el navegador.', 'bloquea') + (r.arreglo ? boton('https', `Usar ${r.arreglo}`) : '');
  else if (r.ok){
    for (const m of pegadoRaro(r.url)) html += avisoHTML(m);
    if (primerLink(r.url) !== r.url) html += boton('doble', 'Dejar solo el primero');
    if (/^https?:\/\/(docs\.google\.com|forms\.gle)([\/?#:]|$)/i.test(r.url)) html += avisoHTML('Los formularios y documentos de Google no tienen la medición de San Fernando: Analytics no va a ver estas visitas.');
    if (r.previos.length) html += avisoHTML(`Esta página ya trae UTM (${r.previos.join(', ')}) y en el link van a salir repetidos.`) + (quitarUtm(r.url) !== r.url ? boton('utm', 'Quitar los UTM que ya traía') : '');
    if (r.ancla) html += avisoHTML(`Los UTM van a quedar después de ${r.ancla.slice(0,40)}, y ahí Analytics no los lee.`) + boton('ancla', `Quitar ${r.ancla.slice(0,40)} de la página`);
    if (r.espacio) html += avisoHTML('La página tiene un espacio adentro y el link se puede cortar al pegarlo.') + boton('espacio', 'Cambiar los espacios por %20');
  }
  ponerAviso('#avisoPagina', html);
}
/* Lo que hay en la lista y lo usado antes, por campo.
   Analytics cuenta aparte «pollo», «Pollo» y «pollo_». Si lo escrito solo difiere en mayúsculas o en
   guiones bajos de más, se ofrece el que ya existe. Lo que coincide con la lista nunca se discute. */
const conocidos = {
  campana: () => [state.config.campanias.map(c => c.nombre).concat(ACCOUNT_LINK), state.history.map(h => h.tipoCampana)],
  motivo: () => [state.config.motivos.map(m => m.nombre), state.history.map(h => h.motivo)],
  codigo: () => [state.config.codigosBrand.map(c => c.codigo), state.history.filter(h => h.division === 'brand').map(h => h.codigoPieza)],
  objetivoPropio: () => [OBJETIVOS.map(o => o.utm), state.history.filter(h => !objetivoDeLista(h)).map(h => h.objetivo)]
};
const parecido = v => String(v || '').toLowerCase().replace(/_+/g,'_').replace(/^_|_$/g,'');
function yaConocido(k, v){
  const [lista, antes] = conocidos[k](), p = parecido(v), otro = x => p && x !== v && parecido(x) === p;
  return !v || lista.includes(v) ? '' : lista.find(otro) || (antes.includes(v) ? '' : antes.find(otro)) || '';
}
const raros = t => [...new Set([...t].filter(c => !/[\w-]/.test(c)))];
function avisosTexto(k){
  const v = k === 'objetivoPropio' && radio('obj') !== 'otro' ? '' : F[k].value; if (!v) state.limpiado[k] = '';
  const r = raros(v); let html = state.limpiado[k] ? avisoHTML(state.limpiado[k]) : '';
  if (r.length) html += avisoHTML(`Hay caracteres que algunos sistemas cambian al leer el link: ${r.filter(c => c.trim() && !/\p{M}|\p{Cf}/u.test(c)).slice(0,6).join(' ') || 'tildes sueltas'}`) + boton(k, 'Dejar solo letras y números');
  const ya = yaConocido(k, v);
  if (ya) html += avisoHTML(`Analytics cuenta aparte «${v}» y «${ya}», que ya existe.`) + boton(`usar-${k}`, `Usar ${ya}`);
  else if (v && v === state.guardado[k]) html += avisoHTML('Guardado en Listas. La próxima vez lo eliges.', 'bien');
  else if (v && k in GUARDA && !conocidos[k]()[0].includes(v)) html += boton(`guardar-${k}`, `Guardar «${v}» en Listas`);
  ponerAviso(`#aviso-${k}`, html);
}
/* Un valor escrito es de un solo uso, salvo que la persona lo guarde. Va tal como se escribió. */
const GUARDA = {
  campana: v => sumar('campanias','camp',{ nombre:v, descripcion:'', isCore:false, division:'both' }),
  motivo: v => sumar('motivos','mot',{ nombre:v, categoria:'general', division:'both' }),
  codigo: v => sumar('codigosBrand','cod',{ codigo:v, descripcion:'', isCore:false })
};
function arreglar(b){
  if (b.startsWith('guardar-')){ const k = b.slice(8), v = F[k].value; GUARDA[k](v); state.guardado[k] = v; store.set(LS.config, state.config); cambio(); F[k].enfocar(); return; }
  const usar = b.startsWith('usar-'), a = usar ? b.slice(5) : b;
  if (a in TEXTOS){ const t = F[a].value; F[a].value = usar ? yaConocido(a, t) : t.normalize('NFD').replace(/[^\w-]/g,''); }
  else { const u = F.pagina.value.trim(); F.pagina.value = { https:() => revisarUrl(u).arreglo, doble:() => primerLink(u), utm:() => quitarUtm(u), ancla:() => quitarAncla(u), espacio:() => u.replace(/\s/g,'%20') }[a](); }
  cambio(); F[a in TEXTOS ? a : 'pagina'].enfocar();
}
/* La limpieza en vivo, y qué se dice cuando cambió algo. */
const limpiar = k => t => { const v = sanitizeLive(t); if (v !== t) state.limpiado[k] = t.includes('×') ? 'Quitamos el signo ×. Si es una promo, escribe la letra x: 2x1.' : 'Cambiamos lo que no puede ir en un link: espacios, tildes, eñes o signos.'; return v; };
function cambio(){ condicionales(); vistaPrevia(); }

/* ============================================================ Link en vivo */
function vistaPrevia(){
  const r = calcular(), f = r.f, p = partes(f), v = (x, n) => x ? esc(x) : hueco(n), une = (xs, ns) => xs.map((x,i) => v(x, ns[i])).join('_');
  const camp = une(p.campaign, ['división','objetivo','campaña','mes','año']);
  const cont = une(p.content, f.division === 'brand' ? ['', 'código', 'número', 'plataforma', 'motivo'] : ['división', 'plataforma', 'motivo']);
  const base = r.ur.ok ? esc(r.ur.url + union(r.ur.url)) : hueco('página') + '?';
  Panel.pintar({ html: `${base}<b>utm_source=${v(f.plataforma,'plataforma')}&amp;utm_medium=${v(p.medium,'medium')}&amp;utm_campaign=${camp}&amp;utm_content=${cont}</b>`,
    mini: r.utm ? `${r.utm.utm_campaign} · ${r.utm.utm_content}` : '', falta: r.falta.length ? textoFalta(r) : '', partes:[
      { id:'s', rotulo:'utm_source, la plataforma', html:v(f.plataforma,'plataforma') }, { id:'m', rotulo:'utm_medium, el tipo de pauta', html:v(p.medium,'medium') },
      { id:'c', rotulo:'utm_campaign, la campaña', html:camp }, { id:'t', rotulo:'utm_content, la pieza', html:cont } ] });
}

/* ============================================================ Generar */
function generar(){
  const r = calcular(); if (!r.link){ Panel.decir(textoFalta(r) + '.', true); return pedir(r.falta); }
  const d = duplicado(r.utm, r.link); if (!d) return guardar(r);
  const libre = numeroLibre(r.f), otra = d.urlCompleta === r.link ? '' : ` Apunta a otra página: ${d.urlDestino}.`;
  avisarDuplicado({ url:d.urlCompleta, texto:`La generaste el ${fecha(d.createdAt)}.${otra}${libre ? ` Si es otra pieza, vuelve y cambia el número: el ${libre} está libre.` : ''}`, nueva:{ texto:'Guardarla igual', hacer(){ guardar(r); } } });
}
function numeroLibre(f){ if (f.division !== 'brand') return ''; const ya = new Set(state.history.filter(h => mismaEtiqueta(h, { ...armar(f), utm_content:h.utm_content }) && h.codigoPieza === f.codigo && h.motivo === f.motivo).map(h => h.numeroPieza)); return NUMEROS.find(n => n > f.numero && !ya.has(n)) || NUMEROS.find(n => !ya.has(n)) || ''; }
async function guardar({ f, utm, ur, link }){
  const e = { division:f.division, plataforma:f.plataforma, medium:utm.utm_medium, objetivo:f.objetivo || f.objetivoPropio, tipoCampana:f.campana, mes:f.mes, ano:f.ano, placement:f.placement,
    codigoPieza:f.codigo, numeroPieza:f.numero, motivo:f.motivo, urlDestino:ur.url, ...utm, urlCompleta:link, createdAt:new Date().toISOString(), urlStatus:{ status:'checking' } };
  ponerAlDia(); state.history.unshift(e); guardarHistorial();
  Panel.hecho(await copiar(Panel.texto(link))); H.pintar(e);
  revisarPagina(ur.url).then(x => { revisadas.set(clave(e), aGuardar(x)); ponerAlDia(); reponerRevisiones(); H.pintar(); });
}
/* El estado se guarda como siempre, { status, code, message }, y también se lee el de antes. */
function aGuardar({ kind, code, label }){
  if (kind === 'ok') return { status:'ok', code, message:label };
  if (code === 'N/A') return { status:'ok', code:'CORS', message:'No verificable (probablemente OK)' };
  return { status: code >= 300 && code < 400 ? 'warning' : 'error', code, message:label };
}
function estadoDe(h){
  const s = h.urlStatus; if (!s) return null;
  if (s.status === 'checking') return { kind:'gris', label: Date.parse(h.createdAt) >= abierta ? 'Revisando la página…' : 'No se llegó a revisar la página' };
  if (s.status === 'ok') return s.code === 'CORS' && /^No verificable/.test(s.message) ? { kind:'gris', label:'No se pudo revisar la página' } : { kind:'ok', label:'La página responde' };
  if (s.status === 'warning') return { kind:'gris', label:`La página redirige (${s.code})` };
  return s.code === 'TIMEOUT' ? { kind:'gris', label:'La página tardó demasiado' } : { kind:'err', label:`La página da error ${s.code || ''}`.trim() };
}
function vaciarPieza(){
  F.pagina.value = ''; clearRadio('obj'); F.objetivoPropio.value = ''; F.campana.value = ''; F.motivo.value = ''; F.codigo.value = ''; F.numero.value = '01'; setRadio('tipo','paid-search'); setRadio('lugar','META');
  state.limpiado = {}; state.guardado = {}; Panel.limpio(); ponerAviso('#notaBase',''); $$('.field.pide').forEach(el => el.classList.remove('pide'));
}
function nuevaPieza(){ vaciarPieza(); cambio(); F.pagina.enfocar(); }

/* ============================================================ Historial */
/* El objetivo propio «trafico» se guarda igual que Tráfico; el link dice cuál fue. */
const objetivoDeLista = h => OBJETIVOS.find(o => o.id === h.objetivo && String(h.utm_campaign).startsWith(`${h.division}_${o.utm}_`));
function usarDeBase(h){
  vaciarPieza();
  const obj = objetivoDeLista(h);
  setRadio('div', h.division); setRadio('plat', h.plataforma); setRadio('obj', obj ? obj.id : 'otro'); if (!obj) F.objetivoPropio.value = h.objetivo;
  if (h.plataforma === 'google' && TIPOS_GOOGLE.some(t => t.id === h.medium)) setRadio('tipo', h.medium);
  if (h.plataforma === 'facebook' && h.placement) setRadio('lugar', h.placement);
  F.pagina.value = h.urlDestino; F.campana.value = h.tipoCampana; F.motivo.value = h.motivo;
  if (h.division === 'brand'){ F.codigo.value = h.codigoPieza; F.numero.value = h.numeroPieza; }
  F.mes.value = h.mes; F.ano.setGroups([{ items:aniosItems(h.ano) }], String(h.ano));
  cambio();
  const otro = calcular().link !== h.urlCompleta ? ' Ojo: el link ya no sale igual al de esa vez. Revísalo.' : '';
  ponerAviso('#notaBase', avisoHTML(`Cargaste la pieza del ${fecha(h.createdAt)}. Cambia lo que necesites.${otro}`));
  window.scrollTo({ top:0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); F.pagina.inp.focus({ preventScroll:true }); F.pagina.close();
}
/* Las columnas de siempre: el CSV con los nombres internos y el Excel con los de la agencia. */
const COLS = [ ['division','División',12],['plataforma','Plataforma',14],['medium','Medium',14],['objetivo','Objetivo',14],['tipoCampana','Tipo Campaña',16],['mes','Mes',12],['ano','Año',8],['placement','Placement',12],['codigoPieza','Código Pieza',14],['numeroPieza','Número Pieza',14],['motivo','Motivo',20],['urlDestino','URL Destino',35],['utm_source','UTM Source',12],['utm_medium','UTM Medium',14],['utm_campaign','UTM Campaign',40],['utm_content','UTM Content',45],['urlCompleta','URL Completa',60],['createdAt','Fecha Creación',20] ];
const valorExcel = k => h => k === 'createdAt' && h[k] ? new Date(h[k]).toLocaleString('es-PE') : h[k] || '';

/* ============================================================ Listas */
const DIV_OPC = { id:'division', label:'División', opciones:[{ id:'both', label:'Ambas' }, ...DIVISIONES.map(d => ({ id:d.id, label:`Solo ${d.label}` }))] };
const etqDiv = d => d === 'both' || !d ? 'ambas' : `solo ${deLista(DIVISIONES, d)}`;
const existe = (k, c, v) => state.config[k].some(x => String(x[c]).toLowerCase() === v.toLowerCase());
const sumar = (k, pre, item) => { state.config[k].push({ id:`${pre}_${Date.now()}`, ...item }); };
const periodo = () => `${F.mes.value || 'OCTUBRE'}_${F.ano.value || limaNow().anio}`;
const quitar = () => 'quitar', siPropio = it => it.isCore ? null : 'quitar';
const FIJOS = 'Los de fábrica no se pueden quitar.';
const TABS = [
  { key:'urls', label:'Páginas', items:()=>state.config.urls, nombre:it=>it.label, valor:it=>it.url, detalle:it=>it.category, accion:quitar,
    campos:[{ id:'nombre', label:'Agregar página', ph:'Su nombre en la lista' }, { id:'categoria', label:'Categoría', ph:'delivery, corporativo' }, { id:'url', label:'Dirección', ph:'https://www.sanfernando.pe/…', mono:true, full:true }],
    previa:v=>v.nombre.trim() && v.url.trim(),
    agregar(v){ const label = v.nombre.trim(), r = revisarUrl(v.url);
      if (!r.ok) return { error: r.arreglo ? `La dirección tiene que empezar con http:// o https://, en minúscula. Prueba con ${r.arreglo}` : 'La dirección tiene que empezar con http:// o https:// y estar completa.' };
      if (state.config.urls.some(u => u.url === r.url)) return { error:'Esa dirección ya está en la lista.' };
      sumar('urls','url',{ label, url:r.url, isDefault:false, category:v.categoria.trim() || 'custom' }); return { bien:`Agregaste ${label}.` }; } },
  { key:'campanias', label:'Campañas', nota:FIJOS, items:()=>state.config.campanias, nombre:it=>it.nombre, valor:it=>it.nombre, detalle:it=>it.descripcion || 'Sin descripción', etiquetas:it=>[it.isCore && 'de fábrica', etqDiv(it.division)].filter(Boolean), accion:siPropio,
    campos:[{ id:'nombre', label:'Agregar campaña', ph:'BlackFriday' }, { id:'descripcion', label:'Descripción', ph:'Para reconocerla en la lista' }, DIV_OPC],
    previa:v=>v.nombre && `brand_conv_${sanitizeLive(v.nombre)}_${periodo()}`,
    agregar(v){ const nombre = sanitizeLive(v.nombre); if (!nombre) return { error:'Ese nombre queda vacío al limpiarlo: no tiene letras ni números.' }; if (existe('campanias','nombre',nombre)) return { error:'Ya hay una campaña con ese nombre.' };
      sumar('campanias','camp',{ nombre, descripcion:v.descripcion.trim(), isCore:false, division:v.division }); return { bien:`Agregaste ${nombre}.` }; } },
  { key:'motivos', label:'Motivos', items:()=>state.config.motivos, nombre:it=>it.nombre, valor:it=>it.nombre, detalle:it=>it.categoria || 'Sin categoría', etiquetas:it=>[etqDiv(it.division)], accion:quitar,
    campos:[{ id:'nombre', label:'Agregar motivo', ph:'promo_2x1' }, { id:'categoria', label:'Categoría', ph:'promocion, producto' }, DIV_OPC],
    previa:v=>v.nombre && `brand_AON_01_META_${sanitizeLive(v.nombre)}`,
    agregar(v){ const nombre = sanitizeLive(v.nombre); if (!nombre) return { error:'Ese nombre queda vacío al limpiarlo: no tiene letras ni números.' }; if (existe('motivos','nombre',nombre)) return { error:'Ya hay un motivo con ese nombre.' };
      sumar('motivos','mot',{ nombre, categoria:v.categoria.trim() || 'general', division:v.division }); return { bien:`Agregaste ${nombre}.` }; } },
  { key:'codigosBrand', label:'Códigos', nota:`Los códigos de pieza son de Brand y van en mayúsculas. ${FIJOS}`, items:()=>state.config.codigosBrand, nombre:it=>it.codigo, valor:it=>it.codigo, detalle:it=>it.descripcion || 'Sin descripción', etiquetas:it=>[it.isCore && 'de fábrica'].filter(Boolean), accion:siPropio,
    campos:[{ id:'nombre', label:'Agregar código', ph:'VERANO' }, { id:'descripcion', label:'Descripción', ph:'Para reconocerlo en la lista' }],
    previa:v=>v.nombre && `brand_${sanitizeLive(v.nombre).toUpperCase()}_01_META_pollo`,
    agregar(v){ const codigo = sanitizeLive(v.nombre).toUpperCase(); if (!codigo) return { error:'Ese código queda vacío al limpiarlo: no tiene letras ni números.' }; if (state.config.codigosBrand.some(c => c.codigo === codigo)) return { error:'Ya hay un código con ese nombre.' };
      sumar('codigosBrand','cod',{ codigo, descripcion:v.descripcion.trim(), isCore:false }); return { bien:`Agregaste ${codigo}.` }; } } ];

/* ============================================================ Arranque */
function init(){
  $('#segDiv').innerHTML = opsHTML('div', DIVISIONES); $('#segPlat').innerHTML = opsHTML('plat', PLATAFORMAS);
  $('#segTipo').innerHTML = opsHTML('tipo', TIPOS_GOOGLE, 'paid-search'); $('#segLugar').innerHTML = opsHTML('lugar', PLACEMENTS, 'META');
  $('#segObj').innerHTML = opsHTML('obj', [...OBJETIVOS, { id:'otro', label:'Otro' }]);
  const libre = (k, host, labelledby, placeholder, grupos, extra) => new Combo($(host), { labelledby, placeholder, modo:'libre', mono:true, grupos, onChange(v, como){ if (como === 'elige') state.limpiado[k] = ''; cambio(); }, ...extra });
  F.pagina  = libre('pagina','#cbPagina','lPagina','Elige o pega la tuya', gruposPagina, { autocompleta:t => !/[.\/]/.test(t) }); // «vales» completa; una dirección no se toca
  F.campana = libre('campana','#cbCampana','lCampana','Elige o escribe', gruposCampana, { limpiar:limpiar('campana') });
  F.motivo  = libre('motivo','#cbMotivo','lMotivo','Elige o escribe', gruposMotivo, { limpiar:limpiar('motivo') });
  F.codigo  = libre('codigo','#cbCodigo','lCodigo','Elige o escribe', gruposCodigo, { limpiar:limpiar('codigo') });
  F.objetivoPropio = libre('objetivoPropio','#cbObj','lObj','Escribe el objetivo', gruposObjetivo, { limpiar:limpiar('objetivoPropio') });
  F.numero = new Pill($('#ddNumero'), { labelledby:'lNumero', placeholder:'01', onChange:cambio });
  F.mes = new Pill($('#ddMes'), { labelledby:'lMes', placeholder:'Elige el mes', onChange:cambio });
  F.ano = new Pill($('#ddAno'), { labelledby:'lAno', placeholder:'Elige el año', onChange:cambio });
  const hoy = limaNow();
  F.numero.setGroups([{ items: NUMEROS.map(n => ({ id:n, label:n })) }], '01');
  F.mes.setGroups([{ items: mesesItems() }], MESES[hoy.mes - 1].toUpperCase()); F.ano.setGroups([{ items: aniosItems() }], String(hoy.anio));

  const form = $('#form');
  form.addEventListener('change', e => { if (e.target.type !== 'radio') return;
    if (e.target.name === 'plat'){ setRadio('tipo','paid-search'); if (state.plat === 'google' && F.campana.value === ACCOUNT_LINK) F.campana.value = ''; }
    if (e.target.name === 'obj' && e.target.value === 'otro'){ cambio(); F.objetivoPropio.enfocar(); return; }
    cambio(); });
  form.addEventListener('click', e => { const b = e.target.closest('[data-arregla]'); if (b) arreglar(b.dataset.arregla); });
  form.addEventListener('submit', e => e.preventDefault());
  /* Enter en un campo genera, como siempre, salvo que la lista lo haya usado para elegir una opción. */
  form.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.isComposing || e.target.tagName !== 'INPUT') return; e.preventDefault(); FLOT.forEach(p => p.open && p.close(false)); $('#btnGen').click(); });
  $('#btnNueva').addEventListener('click', nuevaPieza);

  Panel.init(generar);
  H = new Historial({ datos:()=>state.history, texto:h=>`${deLista(PLATAFORMAS,h.plataforma)} ${deLista(OBJETIVOS,h.objetivo)} ${h.urlCompleta}`,
    grupo:{ items:DIVISIONES, de:h=>h.division },
    fila:h=>({ titulo:h.utm_campaign, detalle:`${deLista(DIVISIONES,h.division)}, ${deLista(PLATAFORMAS,h.plataforma)}, ${h.motivo}`, fecha:fecha(h.createdAt), url:h.urlCompleta, estado:estadoDe(h) }),
    onBase:usarDeBase, onQuitar(h){ ponerAlDia(); const i = donde(h); if (i >= 0) state.history.splice(i, 1); guardarHistorial(); } });
  montarDescargas({ cols:COLS.map(([k]) => [k, h => h[k] || '']), colsExcel:COLS.map(([k, n]) => [n, valorExcel(k)]), datos:()=>state.history, archivo:()=>'utm_history', archivoExcel:()=>`utm_history_${hoyLima()}`, hoja:'Historial UTMs', ancho:(n, i)=>COLS[i][2],
    onVaciar(){ state.history = []; guardarHistorial(); H.pintar(); } });
  L = new Listas({ tabs:TABS, textoRestaurar:'Se borra lo que agregaste y vuelve lo que quitaste. El historial no se toca.', onCambio(){ store.set(LS.config, state.config); cambio(); }, onRestaurar(){ state.config = getDefaultConfig(); },
    onAccion(k, a, it){ state.config[k] = state.config[k].filter(x => x !== it && x.id !== it.id); } });
  /* El nombre de campañas, motivos y códigos va en el link: se limpia al escribirlo, igual que en el formulario. */
  $('#cfgBody').addEventListener('input', e => { if (e.target.id !== 'cfg-nombre' || L.tab.key === 'urls') return; const v = sanitizeLive(e.target.value); if (v !== e.target.value) e.target.value = v; }, true);
  alCambiarEnOtraPestana(LS.history, h => { state.history = h; reponerRevisiones(); cambio(); H.pintar(); });
  window.addEventListener('storage', e => { if (e.key === LS.config || e.key === null){ state.config = loadConfig(); cambio(); } });
  $('#btnListas').addEventListener('click', () => L.abrir());
  /* El tema se guarda como texto suelto, igual que antes. */
  montarPagina({ guardarTema:t => { try{ localStorage.setItem(LS.theme, t); }catch{ /* sin permiso para guardar: vale solo en esta visita */ } } });
  cambio(); H.pintar();
  /* Hasta diciembre de 2026 la portada se sirvió con caché de un año. Quien llega con ?v=3
     (ver src/main.js) renueva esa copia, y desde ahí la dirección de siempre abre esta página. */
  if (location.search.includes('v=3')) fetch('/', { cache:'reload' }).catch(() => {});
  window.linky = { F, state };
}
document.addEventListener('DOMContentLoaded', init);
