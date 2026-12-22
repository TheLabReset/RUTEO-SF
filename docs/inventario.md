# Inventario de Linky San Fernando

Todo lo que la herramienta hace en el commit `95e8088` (lo que está publicado hoy). Sirve para
comprobar, función por función, que una versión nueva no perdió nada. Archivo y línea son los de
ese commit (`git show 95e8088:src/form.js`).

Las filas con ⚠ son comportamientos raros. **Los que afectan al link están congelados tal cual** en
`tests/referencia/links.json`: el equipo y el cliente ya aprobaron esos UTM.

## 1. Cómo se arma el link

| Pieza | Regla | Dónde |
|---|---|---|
| `utm_source` | facebook, google, tiktok, linkedin, twitter, programatica (el valor de Plataforma) | constants.js:7-14, utm.js:65 |
| `utm_medium` | Lo que diga el campo «Medium (auto)»; si está vacío, `paid-social` | utm.js:66 |
| `utm_campaign` | `{división}_{objetivo}_{campaña}_{MES}_{año}` | utm.js:68 |
| Objetivo en `utm_campaign` | trafico→`trf`, conversiones→`conv`, interacciones→`int`, reproducciones→`rpr`, alcance→`alc`, registros→`registros`. El personalizado va tal cual, aunque diga «trafico» | constants.js:17-24, utm.js:67 |
| `utm_content` Brand | `brand_{código}_{número}_{lugar}_{motivo}` | utm.js:76 |
| `utm_content` Ecommerce | `ecom_{lugar}_{motivo}` (dice `ecom`, no `ecommerce`) | utm.js:78 |
| Lugar | Meta: el placement (`META`, `FB`, `IG`), y `META` si no se eligió. Google: `GOOGLE`. El resto: la plataforma en mayúsculas (`TIKTOK`, `LINKEDIN`, `TWITTER`, `PROGRAMATICA`) | utm.js:71-73 |
| Unión | `&` si la URL ya tiene `?`; si no, `?` | utm.js:81 |
| Orden | source, medium, campaign, content | utm.js:82 |
| Codificación | Ninguna: tildes, espacios o emojis de la URL y del texto van sin codificar | utm.js:82-83 |
| ⚠ URL con `#` | Los UTM quedan **después** del ancla (`/p#ancla?utm_source=…`) | utm.js:81-83 |
| ⚠ URL que termina en `?` o `&` | Queda `?&utm_source` o `&&utm_source` | utm.js:81 |
| ⚠ URL que ya trae `utm_` | No se quitan: quedan duplicados | utm.js:83 |
| ⚠ URL sin barra final | No se agrega: `https://www.sanfernando.pe?utm_source=…` | utm.js:83 |

## 2. Formulario

En orden de pantalla. Todos arrancan en «Seleccionar…» salvo lo indicado.

