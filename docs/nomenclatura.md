# Nomenclatura UTM de San Fernando

La regla que arma Linky. La aprobaron el equipo y el cliente: **no cambia ni una letra**. `tests/referencia/links.json` guarda 1019 links sacados de la herramienta original (commit `95e8088`) y las pruebas los comparan uno por uno.

## Estructura

```
utm_source   = {plataforma}
utm_medium   = {tipo de pauta}
utm_campaign = {división}_{objetivo}_{campaña}_{MES}_{año}
utm_content  = brand_{código}_{número}_{lugar}_{motivo}     en Brand
               ecom_{lugar}_{motivo}                        en Ecommerce
```

La campaña dice `ecommerce`; el contenido, `ecom`.

| Plataforma | `utm_source` | `utm_medium` | Lugar en `utm_content` |
|---|---|---|---|
| Meta | `facebook` | `paid-social` | `META` (los dos), `FB` o `IG` |
| Google | `google` | `paid-search` (SEM), `cross-network` (PMAX), `display` o `video` | `GOOGLE` |
| TikTok | `tiktok` | `paid-social` | `TIKTOK` |
| LinkedIn | `linkedin` | `paid-social` | `LINKEDIN` |
| X (Twitter) | `twitter` | `paid-social` | `TWITTER` |
| Programática | `programatica` | `paid-social` | `PROGRAMATICA` |

| Objetivo | En el link |
|---|---|
| Tráfico | `trf` |
| Conversiones | `conv` |
| Interacciones | `int` |
| Reproducciones | `rpr` |
| Alcance | `alc` |
| Registros | `registros` |
| Otro | Lo que se escriba, tal cual |

- **Mes:** en mayúsculas y completo, con `SETIEMBRE`. **Año:** cuatro cifras.
- **Número de pieza:** del `01` al `30`.
- **Sin elegir nada:** Google sale con `paid-search`, Meta con `META` y el número con `01`.

## Limpieza de lo que se escribe

Aplica a objetivo, campaña, motivo y código, en cada tecla:

1. Los espacios seguidos pasan a un `_`, también al inicio y al final.
2. Las vocales con tilde, diéresis, acento grave o circunflejo pierden el signo. La ñ pasa a n.
3. Se borran ``¿ ¡ ´ ` ! @ # $ % ^ & * ( ) + = [ ] { } ; : ' " , . < > ? / \ | ~ ×``.

Se conservan mayúsculas, minúsculas, números, `_` y `-`.

## Cómo se une a la página

Los UTM van al final del texto de la página, con `&` si ya hay un `?` y con `?` si no. No se codifica nada ni se agrega la barra final.

## Dónde se pega en Meta

«URL del sitio web» lleva el link entero. «Parámetros de URL» lleva solo los UTM: «Generar y copiar solo los UTM», o «Solo UTM» en el historial. Con el link entero ahí, Meta toma `https://…?utm_source` como nombre y se pierde la plataforma.

## Casos raros que se mantienen

Salen así desde siempre. Linky avisa, y si se puede ofrece arreglar lo que se escribió, pero no cambia la regla.

| Caso | Sale |
|---|---|
| Mayúscula con tilde o Ñ | En minúscula: «PROMOCIÓN» da `PROMOCIoN` |
| `2×1` con el signo × | `21` |
| Emojis, guiones largos, comillas tipográficas, ç, ã, € | Pasan tal cual |
| Página con `#ancla` | Los UTM quedan después del ancla, donde Analytics no los lee |
| Página que ya trae UTM | Quedan repetidos |
| Página que termina en `?` o `&` | `?&utm_source=…` o `&&utm_source=…` |

## Reglas entre campos

| Cuando | Pasa |
|---|---|
| Se elige Google | Aparece el tipo, en SEM, y la campaña `account_link` |
| Se deja Google | `account_link` se suelta |
| Se elige Meta | Aparece «Dónde sale en Meta» |
| Se elige Brand | Aparecen código y número de pieza |
| Una campaña o motivo es de la otra división | Va en un grupo aparte, al final. Se puede elegir igual |
| Lo escrito solo difiere en mayúsculas o en `_` de más de algo de la lista o ya usado | Avisa y ofrece usar el que ya existe |
| La página no empieza con `http://` o `https://`, en minúscula | Bloquea y propone la corrección |
| La página es el link pegado dos veces, la dirección de Linky o un documento de Google | Avisa sin bloquear |
| La etiqueta ya existe en el historial | Avisa, dice qué número está libre y deja guardarla igual |

## Valores de fábrica

| Lista | Valores |
|---|---|
| Páginas | `https://delivery.sanfernando.pe/`, `/categorias/pollo`, `/categorias/embutidos`, `/categorias/huevo`, `/vales` |
| Campañas | `AON` (Always On), `Cyber` (Cyber Week), `HUEVOS`, `NAVIDADB2B` (Navidad B2B), `Elaborados` |
| Motivos | `VALES`, `chorizo`, `hamburguesa`, `pollo`, `embutidos`, `huevos`, `DesayunoSangrecita`, `DescuentoWeb` |
| Códigos | `AON` (Always On), `NAB2B` (Navidad B2B), `HUE` (Huevos), `Elaborados` |
