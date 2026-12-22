# Linky San Fernando

Herramienta para armar los links etiquetados (UTM) de la pauta de San Fernando, para las divisiones Brand y Ecommerce. La persona elige o escribe los campos, el link se arma en vivo, se copia con un clic y queda en un historial descargable.

Hecha por The Lab (Reset) sobre el sistema visual SiReset 3.0, con el azul de la marca (`#004C97`). La nomenclatura está aprobada por el equipo y el cliente: **ningún cambio de código puede modificar un UTM** (ver [docs/nomenclatura.md](docs/nomenclatura.md)).

**Publicado:** https://linky-sf.netlify.app. Netlify publica solo en cada push a `main`.

## Uso local

Es un sitio estático: HTML, CSS y JavaScript sin paso de build.

```bash
npm install
npx playwright install chromium   # solo la primera vez, para las pruebas
npm run dev                       # http://localhost:4173
npm test                          # aceptación, links de referencia y accesibilidad AA
```

`npm run dev` levanta el sitio con las mismas cabeceras de seguridad que Netlify. Si ya tienes un Chromium instalado, `CHROMIUM_PATH=/ruta/chromium npm test` usa ese.

## Cómo se usa

1. Elige la **página**, o pega la tuya.
2. Elige división, plataforma y objetivo. Con Google aparece el tipo de campaña; con Meta, dónde sale el anuncio; con Brand, el código y el número de pieza.
3. Elige o escribe la **campaña** y el **motivo**. Mes y año ya están en los actuales.
4. **Generar y copiar** (o Enter desde un campo, o Ctrl/⌘ + Enter). El link queda copiado y en el historial. Para el campo «Parámetros de URL» de Meta usa «Generar y copiar solo los UTM».

«Nueva pieza» limpia y deja división, plataforma, mes y año. «Usar de base», en el historial, carga una pieza anterior. En «Listas» se agregan y quitan páginas, campañas, motivos y códigos. La guía completa está en el botón «?» de la herramienta.

## Estructura

```
├── public/                      ← lo único que se publica
│   ├── index.html               ← la página y la guía de uso
│   ├── favicon.svg
│   ├── assets/css/linky.css     ← base común: tokens SiReset 3.0 y componentes
│   ├── assets/css/marca.css     ← el azul de San Fernando, lo único visual propio
│   ├── assets/css/fonts.css, assets/fonts/   ← base común: Bebas Neue y Montserrat
│   ├── assets/js/catalogo.js    ← valores de fábrica y lectura de lo guardado
│   ├── assets/js/utm.js         ← las reglas de los UTM: limpieza y armado del link
│   ├── assets/js/tema.js, nucleo.js, componentes.js   ← base común
│   ├── assets/js/app.js         ← formulario, avisos, historial, listas y arranque
│   ├── src/main.js              ← solo redirige a quien tenga la versión vieja en caché
│   └── vendor/                  ← SheetJS, se carga solo al descargar Excel
├── tests/
│   ├── referencia.spec.js       ← los links aprobados no cambian, por la regla y por la pantalla
│   ├── referencia/              ← links, descargas, historial y configuración de la versión original
│   ├── linky.spec.js            ← pruebas de aceptación
│   └── accesibilidad.spec.js    ← WCAG 2.2 AA en cada estado, oscuro y claro
├── docs/
│   ├── nomenclatura.md          ← la regla exacta de los UTM
│   ├── inventario.md            ← cada función de la versión original y dónde quedó
│   └── decisiones.md            ← qué se decidió, quién y por qué
├── scripts/                     ← sello de la base común y verificación de un despliegue
├── netlify.toml                 ← publicación, cabeceras de seguridad y caché
└── Identidad Visual Reset.md    ← guía de marca de Reset (no se publica)
```

Los archivos de `js/` son scripts clásicos que se cargan en orden con `defer` y comparten el ámbito global.

## La base común de los tres Linky

Los archivos que lista `scripts/nucleo.mjs` son iguales, byte por byte, en Linky BAIC, Linky Sifrah y Linky San Fernando. Lo propio vive en `marca.css`, `catalogo.js`, `utm.js`, `app.js` e `index.html`.

Si hay que cambiar la base: cámbiala, corre `node scripts/nucleo.mjs --sellar`, copia esos archivos y `nucleo.sha256` a los otros dos repos, y corre las pruebas de los tres. Una prueba falla si la base cambió sin sellarse.

## La referencia de los UTM

`tests/referencia/links.json` tiene 1019 links y 23 entradas que no generan link, medidos en la herramienta original. **No se edita para que una prueba pase.** Cómo se generó y cómo recrear el original está en la cabecera de `tests/referencia/generar.mjs`.

## Cambiar un valor de fábrica

Vive en `getDefaultConfig()`, en `public/assets/js/catalogo.js`. **Ojo:** quien ya abrió la herramienta tiene su lista guardada en el navegador y no ve el cambio hasta que use «Restaurar valores de fábrica», que borra lo que haya agregado. Era así también en la versión anterior.

## Dónde se guardan los datos

En el `localStorage` del navegador de cada persona, con las claves de siempre. No hay servidor ni base de datos.

| Clave | Qué guarda |
|---|---|
| `utmHistory` | El historial, lo más nuevo primero |
| `utmGeneratorConfig` | Las listas: `urls`, `campanias`, `motivos`, `codigosBrand` |
| `theme` | `dark` o `light`. Los temas viejos (`ocean`, `forest`, `pink`) se leen como oscuro |

El historial es por navegador y por dirección web: si alguien borra los datos de su navegador, lo pierde. La mitigación es descargar el CSV o el Excel seguido. Lo que se agrega en Listas solo existe en ese navegador.

## Despliegue

Primero un borrador (`netlify deploy --dir=public`), después `scripts/verificar-despliegue.sh <url del borrador>` y recién ahí `main`. Si el badge «Powered by Netlify» está activo, apágalo: su script choca con la política de seguridad.

Quien abrió la versión 2.1.0 puede tener la página guardada en su navegador hasta por un año. Si ve la versión vieja, basta con recargar una vez (F5).

## Créditos

- Fuentes Bebas Neue y Montserrat, licencia SIL Open Font License 1.1.
- SheetJS Community Edition 0.20.3, licencia Apache 2.0 (`public/vendor/LICENSE-sheetjs.txt`).