| Campo | Opciones y regla | Dónde |
|---|---|---|
| URL de Destino * | Las de Ajustes (etiqueta visible, URL como valor) + «+ URL Personalizada». «Seleccionar URL...» al inicio. De fábrica: Delivery — Home, Pollo, Embutidos, Huevos, Vales | index.html:116-126, config.js:12-48 y 113-127 |
| URL personalizada | Campo `type=url`, aparece sólo con «+ URL Personalizada»; ejemplo `https://example.com`. No se limpia en vivo; el navegador le quita los espacios de los bordes | index.html:127, form.js:22-24 y 67 |
| División * | Brand, Ecommerce | index.html:132-139 |
| Plataforma * | Meta (FB / IG), Google, TikTok, LinkedIn, X (Twitter), Programática | index.html:140-151 |
| Medium (auto) | Sólo lectura, ejemplo «Se genera según plataforma». Google → `paid-search`; las demás → `paid-social`; al elegir Tipo de Campaña Google, ese valor | index.html:156-159, form.js:33-45 |
| Objetivo * | Tráfico, Conversiones, Interacciones, Reproducciones, Alcance, Registros, + Personalizado (campo de texto «Objetivo personalizado») | index.html:160-173, form.js:48-50 |
| Tipo de Campaña Google | Sólo con Google, opcional: SEM (paid-search), PMAX (cross-network), Display, Video | index.html:177-186, form.js:36 |
| Tipo de Campaña * | Las de Ajustes, como «nombre (descripción)» o sólo el nombre si no hay descripción; `account_link` sólo se ofrece con Google; + Personalizada («Nombre de campaña») | index.html:190-203, config.js:129-145, form.js:37-38 y 53-55 |
| Motivo/Creatividad * | Los de Ajustes, por nombre; + Personalizado («Descripción del motivo») | index.html:204-219, config.js:147-161, form.js:58-60 |
| Mes * | ENERO…DICIEMBRE, con **SETIEMBRE**. Arranca en el mes actual | index.html:224-233, form.js:149-153 |
| Año * | Del año pasado a dos más. Arranca en el actual | index.html:234-237, form.js:134-146 |
| Placement (Meta) | Sólo con Meta, opcional: META (FB + IG), Solo Facebook, Solo Instagram | index.html:241-249, form.js:35 |
| Código de Pieza * | Sólo con Brand: los de Ajustes; + Otro código («Código personalizado») | index.html:252-264, config.js:163-177, form.js:27-30 y 63-65 |
| Número de Pieza * | Sólo con Brand: 01 a 30. Arranca en 01 | index.html:265-268, form.js:121-131 |
| Autocompletar | Apagado en el formulario | index.html:113 |
| GENERAR UTM | Envía el formulario (también con Enter) | index.html:273, form.js:74-78 |
| LIMPIAR | Vacía el formulario, esconde el resultado y avisa «Formulario limpiado». No toca el historial ni el tema | index.html:274, form.js:114-118 |
| ⚠ LIMPIAR | Dejaba el mes vacío, el año en el anterior al actual, y a la vista los campos condicionales de la elección ya borrada. Corregido en la etapa 0 | form.js:114-118 |
| ⚠ La división no filtra | Campañas y motivos tienen una división (Ambas / Brand / Ecommerce), pero el formulario ofrece todos siempre: es sólo una etiqueta en Ajustes | config.js:134-156 |
| ⚠ Lo escondido se conserva | Ocultar un campo no lo borra. Al volver a Meta reaparece el placement elegido | form.js:33-40 |
| ⚠ Google → otra → Google | Tipo de Campaña Google sigue mostrando «Display», pero Medium vuelve a `paid-search` y así sale el link | form.js:39 |
| ⚠ Google con el tipo devuelto a «Seleccionar...» | Medium queda vacío y el link sale con `paid-social` | form.js:43-45, utm.js:66 |
| ⚠ `account_link` y después otra plataforma | La opción se esconde pero sigue elegida: sale un link de Meta con `account_link` | form.js:37-38 |
| ⚠ URL propia inválida y después una de la lista | El campo escondido bloquea el envío sin mensaje: «Generar» parece no responder | index.html:127 |
| ⚠ Guardar, borrar o restaurar en Ajustes | Reconstruye las listas: URL, campaña, motivo y código del formulario vuelven a «Seleccionar…» | config.js:85-88 y 110-178 |

### Limpieza en vivo

Corre en cada tecla en: objetivo, campaña, motivo y código personalizados (form.js:68-71) y en Ajustes
en etiqueta y categoría de URL, nombre y descripción de campaña, nombre y categoría de motivo, código y
su descripción (config.js:101-107). No corre en las URL.

| Regla, en este orden | Dónde |
|---|---|
| Espacios (cualquiera, también tabulador y espacio duro), los seguidos juntos → un `_` | form.js:97 |
| áàäâ éèëê íìïî óòöô úùüû → la vocal; ñ → n | form.js:98-103 |
| Se borran ¿ ¡ ´ y el acento grave suelto | form.js:104 |
| Se borran ! @ # $ % ^ & * ( ) + = [ ] { } ; : ' " , . < > ? / \ \| ~ × | form.js:105 |
| Si cambió algo: aviso «Caracteres no permitidos reemplazados» | form.js:107-110 |
| ⚠ Una mayúscula con tilde o Ñ sale en **minúscula**: `PROMOCIÓN` → `PROMOCIoN`, `NIÑO` → `NInO` | form.js:98-103 |
| ⚠ Los espacios de los bordes también son `_`. Pegar dos espacios seguidos da un `_`; teclearlos, dos | form.js:97 |
| ⚠ `2×1` queda `21` (la ayuda sugiere escribir `2x1`) | form.js:105 |
| ⚠ Pasan sin tocar: emojis, – y —, “ ” ‘ ’, …, €, °, ¨, ã, ç, ß, œ, ideogramas y la tilde separada (NFD) | form.js:96-105 |

### Validaciones y avisos al generar

En el orden en que se revisan. Primero el navegador exige URL, división, plataforma, objetivo, campaña,
motivo, mes y año, y que la URL propia tenga forma de URL, con su propio globo (index.html:118-236).

