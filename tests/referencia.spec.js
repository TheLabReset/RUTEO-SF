// La regla máxima: para la misma entrada, el mismo link, letra por letra.
// links.json salió de la herramienta original (tests/referencia/generar.mjs).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { preparar, abrir, generar } from './referencia/conducir.mjs';

const leer = n => readFileSync(new URL(`./referencia/${n}`, import.meta.url), 'utf8');
const { links, rechazos } = JSON.parse(leer('links.json'));
const config = JSON.stringify(JSON.parse(leer('config.json')));
const PARTES = 8;

test.describe.configure({ timeout: 300_000 });

const correr = async (context, baseURL, casos) => {
  const page = await preparar(context), distintos = [];
  for (const c of casos) {
    await abrir(page, baseURL, c.config ? { utmGeneratorConfig: config } : {});
    const sale = await generar(page, c);
    const debe = Object.fromEntries(['limpio', 'avisos', 'bloqueo', 'salida', 'guardado'].filter(k => k in c).map(k => [k, c[k]]));
    try { expect(sale).toEqual(debe); } catch { distintos.push({ id: c.id, grupo: c.grupo, entrada: c.entrada, debe, sale }); }
  }
  return distintos;
};

for (let p = 0; p < PARTES; p++) {
  test(`links de la referencia, parte ${p + 1} de ${PARTES}`, async ({ context, baseURL }) => {
    const casos = links.filter((_, i) => i % PARTES === p);
    expect(casos.length).toBeGreaterThan(100);
    const mal = await correr(context, baseURL, casos);
    expect(mal.slice(0, 3), `${mal.length} de ${casos.length} distintos`).toEqual([]);
  });
}

test('lo que no se convierte en link sigue sin convertirse, con el mismo aviso', async ({ context, baseURL }) => {
  expect(await correr(context, baseURL, rechazos)).toEqual([]);
});
