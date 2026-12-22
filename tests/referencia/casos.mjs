// Los casos de la referencia: qué elige o teclea la persona. Acá no hay
// resultados esperados; los resultados los escribe generar.mjs mirando la
// herramienta ORIGINAL y quedan en links.json.
//
// Un caso:
//   grupo    para leer el informe
//   antes    pasos previos [campo, valor] (ej.: elegir Display y después cambiar a Meta)
//   entrada  campo -> lo que la persona elige o teclea, en el orden del formulario
//   tecleo   true = letra por letra; si falta, el texto entra pegado de una vez
//   config   true = con tests/referencia/config.json guardada en el navegador
//   falta    campos que se dejan sin elegir

export const RELOJ = '2026-10-15T15:00:00.000Z';
export const DIVISIONES = ['brand', 'ecommerce'];
export const PLATAFORMAS = ['facebook', 'google', 'tiktok', 'linkedin', 'twitter', 'programatica'];
export const OBJETIVOS = ['trafico', 'conversiones', 'interacciones', 'reproducciones', 'alcance', 'registros'];
export const TIPOS_GOOGLE = ['paid-search', 'cross-network', 'display', 'video'];
export const PLACEMENTS = ['META', 'FB', 'IG'];
export const CAMPANAS = ['AON', 'Cyber', 'HUEVOS', 'NAVIDADB2B', 'Elaborados'];
export const MOTIVOS = ['VALES', 'chorizo', 'hamburguesa', 'pollo', 'embutidos', 'huevos', 'DesayunoSangrecita', 'DescuentoWeb'];
export const CODIGOS = ['AON', 'NAB2B', 'HUE', 'Elaborados'];
export const NUMEROS = Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0'));
export const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
export const ANOS = ['2025', '2026', '2027', '2028'];
export const URLS = ['https://delivery.sanfernando.pe/', 'https://delivery.sanfernando.pe/categorias/pollo', 'https://delivery.sanfernando.pe/categorias/embutidos', 'https://delivery.sanfernando.pe/categorias/huevo', 'https://delivery.sanfernando.pe/vales'];

export const TEXTOS = [
  'pollo_parrillero', 'pollo parrillero', 'Promoción Válida', 'PROMOCIÓN MÁS', 'diseño navideño', 'NIÑO Ñandú', 'pingüino PINGÜINO',
  'àèìòù âêîôû äëï', '  espacios  al borde ', 'pollo 🍗 frito', '👨‍👩‍👧 familia', 'pollo – parrillero', 'pollo—parrillero', '“comillas” ‘tipográficas’',
  '"rectas" \'simples\'', '2×1', '50% dcto.', 'a/b\\c|d', '¿Qué? ¡Wow!', 'MiXtO_MayusMinus', 'guion-medio', '__doble__guion__',
  'a\tb', 'a<b>&c=d#e?f', 'São João çã', 'straße œuvre', 'espacio\u00a0duro', 'e\u0301 descompuesta', 'puntos…suspensivos', '€100 25°C', 'con+mas (x)[y]{z}', '~a´b`c^d¨', '日本 鶏', 'custom', 'trafico', 'account_link', '0',
];

export const URLS_PROPIAS = [
  'https://www.sanfernando.pe', 'https://www.sanfernando.pe/', 'https://www.sanfernando.pe/promo', 'http://sanfernando.pe/sin-https',
  'https://www.sanfernando.pe/p?x=1', 'https://www.sanfernando.pe/p?x=1&y=2', 'https://www.sanfernando.pe/p?', 'https://www.sanfernando.pe/p?x=1&',
  'https://www.sanfernando.pe/#ancla', 'https://www.sanfernando.pe/p#ancla', 'https://www.sanfernando.pe/p?x=1#ancla', 'https://www.sanfernando.pe/#/ruta?x=1',
  'https://www.sanfernando.pe/p?utm_source=correo&utm_medium=email', 'https://www.sanfernando.pe/p?utm_source=a#b',
  '  https://www.sanfernando.pe/con-bordes  ', 'https://www.sanfernando.pe/con espacio', 'https://www.sanfernando.pe/promoción-ñandú', 'https://www.sanfernando.pe/%20codificada',
  'https://www.sanfernando.pe/🍗', 'https://www.sanfernando.pe:8443/puerto', 'https://WWW.SanFernando.pe/MAYUS', 'https://delivery.sanfernando.pe/?q="pollo"&reg=1', 'https://www.sanfernando.pe/p??x=1',
  'https://wa.me/51999999999?text=Hola%20San%20Fernando',
];