| Condición | Aviso | Dónde |
|---|---|---|
| URL vacía | Debe ingresar una URL | utm.js:22-24 |
| No empieza con `http://` o `https://` (⚠ distingue mayúsculas: `HTTPS://` se rechaza) | La URL debe comenzar con http:// o https:// | utm.js:25-27 |
| Falta división, plataforma, objetivo, campaña, mes, año o motivo (incluye un personalizado vacío) | Completa los campos obligatorios | utm.js:42-44 |
| Brand sin código | Falta código de pieza | utm.js:46-48 |
| Personalizado con un carácter prohibido | Objetivo contiene… / Tipo de campaña contiene… / Motivo contiene… / Código de pieza contiene caracteres no permitidos | utm.js:51-62, form.js:87-90 |

El último caso no se alcanza tecleando ni pegando: la limpieza en vivo ya quitó esos caracteres.
Los personalizados se recortan en los bordes antes de usarse (form.js:82-84).

### Al generar

| Qué pasa | Dónde |
|---|---|
| El link aparece en la caja de resultado con botón «Copiar» («Copiado al portapapeles») | index.html:279-284, utm.js:111-114 y 135-141 |
| Se agrega primero en el historial y se guarda | utm.js:108-109 |
| Aviso «UTM generada, verificando URL...» | utm.js:118 |
| Al terminar la verificación: «URL verificada correctamente» o «URL no accesible o con problemas» (sin aviso si es redirect) | utm.js:121-131 |
| El formulario queda como estaba, para generar una variante | utm.js:13-132 |
| Generar dos veces lo mismo crea dos filas | utm.js:108 |

## 3. Verificación de la URL

Se verifica la URL de destino sola, sin los UTM. No bloquea nada.

| Resultado | Se guarda | En el historial | Dónde |
|---|---|---|---|
| Mientras espera | `{status:'checking'}` | Verificando... | utm.js:105, history.js:31-32 |
| Responde bien (HEAD, siguiendo redirecciones) | `ok`, código, «URL accesible» | OK (200) | validation.js:12-25, history.js:33-34 |
| 3xx sin a dónde seguir | `warning`, código, «Redirect detectado» | Redirect (300) | validation.js:26-31, history.js:35-36 |
| Otro código | `error`, código, «Error HTTP 404» | Error (404) | validation.js:32-38, history.js:37-38 |
| Más de 8 s | `error`, `TIMEOUT`, «Timeout (>8s)» | Error (TIMEOUT) | validation.js:9-10 y 41-47 |
| HEAD falla: segundo intento con GET, otros 8 s | `ok` o `error` según responda | OK (…) / Error (…) | validation.js:49-74 |
| Fallan los dos (lo normal por CORS) | `ok`, `CORS`, «No verificable (probablemente OK)» | OK (CORS) | validation.js:76-83 |
| ⚠ GET que pasa de 8 s | Cae en CORS: sale «OK (CORS)» | OK (CORS) | validation.js:76-83 |
| ⚠ Se cierra la página durante la espera | Queda en «Verificando...» para siempre | Verificando... | utm.js:105 |

La fila cambia de color según el estado: clases `url-ok`, `url-warning`, `url-error`, `url-checking`
(history.js:19-25, css/history.css:45-120).

## 4. Historial

| Función | Dónde |
|---|---|
| Se guarda en `localStorage.utmHistory`, lista con lo más nuevo primero, sin tope | constants.js:27, utm.js:108-109 |
| Cada fila guarda: division, plataforma, medium, objetivo, tipoCampana, mes, ano, placement, codigoPieza, numeroPieza, motivo, urlDestino, utm_source, utm_medium, utm_campaign, utm_content, urlCompleta, createdAt (ISO) y urlStatus {status, code, message} | utm.js:86-106 |
| ⚠ En Ecommerce también guarda `numeroPieza` («01» por defecto) y el código que hubiera quedado; igual con el placement fuera de Meta. Salen en las descargas, no en el link | utm.js:94-96 |
| Contadores: Total, Brand, Ecom | index.html:297-310, history.js:60-68 |
| Fila: `utm_campaign`, estado, fecha y hora en el formato del equipo, link completo | history.js:42-52 |
| Copiar una fila: «UTM copiada» | history.js:71-77 |
| Eliminar una fila: pregunta «¿Eliminar esta UTM del historial?» → «UTM eliminada» | history.js:80-88 |
| Borrar todo: pregunta «¿Borrar todo el historial?» → «Historial borrado»; quita la clave del navegador | index.html:316, history.js:91-100 |
| Vacío: no hay texto, sólo la lista en blanco | history.js:13-15 |
| ⚠ El link se pinta como HTML: `&reg=1` se ve «®=1» en la fila. Copiar y descargar dan el texto correcto | history.js:42-52 |

