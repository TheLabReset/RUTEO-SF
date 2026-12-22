/* Linky San Fernando · reglas de las UTM
   El equipo y el cliente ya las aprobaron. tests/referencia/links.json las congela, también
   en los casos raros: si una prueba de referencia falla, el cambio está mal, no la referencia. */
"use strict";

/* Limpieza de lo que se escribe, en cada tecla. Conserva mayúsculas y guiones bajos. Una
   mayúscula con tilde o una Ñ pasa a minúscula (PROMOCIÓN queda PROMOCIoN): así salió siempre. */
function sanitizeLive(str){
  return String(str ?? '').replace(/\s+/g,'_')
    .replace(/[áàäâ]/gi,'a').replace(/[éèëê]/gi,'e').replace(/[íìïî]/gi,'i').replace(/[óòöô]/gi,'o').replace(/[úùüû]/gi,'u').replace(/ñ/gi,'n')
    .replace(/[¿¡´`!@#$%^&*()+=\[\]{};:'",.<>?\/\\|~×]/g,'');
}
const sanitizeValue = sanitizeLive;

/* Las cuatro partes, o null si falta algo.
   objetivo: uno de la lista, o vacío con objetivoPropio. tipoGoogle: sin tocar es SEM. */
function armar({ division, plataforma, tipoGoogle = 'paid-search', placement, objetivo, objetivoPropio, campana, motivo, mes, ano, codigo, numero }){
  const p = partes({ division, plataforma, tipoGoogle, placement, objetivo, objetivoPropio, campana, motivo, mes, ano, codigo, numero });
  if (!division || !plataforma || !p.objetivo || !campana || !motivo || !mes || !ano || (division === 'brand' && !(codigo && numero))) return null;
  return { utm_source:plataforma, utm_medium:p.medium, utm_campaign:p.campaign.join('_'), utm_content:p.content.join('_') };
}
/* Lo mismo por pedazos, para pintar el link mientras se llena: lo que falta queda vacío. */
function partes({ division, plataforma, tipoGoogle, placement, objetivo, objetivoPropio, campana, motivo, mes, ano, codigo, numero }){
  const obj = objetivo ? OBJETIVOS.find(o => o.id === objetivo)?.utm || '' : objetivoPropio || '';
  const lugar = plataforma === 'facebook' ? placement || 'META' : (plataforma || '').toUpperCase();
  return { objetivo:obj, medium: plataforma ? (plataforma === 'google' ? tipoGoogle : '') || 'paid-social' : '',
    campaign:[division, obj, campana, mes, ano],
    content: division === 'brand' ? ['brand', codigo, numero, lugar, motivo] : [division && 'ecom', lugar, motivo] };
}
/* Los UTM van al final del texto tal como se escribió, sin codificar, aunque haya un #ancla. */
const consulta = utm => Object.entries(utm).map(([k,v]) => `${k}=${v}`).join('&');
const union = url => url.includes('?') ? '&' : '?';
const final = (url, utm) => url + union(url) + consulta(utm);

/* La página: dice si sirve y qué tiene de raro. No la cambia nunca. */
function revisarUrl(texto){
  const u = String(texto || '').trim(); if (!u) return { ok:false, vacio:true, url:'' };
  let bien = true; try{ new URL(u); }catch{ bien = false; }
  const arranca = /^https?:\/\//.test(u);
  if (bien && arranca) return { ok:true, url:u, ancla: u.includes('#') ? u.slice(u.indexOf('#')) : '', previos: [...new Set(u.match(/utm_[a-z]+(?==)/gi) || [])], espacio: /\s/.test(u) };
  return { ok:false, url:u, otroInicio: bien && !arranca, arreglo: arreglarUrl(u) };
}
/* Sin https:// o con HTTPS:// en mayúsculas: se propone la corrección. */
function arreglarUrl(u){ const x = /^https?:\/\//i.test(u) ? u.replace(/^https?/i, s => s.toLowerCase()) : /^[a-z][a-z0-9+.-]*:/i.test(u) && !/^[^:/]+\.[^:/]+:\d/.test(u) ? '' : 'https://' + u; return x && x !== u && parseURL(x).ok ? x : ''; }
/* El link pegado dos veces seguidas: queda el primero. */
const primerLink = u => { const i = u.slice(1).search(/https?:\/\//i); return i < 0 ? u : u.slice(0, i + 1); };
const quitarAncla = u => u.slice(0, u.indexOf('#'));
function quitarUtm(u){ return u.replace(/\?([^#]*)/g, (_, q) => { const quedan = q.split('&').filter(p => !/^utm_/i.test(p)); return quedan.length ? '?' + quedan.join('&') : ''; }); }

/* Repetidos: el mismo link; si no hay, la misma etiqueta en otra página. */
const mismaEtiqueta = (h, utm) => Object.keys(utm).every(k => h[k] === utm[k]);
const duplicado = (utm, link) => state.history.find(h => h.urlCompleta === link) || state.history.find(h => mismaEtiqueta(h, utm));
