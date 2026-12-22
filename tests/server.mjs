// Servidor estático para las pruebas. Publica la misma carpeta que Netlify y
// aplica las cabeceras de netlify.toml: si varias reglas ponen la misma, gana la última.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const toml = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
const publica = toml.match(/^\s*publish\s*=\s*"(.+)"/m)[1];
const root = normalize(fileURLToPath(new URL(`../${publica}/`, import.meta.url)));
const reglas = toml.split('[[headers]]').slice(1).map(b => {
  const pares = [...b.matchAll(/^\s*([A-Za-z-]+)\s*=\s*"(.*)"\s*$/gm)].map(m => [m[1], m[2]]);
  const para = pares.find(p => p[0] === 'for')[1];
  return { va: ruta => para.endsWith('*') ? ruta.startsWith(para.slice(0, -1)) : ruta === para, cabeceras: Object.fromEntries(pares.filter(p => p[0] !== 'for')) };
});
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const port = Number(process.env.PORT || 4183);

createServer(async (req, res) => {
  let ruta = '/';
  try { ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { /* ruta mal escrita: 404 */ }
  const headers = Object.assign({}, ...reglas.filter(r => r.va(ruta)).map(r => r.cabeceras));
  try {
    const archivo = normalize(join(root, ruta.endsWith('/') ? ruta + 'index.html' : ruta));
    if (!archivo.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (!(await stat(archivo)).isFile()) throw 0;
    res.writeHead(200, { ...headers, 'Content-Type': TIPOS[extname(archivo)] || 'application/octet-stream' });
    res.end(await readFile(archivo));
  } catch { res.writeHead(404, headers); res.end('No encontrado'); }
}).listen(port, () => console.log(`Linky San Fernando en http://localhost:${port}`));