## 5. Descargas

Las dos: «Sin datos para exportar» si no hay historial, y bajan todo el historial en el orden de la pantalla.

| | CSV | Excel |
|---|---|---|
| Archivo | `utm_history.csv` | `utm_history_AAAA-MM-DD.xlsx` (⚠ fecha en UTC: de 7 p. m. en adelante en Lima dice mañana) |
| Hoja | — | `Historial UTMs` |
| Encabezados | division, plataforma, medium, objetivo, tipoCampana, mes, ano, placement, codigoPieza, numeroPieza, motivo, urlDestino, utm_source, utm_medium, utm_campaign, utm_content, urlCompleta, createdAt | División, Plataforma, Medium, Objetivo, Tipo Campaña, Mes, Año, Placement, Código Pieza, Número Pieza, Motivo, URL Destino, UTM Source, UTM Medium, UTM Campaign, UTM Content, URL Completa, Fecha Creación |
| Valores | Todos entre comillas, `"` duplicada, líneas con `\n`. ⚠ UTF-8 sin BOM: Excel puede mostrar mal las tildes | Todo texto. `plataforma` y `objetivo` como valor interno (`facebook`, `conversiones`) |
| Fecha | ISO en UTC | `es-PE`, hora del equipo («14/10/2026, 10:20:30 a. m.») |
| Anchos | — | 12, 14, 14, 14, 16, 12, 8, 12, 14, 14, 20, 35, 12, 14, 40, 45, 60, 20 |
| Aviso | CSV descargado | Excel descargado con formato |
| Si falla | — | «Error al exportar Excel. Intenta con CSV.» |
| Dónde | export.js:10-27 | export.js:30-172 |

No incluyen el estado de la verificación. ⚠ El código pide encabezado `#6366F1` con letra blanca en negrita y
filas alternas (export.js:109-157), pero la edición libre de SheetJS no escribe esos estilos: el archivo
sale sin colores, aunque el aviso diga «con formato». Lo exacto está en `tests/referencia/descargas.json`.

## 6. Ajustes

Botón «Ajustes» arriba (index.html:71-74). Ventana «Configuración del Generador»; se guarda en
`localStorage.utmGeneratorConfig` con la forma `{urls, campanias, motivos, codigosBrand}` (config.js:79-88).
Al abrir la página por primera vez se escribe la configuración de fábrica (config.js:91-98).

| Función | Dónde |
|---|---|
| Se cierra con la X o tocando afuera (no con Escape) | index.html:341-351, config.js:186-190 |
| 4 pestañas: URLs, Campañas, Motivos, Códigos Brand | index.html:356-369, config.js:193-207 |
| Cada una: lista, botón «Agregar…», formulario escondido con Guardar y Cancelar (Cancelar vacía y esconde), y un recuadro de vista previa | index.html:375-547 |
| Al guardar o borrar, el formulario principal se actualiza al momento | config.js:85-88 |
| «Restaurar»: pregunta «¿Restaurar todos los valores por defecto? Se perderán los cambios personalizados.» → «Configuración restaurada a valores por defecto». No toca historial ni tema | index.html:348-350, config.js:569-584 |
| ⚠ Al reabrir se ve la última pestaña usada, no siempre URLs | config.js:181-184 |

