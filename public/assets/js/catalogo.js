/* Linky San Fernando · catálogo
   Constantes, valores de fábrica y lectura de la configuración guardada.
   Las claves y la forma de lo guardado son las de siempre: hay equipos con meses de datos. */
"use strict";

const LS = { config:'utmGeneratorConfig', history:'utmHistory', theme:'theme' };
const DIVISIONES = [ { id:'brand', label:'Brand' }, { id:'ecommerce', label:'Ecommerce' } ];
const PLATAFORMAS = [ { id:'facebook', label:'Meta' }, { id:'google', label:'Google' }, { id:'tiktok', label:'TikTok' }, { id:'linkedin', label:'LinkedIn' }, { id:'twitter', label:'X (Twitter)' }, { id:'programatica', label:'Programática' } ];
const OBJETIVOS = [ { id:'trafico', label:'Tráfico', utm:'trf' }, { id:'conversiones', label:'Conversiones', utm:'conv' }, { id:'interacciones', label:'Interacciones', utm:'int' }, { id:'reproducciones', label:'Reproducciones', utm:'rpr' }, { id:'alcance', label:'Alcance', utm:'alc' }, { id:'registros', label:'Registros', utm:'registros' } ];
const TIPOS_GOOGLE = [ { id:'paid-search', label:'SEM' }, { id:'cross-network', label:'PMAX' }, { id:'display', label:'Display' }, { id:'video', label:'Video' } ];
const PLACEMENTS = [ { id:'META', label:'Facebook e Instagram' }, { id:'FB', label:'Solo Facebook' }, { id:'IG', label:'Solo Instagram' } ];
const NUMEROS = Array.from({ length:30 }, (_, i) => String(i + 1).padStart(2, '0'));
const ACCOUNT_LINK = 'account_link';

function getDefaultConfig(){
  const url = (n, label, ruta) => ({ id:`url_${n}`, label:`Delivery — ${label}`, url:`https://delivery.sanfernando.pe/${ruta}`, isDefault:n === 1, category:'delivery' });
  const camp = (n, nombre, descripcion) => ({ id:`camp_${n}`, nombre, descripcion, isCore:true, division:'both' });
  const mot = (n, nombre, categoria) => ({ id:`mot_${n}`, nombre, categoria, division:'both' });
  const cod = (n, codigo, descripcion) => ({ id:`cod_${n}`, codigo, descripcion, isCore:true });
  return {
    urls: [ url(1,'Home',''), url(2,'Pollo','categorias/pollo'), url(3,'Embutidos','categorias/embutidos'), url(4,'Huevos','categorias/huevo'), url(5,'Vales','vales') ],
    campanias: [ camp(1,'AON','Always On'), camp(2,'Cyber','Cyber Week'), camp(3,'HUEVOS','Campaña Huevos'), camp(4,'NAVIDADB2B','Navidad B2B'), camp(5,'Elaborados','Productos Elaborados') ],
    motivos: [ mot(1,'VALES','promocion'), mot(2,'chorizo','producto'), mot(3,'hamburguesa','producto'), mot(4,'pollo','producto'), mot(5,'embutidos','producto'), mot(6,'huevos','producto'), mot(7,'DesayunoSangrecita','producto'), mot(8,'DescuentoWeb','promocion') ],
    codigosBrand: [ cod(1,'AON','Always On'), cod(2,'NAB2B','Navidad B2B'), cod(3,'HUE','Huevos'), cod(4,'Elaborados','Elaborados') ]
  };
}
function loadConfig(){
  const base = getDefaultConfig(), v = store.get(LS.config, null), st = v && typeof v === 'object' ? v : base;
  for (const k in base) st[k] = Array.isArray(st[k]) ? st[k].filter(x => x && typeof x === 'object') : base[k];
  return st;
}
