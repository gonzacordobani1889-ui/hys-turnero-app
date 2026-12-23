// src/utils/xlsx.js
// Generador mínimo de libros .xlsx (Office Open XML) en el cliente, sin dependencias
// pesadas: arma las hojas con inline strings y las comprime con fflate.
// Se usa para exportar equipos, inspecciones, desvíos, trazabilidad, EPP y legajo a Excel.

import { zipSync, strToU8 } from 'fflate';

const escaparXml = (valor) =>
  String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    // Caracteres de control no admitidos en XML 1.0
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

const nombreColumna = (n) => {
  let s = '';
  let x = n;
  while (x > 0) {
    const m = (x - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
};

const celdaXml = (valor, ref) => {
  if (valor === null || valor === undefined || valor === '') {
    return `<c r="${ref}" t="inlineStr"><is><t></t></is></c>`;
  }
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return `<c r="${ref}"><v>${valor}</v></c>`;
  }
  if (typeof valor === 'boolean') {
    return `<c r="${ref}" t="b"><v>${valor ? 1 : 0}</v></c>`;
  }
  return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escaparXml(valor)}</t></is></c>`;
};

const hojaXml = (filas) => {
  const rows = filas
    .map((fila, r) => {
      const celdas = (fila || []).map((v, c) => celdaXml(v, `${nombreColumna(c + 1)}${r + 1}`)).join('');
      return `<row r="${r + 1}">${celdas}</row>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows}</sheetData></worksheet>`;
};

const limpiarNombreHoja = (nombre, indice) =>
  String(nombre || `Hoja${indice + 1}`)
    .replace(/[\\/?*[\]:]/g, ' ')
    .trim()
    .slice(0, 31) || `Hoja${indice + 1}`;

/**
 * Devuelve los bytes de un .xlsx con las hojas indicadas.
 * @param {{ nombre: string, filas: Array<Array<string|number|boolean|null|undefined>> }[]} hojas
 * @returns {Uint8Array}
 */
export function generarXlsxBytes(hojas = []) {
  const lista = (hojas.length > 0 ? hojas : [{ nombre: 'Datos', filas: [] }]).map((h, i) => ({
    nombre: limpiarNombreHoja(h.nombre, i),
    filas: h.filas || []
  }));
  // Los nombres de hoja deben ser únicos
  const usados = new Set();
  lista.forEach((h, i) => {
    let nombre = h.nombre;
    let n = 1;
    while (usados.has(nombre.toLowerCase())) {
      const sufijo = ` (${n})`;
      nombre = `${h.nombre.slice(0, 31 - sufijo.length)}${sufijo}`;
      n += 1;
    }
    usados.add(nombre.toLowerCase());
    lista[i] = { ...h, nombre };
  });

  const archivos = {};
  const overrides = lista
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('');

  archivos['[Content_Types].xml'] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${overrides}</Types>`);

  archivos['_rels/.rels'] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);

  archivos['xl/workbook.xml'] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${lista
    .map((h, i) => `<sheet name="${escaparXml(h.nombre)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
    .join('')}</sheets></workbook>`);

  archivos['xl/_rels/workbook.xml.rels'] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${lista
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join('')}</Relationships>`);

  lista.forEach((h, i) => {
    archivos[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(hojaXml(h.filas));
  });

  return zipSync(archivos, { level: 6 });
}

/** Descarga un .xlsx en el navegador. Devuelve el tamaño en bytes generado. */
export function descargarXlsx(nombreArchivo, hojas = []) {
  const bytes = generarXlsxBytes(hojas);
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(nombreArchivo || 'datos').toLowerCase().endsWith('.xlsx')
    ? nombreArchivo
    : `${nombreArchivo}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return bytes.length;
}