| | URLs | Campañas | Motivos | Códigos Brand |
|---|---|---|---|---|
| Campos | Etiqueta *, URL *, Categoría | Nombre *, Descripción, División * (Ambas / Solo Brand / Solo Ecommerce) | Nombre *, Categoría, División * | Código *, Descripción |
| Si falta lo opcional | categoría `custom` | «Sin descripción» en la lista | categoría `general` | «Sin descripción» |
| Se transforma | — | — | — | A MAYÚSCULAS |
| Obligatorio | Completa los campos obligatorios | El nombre es obligatorio | El nombre es obligatorio | El código es obligatorio |
| Caracteres | La etiqueta / La categoría contiene caracteres no permitidos | El nombre / La descripción contiene… | El nombre / La categoría contiene… | El código / La descripción contiene… |
| Otra regla | La URL debe comenzar con http:// o https:// | — | — | — |
| Repetido | Ya existe una URL con esa dirección (idéntica) | Ya existe una campaña con ese nombre (sin distinguir mayúsculas) | Ya existe un motivo con ese nombre (sin distinguir mayúsculas) | Ya existe un código con ese nombre (⚠ `ELABORADOS` no choca con `Elaborados`) |
| Guardado | URL agregada correctamente | Campaña agregada correctamente | Motivo agregado correctamente | Código agregado correctamente |
| En la lista | Etiqueta, URL, categoría | Nombre, descripción, Core/Custom, Ambas/Brand/Ecommerce | Nombre, categoría, Ambas/Brand/Ecommerce | Código, descripción, Core/Custom |
| **Borrar** | Todas, también las de fábrica. «¿Eliminar esta URL?» → «URL eliminada» | Sólo las agregadas; las 5 de fábrica dicen «Protegido» con candado. «¿Eliminar esta campaña?» → «Campaña eliminada» | Todos. «¿Eliminar este motivo?» → «Motivo eliminado» | Sólo los agregados; los 4 de fábrica, «Protegido». «¿Eliminar este código?» → «Código eliminado» |
| Vista previa | Texto fijo: «Las URLs configuradas aparecerán en el selector "URL de Destino" del formulario principal.» | `utm_campaign: brand_conv_[TuCampaña]_OCTUBRE_2025`, cambia al teclear | `utm_content: brand_AON_01_META_[TuMotivo]`, cambia al teclear | `utm_content: brand_[TuCodigo]_01_META_pollo`, cambia al teclear |
| Ejemplos | Delivery_Promociones · https://ejemplo.com · delivery, corporativo | BlackFriday, Verano2025 · Black_Friday_2025 | descuento_verano, promo_2x1 · promocion, producto | VERANO, PROMO2025 · Campana_Verano_2025 |
| HTML | index.html:375-414 | 417-461 | 464-508 | 511-547 |
| Código | config.js:230-304 | 307-394 | 397-482 | 485-566 |

⚠ «Cancelar» no devuelve la vista previa al texto inicial hasta volver a pintar la pestaña (config.js:342-351).
⚠ Lo guardado no se puede editar: se borra y se agrega de nuevo.

### Valores de fábrica (config.js:10-76)

| Lista | Valores |
|---|---|
| URLs (delivery) | Delivery — Home `https://delivery.sanfernando.pe/` · Pollo `…/categorias/pollo` · Embutidos `…/categorias/embutidos` · Huevos `…/categorias/huevo` · Vales `…/vales` |
| Campañas (Core, Ambas) | AON (Always On), Cyber (Cyber Week), HUEVOS (Campaña Huevos), NAVIDADB2B (Navidad B2B), Elaborados (Productos Elaborados) |
| Motivos (Ambas) | VALES, chorizo, hamburguesa, pollo, embutidos, huevos, DesayunoSangrecita, DescuentoWeb. `promocion` en VALES y DescuentoWeb; `producto` en el resto |
| Códigos (Core) | AON (Always On), NAB2B (Navidad B2B), HUE (Huevos), Elaborados (Elaborados) |

## 7. Temas

Botón «Temas»: menú con Oscuro, Claro, Ocean Blue, Forest Green, Pink (index.html:76-101). Se guarda en
`localStorage.theme` como `dark`, `light`, `ocean`, `forest`, `pink`; sin nada guardado, `dark` (theme.js:9-14).

| Función | Dónde |
|---|---|
| Cambia al momento y cierra el menú. Avisos: «Modo oscuro activado», «Modo claro activado», «Ocean Blue activado», «Forest Green activado», «Pink activado» | theme.js:23-39 |
| El ícono del botón cambia: luna, sol, olas, hoja, corazón | theme.js:42-55 |
| El tema actual queda marcado en el menú | theme.js:58-62 |
| Tocar afuera cierra el menú | theme.js:65-73 |
| Colores de cada tema | css/themes.css:7-144 |

## 8. Lo general

