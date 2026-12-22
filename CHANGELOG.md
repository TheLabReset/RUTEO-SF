# Cambios

## 3.0.0 · en revisión · 22 de diciembre de 2026

Ningún UTM cambia: 1019 links sacados de la 2.1.0 salen idénticos (`tests/referencia/`).

- Interfaz nueva sobre la base común de los tres Linky, con el azul de San Fernando y contraste AA en oscuro y claro.
- El link se arma a la vista, con lo que falta marcado, y se copia al generarlo.
- Plataforma, división y objetivo a un clic. Página, campaña, motivo y código se eligen o se escriben en el mismo campo.
- Avisos en el lugar, sin mensajes flotantes: página con ancla o con UTM previos, caracteres raros, etiqueta repetida.
- Contra los reportes partidos: si lo escrito solo cambia en mayúsculas o en un `_` de algo que ya existe, lo dice y ofrece usar ese. Lo usado antes se sugiere, y una campaña nueva se puede guardar en Listas desde el mismo campo.
- «Generar y copiar solo los UTM», para el campo «Parámetros de URL» de Meta. Avisa si el link se pegó dos veces o si la página es de Google Docs.
- Historial con filtro por división, búsqueda y «Usar de base». El historial, las listas y el tema guardados siguen ahí.
- Fuentes, íconos y SheetJS desde el mismo sitio, con política de seguridad estricta.
- 45 pruebas de referencia, aceptación y accesibilidad.

## 2.2.0 · 22 de diciembre de 2026

- Solo se publica `public/`. Un archivo que no existe responde 404.
- HTML, css y js se revalidan siempre; antes quedaban guardados un año.
- «Limpiar» deja el mes y el año actuales y esconde los campos condicionales.
- El Excel usa la copia local de SheetJS. Sin vite: `npm audit` en cero.
