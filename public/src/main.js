// La versión anterior se servía con un año de caché, también el HTML. Un navegador
// que conserve ese HTML pide este archivo: acá salta a la página nueva. La nueva no
// carga /src/main.js, y si ya está en ?v=3 no vuelve a saltar, así que no hay bucle.
if (!location.search.includes('v=3')) location.replace('/?v=3');