| Qué | Dónde |
|---|---|
| Título de la pestaña «Linky — RESET 2025 San Fernando», ícono `linky-logo.png` | index.html:6-7 |
| Cabecera «Linky» / «RESET — San Fernando» | index.html:59-62 |
| Pie «Powered by RESEARCH \| Generador UTM v2.1» | index.html:328 |
| Avisos flotantes de 2,5 s; se pueden encimar | utils.js:7-16, css/utilities.css:7 |
| Botón flotante de ayuda; la ventana se cierra con la X o tocando afuera (no con Escape) | index.html:335 y 557-564, modals.js:7-16 |
| Se adapta a celular y tableta (1000, 768, 600, 480 y 400 px), pantallas de 1440 y 1920, y apaisado | css/responsive.css y los `@media` de cada hoja |
| Respeta «reducir movimiento» y alto contraste | css/responsive.css:299 y 315 |
| Pide a terceros: Google Fonts (Bebas Neue, Montserrat), Lucide de unpkg `@latest`, SheetJS 0.20.0 de cdn.sheetjs.com al bajar el Excel | index.html:10 y 26, export.js:35 |
| Sin cuentas ni servidor: todo queda en el navegador de cada persona, en tres claves (`utmHistory`, `utmGeneratorConfig`, `theme`) | constants.js:27, config.js:80, theme.js:10 |

## 9. Contenido completo de la ayuda

«Guía Completa del Generador UTM» (index.html:562). El número al lado de cada título es su línea en
`index.html`. ⚠ El ejemplo `ecommerce_conv_Cyber_OCT_2025` no coincide con lo que genera la herramienta
(`…_OCTUBRE_2025`).

### ¿Qué es el Generador UTM? · 571

Esta herramienta te permite crear URLs de rastreo personalizadas (UTM) para todas tus campañas digitales de San Fernando. Con estas URLs podrás identificar exactamente de dónde vienen tus usuarios y qué campañas generan mejores resultados en Google Analytics 4 y Looker Studio.

### ¿Por qué es importante? · 577

- **Medición precisa:** Saber exactamente qué plataforma, campaña o creatividad genera conversiones
- **Optimización de presupuesto:** Invertir en lo que realmente funciona
- **Reportes claros:** Filtrar datos fácilmente en Analytics y Looker Studio
- **Trazabilidad:** Identificar cada pieza gráfica y su rendimiento

### Brand vs Ecommerce · 588

Cada división tiene una estrategia diferente de naming según sus objetivos:

| Característica | BRAND | ECOMMERCE |
|---|---|---|
| **Código de Pieza** | Sí (AON, NAB2B, HUE, etc.) | No |
| **Número de Pieza** | Sí (01, 02, 14, etc.) | No |
| **Enfoque** | Awareness y Branding | Producto y Conversión directa |
| **Ejemplo Campaign** | `brand_alc_AON_OCTUBRE_2025` | `ecommerce_conv_Cyber_OCT_2025` |
| **Ejemplo Content** | `brand_AON_14_IG_VALES` | `ecom_META_chorizo` |

### Plataformas Disponibles · 633

- [plataforma] Meta (FB/IG)
- [plataforma] Google
- [plataforma] TikTok
- [plataforma] LinkedIn
- [plataforma] X (Twitter)
- [plataforma] Programática

### Objetivos y Medium · 646

#### Objetivos disponibles: · 647

- **Tráfico (trf):** Llevar usuarios al sitio
- **Conversiones (conv):** Generar compras o acciones específicas
- **Interacciones (int):** Engagement con el contenido
- **Reproducciones (rpr):** Video views
- **Alcance (alc):** Maximizar impresiones
- **Registros (registros):** Captación de leads/registros
- **+ Personalizado:** Objetivo custom definido por el usuario

#### Medium (se genera automáticamente): · 658

- **paid-social:** Para redes sociales (Meta, TikTok, LinkedIn, etc.)
- **paid-search:** Para búsquedas en Google (SEM)
- **display:** Para banners en Google
- **video:** Para campañas de video en Google
- **cross-network:** Para Performance Max (PMAX)

### Placement en Meta · 670

Cuando seleccionas Meta como plataforma, puedes especificar dónde se muestra el anuncio:

- **META:** Facebook + Instagram simultáneamente
- **FB:** Solo Facebook
- **IG:** Solo Instagram

**Tip:** Esto te permite filtrar resultados por red social específica en tus reportes.

### Cómo Filtrar en Google Analytics 4 · 684

#### Ruta básica: · 686

> Reports → Acquisition → Traffic Acquisition

#### Filtros por plataforma: · 689

**Para ver solo Meta (Facebook/Instagram):**

> Session source = "facebook"
>
> Session medium = "paid-social"
>
> Session manual ad content CONTAINS "META" | "FB" | "IG"

**Para ver solo Google Ads:**

> Session source = "google"
>
> Session medium = "paid-search" | "display" | "video"

**Para ver solo TikTok:**

> Session source = "tiktok"
>
> Session medium = "paid-social"

#### Filtros avanzados: · 709

**Ver campañas de Brand específicas:**

