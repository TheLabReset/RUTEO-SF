// Lee un .xlsx con el mismo SheetJS que usa la página.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

export async function fuenteSheetJS() {
  const local = new URL('../../public/vendor/xlsx.full.min.js', import.meta.url);
  return readFile(existsSync(local) ? local : process.env.SHEETJS_MIN, 'utf8');
}

export async function leerExcel(datos) {
  const caja = vm.createContext({ console, Uint8Array, ArrayBuffer, Buffer });
  vm.runInContext(await fuenteSheetJS(), caja);
  const { read, utils } = caja.XLSX;
  const wb = read(datos, { type: 'buffer', cellStyles: true });
  const hojas = wb.SheetNames.map(nombre => ({
    nombre,
    filas: utils.sheet_to_json(wb.Sheets[nombre], { header: 1, raw: true }),
    anchos: (wb.Sheets[nombre]['!cols'] || []).map(c => Math.round(c.width * 100) / 100),
  }));
  return JSON.parse(JSON.stringify({ hojas }));
}