const BASE = { urlDestino: URLS[0], division: 'brand', plataforma: 'facebook', objetivo: 'conversiones', tipoCampana: 'AON', motivo: 'pollo', mes: 'OCTUBRE', ano: '2026', codigoPieza: 'AON', numeroPieza: '01' };
const ORDEN = ['urlDestino', 'urlCustom', 'division', 'plataforma', 'mediumGoogle', 'objetivo', 'objetivoCustom', 'tipoCampana', 'campanaCustom', 'motivo', 'motivoCustom', 'mes', 'ano', 'placement', 'codigoPieza', 'codigoCustom', 'numeroPieza'];

function caso(grupo, cambios = {}, extra = {}) {
  const e = { ...BASE, ...cambios };
  if (e.division !== 'brand') for (const k of ['codigoPieza', 'codigoCustom', 'numeroPieza']) if (!(k in cambios)) delete e[k];
  for (const k of extra.falta || []) delete e[k];
  if (!e.division) for (const k of ['codigoPieza', 'numeroPieza']) delete e[k];
  const entrada = Object.fromEntries(ORDEN.filter(k => e[k] !== undefined).map(k => [k, e[k]]));
  return { grupo, ...extra, entrada };
}

// Lo que se ve según la plataforma: sólo Meta tiene placement y sólo Google, tipo.
const variantes = p => p === 'facebook' ? [{}, ...PLACEMENTS.map(placement => ({ placement }))]
  : p === 'google' ? [{}, ...TIPOS_GOOGLE.map(mediumGoogle => ({ mediumGoogle }))] : [{}];