> Session campaign CONTAINS "brand"
>
> Session manual ad content CONTAINS "AON" (para Always On)

**Ver campañas de Ecommerce:**

> Session campaign CONTAINS "ecommerce"
>
> Session manual ad content CONTAINS "VALES" | "pollo" | "embutidos"

**Consejo Pro:** Usa "Explorations" en GA4 para análisis más profundos. Ve a Explore → Blank → Agrega dimensiones de Session source, Session medium, Session campaign y Session manual ad content.

### Consejos de Filtrado Extra · 729

- **Usa filtros combinados:** Source + Medium + Campaign para precisión máxima
- **Crea segmentos:** Guarda tus filtros favoritos como segmentos reutilizables
- **Compara períodos:** Usa date ranges para ver evolución temporal
- **Secondary dimensions:** Agrega Session manual ad content para ver creatividades
- **Custom channel groups:** Agrupa plataformas similares para reportes ejecutivos

### Especificación de Motivo y Creatividad · 741

Es crucial ser específico en el campo "Motivo/Creatividad" para identificar exactamente qué pieza gráfica o mensaje está generando resultados:

**MUY IMPORTANTE - Restricciones de Caracteres:**

**NO uses espacios, tildes, ñ, ni caracteres especiales** en los campos de la UTM. Estos elementos rompen la estructura de la UTM e impiden el tracking posterior en Analytics.

#### CARACTERES PROHIBIDOS: · 748

> • Espacios: "pollo parrillero" [X]
>
> • Tildes: "promoción", "válido", "más" [X]
>
> • Eñes: "diseño", "niño" [X]
>
> • Puntuación española: "¿qué?", "¡wow!" [X]
>
> • Acentos sueltos: "´", "`" [X]
>
> • Especiales: "%", "&", "#", "×", "/", "\", "<", ">", etc. [X]

#### USA EN SU LUGAR: · 758

> [OK] "pollo_parrillero" (guión bajo en lugar de espacio)
>
> [OK] "promocion", "valido", "mas" (sin tildes)
>
> [OK] "diseno", "nino" (reemplaza ñ → n)
>
> [OK] "que", "wow" (sin signos de puntuación)
>
> [OK] "2x1", "descuento20" (números y letras simples)

**Tip:** El sistema limpia automáticamente estos caracteres mientras escribes, pero es mejor evitarlos desde el inicio.

**BUENAS PRÁCTICAS:**

- Usa guiones bajos (_) en lugar de espacios
- Usa nombres descriptivos y únicos
- Incluye el formato si es relevante: "video_pollo", "carousel_hamburguesa"
- Diferencia versiones: "VALES_v1", "VALES_v2"
- Especifica promociones: "descuento20", "2x1pollo"
- Indica el producto exacto: "pechugaentera", "hotdog"
- Evita tildes: usa "promocion" en vez de "promoción"

> [X] MAL: motivo = "¿promoción válida?"
>
> [OK] BIEN: motivo = "promocion_valida"
>
> [X] MAL: motivo = "¡oferta 2×1!"
>
> [OK] BIEN: motivo = "oferta_2x1"
>
> [X] MAL: motivo = "diseño navideño" (tiene espacio y ñ)
>
> [OK] BIEN: motivo = "diseno_navideno"
>
> [X] MAL: motivo = "más_productos" (tiene tilde)
>
> [OK] BIEN: motivo = "mas_productos"

**Esto evita:**

- Confusión entre campañas similares
- Mezcla de datos de diferentes creatividades
- Imposibilidad de identificar el origen exacto de las conversiones
- **Errores de tracking por caracteres no permitidos**

### Ejemplos Prácticos · 805

#### Ejemplo 1: Campaña Brand en Meta · 807

> URL: https://delivery.sanfernando.pe/categorias/pollo
>
> División: Brand
>
> Plataforma: Meta (FB/IG)
>
> Objetivo: Conversiones
>
> Tipo: AON
>
> Placement: META
>
> Código pieza: AON
>
> Número pieza: 01
>
> Motivo: pollo_parrillero_video
>
> **UTM generada:**
>
> utm_source=facebook
>
> utm_medium=paid-social
>
> utm_campaign=brand_conv_AON_OCTUBRE_2025
>
> utm_content=brand_AON_01_META_pollo_parrillero_video

#### Ejemplo 2: Campaña Ecommerce en Google · 825

> URL: https://delivery.sanfernando.pe/vales
>
> División: Ecommerce
>
> Plataforma: Google
>
> Medium: paid-search (SEM)
>
> Objetivo: Conversiones
>
> Tipo: account_link
>
> Motivo: VALES_descuento20
>
> **UTM generada:**
>
> utm_source=google
>
> utm_medium=paid-search
>
> utm_campaign=ecommerce_conv_account_link_OCTUBRE_2025
>
> utm_content=ecom_GOOGLE_VALES_descuento20

#### Ejemplo 3: Campaña Ecommerce en Meta · 841

> URL: https://delivery.sanfernando.pe/categorias/embutidos
>
> División: Ecommerce
>
> Plataforma: Meta (FB/IG)
>
> Placement: FB (Solo Facebook)
>
> Objetivo: Conversiones
>
> Tipo: Cyber
>
> Motivo: chorizo_parrillero_2x1
>
> **UTM generada:**
>
> utm_source=facebook
>
> utm_medium=paid-social
>
> utm_campaign=ecommerce_conv_Cyber_OCTUBRE_2025
>
> utm_content=ecom_FB_chorizo_parrillero_2x1

#### Ejemplo 4: Campaña Brand en TikTok · 857

> URL: https://delivery.sanfernando.pe/
>
> División: Brand
>
> Plataforma: TikTok
>
> Objetivo: Alcance
>
> Tipo: Cyber
>
> Código pieza: HUE
>
> Número pieza: 03
>
> Motivo: huevos_frescos_dance
>
> **UTM generada:**
>
> utm_source=tiktok
>
> utm_medium=paid-social
>
> utm_campaign=brand_alc_Cyber_OCTUBRE_2025
>
> utm_content=brand_HUE_03_TIKTOK_huevos_frescos_dance

### Preguntas Frecuentes · 877

**P:** ¿Por qué Ecommerce no usa códigos de pieza?

**R:** Es una diferencia en la estrategia de naming. Ecommerce se enfoca en el producto/motivo directamente, mientras que Brand necesita un sistema más estructurado para sus creatividades y campañas de awareness.

**P:** ¿Cómo sé qué código de pieza usar?

**R:** Los códigos identifican la campaña principal (AON = Always On, NAB2B = Navidad B2B, HUE = Huevos, Elaborados = Elaborados). El número de pieza (01-30) identifica la creatividad específica dentro de esa campaña.

**P:** ¿Qué es "account_link" en Google?

**R:** Es un tipo de campaña especial que solo aparece para Google. Se usa para elementos compartidos entre distintas campañas de Google Ads que no se limitan a un objetivo específico, como píxeles de conversión, públicos similares, o configuraciones de cuenta que aplican a múltiples campañas simultáneamente.

**P:** ¿Puedo usar la misma UTM en varios lugares?

**R:** Sí, pero NO es recomendable. Cada UTM debe ser única para cada ubicación/creatividad. Si usas la misma UTM en Facebook e Instagram, no podrás diferenciar de dónde vino el tráfico.

**P:** ¿Los parámetros UTM son case-sensitive?

**R:** Sí. "VALES", "vales" y "Vales" se consideran diferentes en Analytics. El generador mantiene consistencia, pero ten cuidado si editas manualmente.

**P:** ¿Puedo exportar mi historial?

**R:** Sí, usa el botón "CSV" en el historial para descargar todas tus UTMs generadas en formato Excel/CSV.

**P:** ¿Qué hago si veo tráfico "Unassigned" en GA4?

**R:** Significa que GA4 no pudo categorizar automáticamente ese tráfico. Usa el filtro "Session source / medium" para ver de dónde viene y ajusta tu nomenclatura si es necesario.

### Buenas Prácticas Finales · 917

- Siempre completa todos los campos obligatorios
- Sé consistente con la nomenclatura (mayúsculas/minúsculas)
- Usa nombres descriptivos en "Motivo/Creatividad"
- Guarda tu historial exportando regularmente a CSV
- Prueba tus UTMs antes de lanzar campañas grandes
- Documenta tus convenciones de naming para todo el equipo
- Usa guiones bajos (_) para separar palabras
- **No uses espacios (rompen la UTM)**
- **No uses tildes ni ñ (impiden tracking)**
- **No uses caracteres especiales: ¿¡´`, %, &, #, ×, /, etc.**
- No reutilices UTMs para campañas diferentes
- No agregues UTMs a enlaces internos de tu sitio

**RECUERDA:** Los espacios, tildes, eñes y caracteres especiales españoles (¿¡´`) son la causa #1 de UTMs rotas. Siempre revisa antes de implementar.