export function casosDeLinks() {
  const c = [];
  for (const division of DIVISIONES) for (const plataforma of PLATAFORMAS) for (const v of variantes(plataforma)) {
    for (const objetivo of OBJETIVOS) c.push(caso('cruce', { division, plataforma, objetivo, ...v }));
    c.push(caso('cruce', { division, plataforma, objetivo: 'custom', objetivoCustom: 'Recordación de Marca', ...v }));
  }
  for (const division of DIVISIONES) for (const plataforma of PLATAFORMAS) {
    for (const tipoCampana of CAMPANAS) c.push(caso('campaña', { division, plataforma, tipoCampana }));
    for (const motivo of MOTIVOS) c.push(caso('motivo', { division, plataforma, motivo }));
  }
  for (const division of DIVISIONES) for (const v of variantes('google')) c.push(caso('account_link', { division, plataforma: 'google', tipoCampana: 'account_link', ...v }));
  for (const numeroPieza of NUMEROS) {
    for (const codigoPieza of CODIGOS) c.push(caso('pieza', { codigoPieza, numeroPieza }));
    c.push(caso('pieza', { codigoPieza: 'custom', codigoCustom: 'Día Pollo', numeroPieza }));
  }
  for (const ano of ANOS) for (const mes of MESES) c.push(caso('fecha', { division: 'ecommerce', mes, ano }));
  c.push(caso('por defecto', {}, { falta: ['mes', 'ano', 'numeroPieza'] }));
  c.push(caso('por defecto', { division: 'ecommerce' }, { falta: ['mes', 'ano'] }));

  const campos = [['objetivo', 'objetivoCustom'], ['tipoCampana', 'campanaCustom'], ['motivo', 'motivoCustom'], ['codigoPieza', 'codigoCustom']];
  for (const t of TEXTOS) {
    const todos = Object.fromEntries(campos.flatMap(([s, x]) => [[s, 'custom'], [x, t]]));
    c.push(caso('texto', todos), caso('texto letra por letra', todos, { tecleo: true }));
    for (const [s, x] of campos) c.push(caso('texto', { [s]: 'custom', [x]: t }));
    c.push(caso('texto', { division: 'ecommerce', plataforma: 'google', motivo: 'custom', motivoCustom: t }));
  }

  for (const urlDestino of URLS) for (const division of DIVISIONES) c.push(caso('url', { urlDestino, division }));
  for (const urlCustom of URLS_PROPIAS) for (const division of DIVISIONES) c.push(caso('url propia', { urlDestino: 'custom', urlCustom, division }));

  // Lo que queda elegido en un campo que después se oculta.
  for (const division of DIVISIONES) {
    for (const t of TIPOS_GOOGLE) {
      for (const p of PLATAFORMAS.filter(p => p !== 'google')) c.push(caso('cambio de idea', { division, plataforma: p }, { antes: [['plataforma', 'google'], ['mediumGoogle', t]] }));
      c.push(caso('cambio de idea', { division, plataforma: 'google' }, { antes: [['plataforma', 'google'], ['mediumGoogle', t], ['plataforma', 'tiktok']] }));
    }
    c.push(caso('cambio de idea', { division, plataforma: 'google', mediumGoogle: '' }, { antes: [['plataforma', 'google'], ['mediumGoogle', 'display']] }));
    for (const x of PLACEMENTS) {
      for (const p of PLATAFORMAS.filter(p => p !== 'facebook')) c.push(caso('cambio de idea', { division, plataforma: p }, { antes: [['plataforma', 'facebook'], ['placement', x]] }));
      c.push(caso('cambio de idea', { division, plataforma: 'facebook' }, { antes: [['plataforma', 'facebook'], ['placement', x], ['plataforma', 'tiktok']] }));
    }
    for (const p of PLATAFORMAS.filter(p => p !== 'google')) c.push(caso('cambio de idea', { division, plataforma: p }, { antes: [['plataforma', 'google'], ['tipoCampana', 'account_link']], falta: ['tipoCampana'] }));
  }
  c.push(caso('cambio de idea', { division: 'ecommerce' }, { antes: [['division', 'brand'], ['codigoPieza', 'HUE'], ['numeroPieza', '07']] }));
  c.push(caso('cambio de idea', { division: 'ecommerce' }, { antes: [['division', 'brand'], ['codigoPieza', 'custom'], ['codigoCustom', 'viejo código']] }));
  for (const [s, x] of campos) c.push(caso('cambio de idea', {}, { antes: [['division', 'brand'], [s, 'custom'], [x, 'texto viejo']] }));
  c.push(caso('cambio de idea', {}, { antes: [['urlDestino', 'custom'], ['urlCustom', 'https://viejo.pe/x']] }));

  // Con una configuración propia (config.json).
  const K = { config: true };
  for (const division of DIVISIONES) for (const plataforma of PLATAFORMAS) {
    for (const tipoCampana of ['BlackFriday', 'DiaDelPollo']) c.push(caso('config propia', { division, plataforma, tipoCampana }, K));
    for (const motivo of ['promo_2x1', 'pavo']) c.push(caso('config propia', { division, plataforma, motivo }, K));
  }
  c.push(caso('config propia', { codigoPieza: 'VERANO', numeroPieza: '12' }, K));
  c.push(caso('config propia', { urlDestino: 'https://www.sanfernando.pe/recetas?origen=pauta' }, K));
  c.push(caso('config propia', { urlDestino: 'https://www.sanfernando.pe/contacto#formulario', division: 'ecommerce' }, K));
  return c;
}

// Entradas que la herramienta NO convierte en link, con el aviso que da.
export function casosRechazados() {
  const c = [];
  for (const k of ['urlDestino', 'division', 'plataforma', 'objetivo', 'tipoCampana', 'motivo']) c.push(caso('falta', {}, { falta: [k] }));
  c.push(caso('falta', { mes: '' }));
  c.push(caso('falta', {}, { falta: ['codigoPieza'] }));
  c.push(caso('falta', { codigoPieza: 'custom' }));
  c.push(caso('falta', { objetivo: 'custom' }), caso('falta', { tipoCampana: 'custom' }), caso('falta', { motivo: 'custom' }), caso('falta', { urlDestino: 'custom' }));
  c.push(caso('queda vacío', { motivo: 'custom', motivoCustom: '¿?¡!' }), caso('queda vacío', { codigoPieza: 'custom', codigoCustom: '...' }));
  for (const u of ['www.sanfernando.pe', 'HTTPS://www.sanfernando.pe/', 'ftp://sanfernando.pe/x', 'mailto:hola@sanfernando.pe', 'https://', 'sanfernando', '   ']) c.push(caso('url', { urlDestino: 'custom', urlCustom: u }));
  c.push(caso('url escondida', {}, { antes: [['urlDestino', 'custom'], ['urlCustom', 'www.sanfernando.pe']] }));
  return c;
}
