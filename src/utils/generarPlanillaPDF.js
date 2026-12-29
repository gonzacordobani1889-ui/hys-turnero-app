// src/utils/generarPlanillaPDF.js
// Generador genérico de PDF para las plantillas de la biblioteca de Planillas.
// Recibe la definición de la plantilla + lo completado por el usuario y arma el PDF.
// El encabezado muestra al emisor (personal o empresa) y NUNCA imprime email/teléfono
// salvo que `incluirContacto` sea true (decisión de privacidad).

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getPerfilProfesional, lineaMatricula } from './perfilProfesional.js';
import { dibujarEncabezadoProfesional } from './generatePlanillasPdf.js';
import { codigosBaseLegal } from '../data/normas.js';

const TITULOS_PDF = {
  'constancia-visita': 'CONSTANCIA DE VISITA HyS',
  'permiso-trabajo-seguro-61-23': 'PERMISO DE TRABAJO SEGURO',
  'checklist-silletas-61-23': 'CHECKLIST · SILLETAS',
  'checklist-andamios-colgantes-61-23': 'CHECKLIST · ANDAMIOS COLGANTES',
  'checklist-andamios-fijos-moviles-61-23': 'CHECKLIST · ANDAMIOS FIJOS/MÓVILES',
  'checklist-pemp-61-23': 'CHECKLIST · PEMP',
  'checklist-trabajos-en-postes-61-23': 'CHECKLIST · TRABAJOS EN POSTES',
  'checklist-sistemas-arresto-61-23': 'CHECKLIST · ARRESTO DE CAÍDAS',
  'medicion-iluminacion-84-12': 'MEDICIÓN DE ILUMINACIÓN',
  'medicion-ruido-85-12': 'MEDICIÓN DE RUIDO',
  'evaluacion-ergonomica-886-15': 'EVALUACIÓN ERGONÓMICA',
  'medicion-puesta-a-tierra-900-15': 'MEDICIÓN DE PUESTA A TIERRA',
  'checklist-excavaciones-503-14': 'CHECKLIST DE EXCAVACIONES'
};

const MARGEN = 14;
const ANCHO_UTIL = 182; // A4 210mm - 14 - 14

function formatearFecha(valor) {
  if (!valor) return '';
  const s = String(valor);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return s;
}

function colorResultado(valor) {
  const v = String(valor || '').toUpperCase();
  if (['APTO', 'CUMPLE', 'SÍ', 'SI', 'OK'].includes(v)) return [22, 101, 52];
  if (['NO APTO', 'NO CUMPLE', 'NO', 'NC'].includes(v)) return [185, 28, 28];
  if (v.startsWith('APTO CON')) return [180, 83, 9];
  if (['N/A', 'NO APLICA', '—', '-'].includes(v)) return [100, 116, 139];
  return [30, 41, 59];
}

function pintarResultado(data) {
  if (data.section === 'body' && data.column.index === 2) {
    const c = colorResultado(data.cell.raw);
    data.cell.styles.textColor = c;
    if (String(data.cell.raw || '').length && data.cell.raw !== '—') data.cell.styles.fontStyle = 'bold';
  }
}

function nuevaPaginaSiHaceFalta(doc, y, altoNecesario) {
  if (y + altoNecesario > 276) {
    doc.addPage();
    return 18;
  }
  return y;
}

function dibujarTituloSeccion(doc, titulo, y) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(titulo, MARGEN, y);
  return y + 2.6;
}

function dibujarTextoLibre(doc, texto, y) {
  const contenido = (texto || '').trim() || '—';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  const lineas = doc.splitTextToSize(contenido, ANCHO_UTIL);
  for (const linea of lineas) {
    if (y > 272) {
      doc.addPage();
      y = 18;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
    }
    doc.text(linea, MARGEN, y);
    y += 4.2;
  }
  return y + 2.5;
}

/**
 * Genera y descarga el PDF de una planilla completada.
 * @param {object} params
 * @param {object} params.plantilla definición de la plantilla (plantillasOficiales.js)
 * @param {object} params.datos valores de los campos generales { [campoId]: valor }
 * @param {object} params.respuestas respuestas de checklist { [seccionId]: string[] }
 * @param {object} params.checks marcas de checkboxGroup { [seccionId]: { [indice]: true } }
 * @param {object} params.textos textos libres { [seccionId]: string }
 * @param {object} params.tablas filas de tablas { [seccionId]: Array<object> }
 * @param {object} params.matrices valores de matriz { [seccionId]: { "grupo-item-columna": "MB" } }
 * @param {object} params.firmas firmas { [firmaId]: dataURL }
 * @param {string} params.modoEmisor 'personal' | 'empresa'
 * @param {boolean} params.incluirContacto true para imprimir email/teléfono
 * @param {object} params.perfil perfil/encabezado a usar (para reimprimir un registro guardado)
 * @param {string} params.codigo código fijo (para reimprimir un registro guardado)
 * @param {boolean} params.descargar si true, descarga el PDF automáticamente
 * @returns {{codigo:string, fechaTexto:string, archivo:string, blob:Blob}}
 */
export function generarPlanillaPDF({
  plantilla,
  datos = {},
  respuestas = {},
  checks = {},
  textos = {},
  tablas = {},
  matrices = {},
  firmas = {},
  modoEmisor = 'personal',
  incluirContacto = false,
  perfil: perfilParam = null,
  codigo: codigoParam = null,
  descargar = true
}) {
  const perfil = perfilParam || getPerfilProfesional();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fechaTexto = formatearFecha(datos.fecha) || new Date().toLocaleDateString('es-AR');
  const prefijo = plantilla.codigoPrefijo || 'PL';
  const codigo = codigoParam || `${prefijo}-${Date.now().toString().slice(-6)}`;
  const tituloPdf = TITULOS_PDF[plantilla.id] || plantilla.nombre.toUpperCase();

  dibujarEncabezadoProfesional(doc, tituloPdf, codigo, fechaTexto, {
    perfil,
    modo: modoEmisor,
    incluirContacto,
    empresa: {
      empresaNombre: perfil.empresaNombre,
      empresaCuit: perfil.empresaCuit,
      empresaDireccion: perfil.empresaDireccion,
      empresaLocalidad: perfil.empresaLocalidad
    }
  });

  // Etiqueta de tipo de documento + base legal
  const tipo = plantilla.tipo === 'oficial' ? 'PLANILLA OFICIAL' : 'MODELO DE GESTIÓN';
  const base = codigosBaseLegal(plantilla.baseLegal);
  const lineaBadge = `${tipo}${base ? `  ·  Base legal: ${base}` : ''}`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(37, 99, 235);
  const lineasBadge = doc.splitTextToSize(lineaBadge, ANCHO_UTIL);
  let y = 34;
  doc.text(lineasBadge, MARGEN, y);
  y += lineasBadge.length * 3.4 + 2.2;

  // Datos generales en filas de 2 pares etiqueta/valor
  const campos = plantilla.campos || [];
  const filasDatos = [];
  for (let i = 0; i < campos.length; i += 2) {
    const c1 = campos[i];
    const c2 = campos[i + 1];
    const v1 = c1 ? (c1.tipo === 'fecha' ? formatearFecha(datos[c1.id]) : datos[c1.id]) || '—' : '';
    const v2 = c2 ? (c2.tipo === 'fecha' ? formatearFecha(datos[c2.id]) : datos[c2.id]) || '—' : '';
    filasDatos.push([c1?.etiqueta || '', String(v1), c2?.etiqueta || '', String(v2)]);
  }
  if (filasDatos.length) {
    autoTable(doc, {
      startY: y,
      theme: 'grid',
      body: filasDatos,
      margin: { left: MARGEN, right: MARGEN },
      styles: {
        fontSize: 8,
        cellPadding: 1.6,
        lineColor: [203, 213, 225],
        textColor: [30, 41, 59],
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 36, fontStyle: 'bold', fillColor: [248, 250, 252] },
        1: { cellWidth: 53 },
        2: { cellWidth: 36, fontStyle: 'bold', fillColor: [248, 250, 252] },
        3: { cellWidth: 57 }
      }
    });
    y = doc.lastAutoTable.finalY + 4;
  }

  // Secciones
  for (const seccion of plantilla.secciones || []) {
    if (seccion.tipo === 'checklist') {
      y = nuevaPaginaSiHaceFalta(doc, y, 22);
      y = dibujarTituloSeccion(doc, seccion.titulo, y);
      const respuestasSeccion = respuestas[seccion.id] || [];
      const body = seccion.items.map((item, i) => [
        String(i + 1),
        item,
        respuestasSeccion[i] || '—'
      ]);
      autoTable(doc, {
        startY: y,
        head: [['#', 'Condición', 'Resultado']],
        body,
        margin: { left: MARGEN, right: MARGEN },
        theme: 'grid',
        styles: {
          fontSize: 7.3,
          cellPadding: 1.25,
          lineColor: [203, 213, 225],
          textColor: [30, 41, 59],
          overflow: 'linebreak'
        },
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 7.3 },
        columnStyles: {
          0: { cellWidth: 8, halign: 'center' },
          1: { cellWidth: 126 },
          2: { cellWidth: 48, halign: 'center', fontStyle: 'bold' }
        },
        didParseCell: pintarResultado
      });
      y = doc.lastAutoTable.finalY + 4;
    } else if (seccion.tipo === 'checkboxGroup') {
      y = nuevaPaginaSiHaceFalta(doc, y, 22);
      y = dibujarTituloSeccion(doc, seccion.titulo, y);
      const seleccion = checks[seccion.id] || {};
      const columnas = Math.max(2, Math.min(3, seccion.columnas || 2));
      const filas = [];
      for (let i = 0; i < seccion.items.length; i += columnas) {
        const fila = [];
        for (let j = 0; j < columnas; j += 1) {
          const idx = i + j;
          if (idx >= seccion.items.length) {
            fila.push('');
          } else {
            fila.push(`${seleccion[idx] ? '[X]' : '[ ]'} ${seccion.items[idx]}`);
          }
        }
        filas.push(fila);
      }
      const anchoCol = ANCHO_UTIL / columnas;
      const columnStyles = {};
      for (let j = 0; j < columnas; j += 1) columnStyles[j] = { cellWidth: anchoCol };
      autoTable(doc, {
        startY: y,
        theme: 'grid',
        body: filas,
        margin: { left: MARGEN, right: MARGEN },
        styles: {
          fontSize: 7.4,
          cellPadding: 1.4,
          lineColor: [226, 232, 240],
          textColor: [30, 41, 59],
          overflow: 'linebreak'
        },
        columnStyles
      });
      y = doc.lastAutoTable.finalY + 4;
    } else if (seccion.tipo === 'textarea') {
      // Reservar espacio para el título + al menos 2 líneas de texto (evita títulos huérfanos)
      y = nuevaPaginaSiHaceFalta(doc, y, 24);
      y = dibujarTituloSeccion(doc, seccion.etiqueta || seccion.titulo, y);
      y = dibujarTextoLibre(doc, textos[seccion.id], y);
    } else if (seccion.tipo === 'tabla') {
      y = nuevaPaginaSiHaceFalta(doc, y, 26);
      y = dibujarTituloSeccion(doc, seccion.titulo, y);
      const columnas = seccion.columnas || [];
      const filas = (tablas[seccion.id] || []).filter((fila) =>
        columnas.some((c) => !c.firmaPapel && String(fila[c.id] || '').trim())
      );
      if (!filas.length) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('(Sin registros)', MARGEN, y + 2);
        y += 7;
      } else {
        const body = filas.map((fila) =>
          columnas.map((c) => (c.firmaPapel ? '' : String(fila[c.id] || '')))
        );
        const columnStyles = {};
        const firmaCols = columnas.filter((c) => c.firmaPapel).length;
        const totalFirma = firmaCols * 34;
        const anchoTexto = (ANCHO_UTIL - totalFirma) / Math.max(1, columnas.length - firmaCols);
        columnas.forEach((c, i) => {
          columnStyles[i] = {
            cellWidth: c.firmaPapel ? 34 : anchoTexto,
            halign: c.firmaPapel ? 'center' : 'left'
          };
        });
        autoTable(doc, {
          startY: y,
          head: [columnas.map((c) => c.etiqueta)],
          body,
          margin: { left: MARGEN, right: MARGEN },
          theme: 'grid',
          styles: {
            fontSize: 7.6,
            cellPadding: 1.5,
            lineColor: [203, 213, 225],
            textColor: [30, 41, 59],
            overflow: 'linebreak'
          },
          headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 7.6 },
          columnStyles
        });
        y = doc.lastAutoTable.finalY + 4;
      }
    } else if (seccion.tipo === 'matriz') {
      const cols = seccion.columnasEquipo || 5;
      const valores = matrices[seccion.id] || {};
      for (const [gi, grupo] of (seccion.grupos || []).entries()) {
        y = nuevaPaginaSiHaceFalta(doc, y, 26);
        y = dibujarTituloSeccion(doc, `${seccion.titulo} — ${grupo.titulo}`, y);
        if (gi === 0) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7);
          doc.setTextColor(100, 116, 139);
          doc.text(
            `Resultado por punto: ${(seccion.opciones || []).join(' / ')}. Completar solo los equipos identificados.`,
            MARGEN,
            y + 1.5,
            { maxWidth: ANCHO_UTIL }
          );
          y += 5;
        }
        const head = [[
          'Punto de control',
          ...Array.from({ length: cols }, (_, c) => `Eq. ${c + 1}`)
        ]];
        const body = grupo.items.map((item, i) => [
          item,
          ...Array.from({ length: cols }, (_, c) => valores[`${gi}-${i}-${c}`] || '')
        ]);
        const columnStyles = { 0: { cellWidth: ANCHO_UTIL - cols * 18 } };
        for (let c = 0; c < cols; c += 1) {
          columnStyles[c + 1] = { cellWidth: 18, halign: 'center', fontStyle: 'bold' };
        }
        autoTable(doc, {
          startY: y,
          head,
          body,
          margin: { left: MARGEN, right: MARGEN },
          theme: 'grid',
          styles: {
            fontSize: 7.3,
            cellPadding: 1.25,
            lineColor: [203, 213, 225],
            textColor: [30, 41, 59],
            overflow: 'linebreak'
          },
          headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 7.3 },
          columnStyles
        });
        y = doc.lastAutoTable.finalY + 4;
      }
    }
  }

  // Firmas
  const bloquesFirma = plantilla.firmas || [];
  let yFin = y;
  if (bloquesFirma.length) {
    const altoFirma = 40;
    y = nuevaPaginaSiHaceFalta(doc, y, altoFirma + 8);
    y = dibujarTituloSeccion(doc, 'Firmas', y);
    const porFila = bloquesFirma.length === 1 ? 1 : 2;
    const anchoBloque = porFila === 1 ? 110 : 88;
    let yFila = y + 2;
    bloquesFirma.forEach((firma, i) => {
      const col = i % porFila;
      if (col === 0 && i > 0) {
        yFila += altoFirma + 4;
        if (yFila + altoFirma > 276) {
          doc.addPage();
          yFila = 18;
        }
      }
      const x = MARGEN + col * (anchoBloque + 6);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.rect(x, yFila, anchoBloque, 24);
      const img = firmas[firma.id];
      if (img) {
        try {
          doc.addImage(img, 'PNG', x + 4, yFila + 2, anchoBloque - 8, 20, undefined, 'FAST');
        } catch {
          /* si la imagen falla, dejamos el recuadro para firmar a mano */
        }
      } else {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text('Firma pendiente / en papel', x + anchoBloque / 2, yFila + 13, { align: 'center' });
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(30, 41, 59);
      const lineasEtiqueta = doc.splitTextToSize(firma.etiqueta || 'Firma', anchoBloque);
      doc.text(lineasEtiqueta[0] || 'Firma', x, yFila + 29);
      if (lineasEtiqueta[1]) doc.text(lineasEtiqueta[1], x, yFila + 32.5);

      // Aclaración automática cuando el firmante es conocido
      let aclaracion = '';
      if (firma.id === 'hys' || firma.aclaracion === 'perfil') {
        aclaracion = [perfil.nombre || null, lineaMatricula(perfil) || null].filter(Boolean).join(' · ');
      } else if (firma.id === 'empresa' && modoEmisor === 'empresa' && perfil.empresaNombre) {
        aclaracion = perfil.empresaNombre;
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(
        aclaracion ? `Aclaración: ${aclaracion}` : 'Aclaración: ______________________',
        x,
        yFila + 37,
        aclaracion ? { maxWidth: anchoBloque } : undefined
      );
    });
    yFin = yFila + altoFirma;
  }

  // Nota / base legal a continuación de las firmas (con salto de página si hace falta)
  if (plantilla.nota) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    const lineas = doc.splitTextToSize(`Nota: ${plantilla.nota}`, ANCHO_UTIL);
    const alto = lineas.length * 3.2;
    let yNota = yFin + 6;
    if (yNota + alto > 280) {
      doc.addPage();
      yNota = 20;
    }
    doc.setTextColor(100, 116, 139);
    doc.text(lineas, MARGEN, yNota);
  }

  // Pie en todas las páginas
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i += 1) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    const izq = `HyS Panel${perfil.nombre ? ` · ${perfil.nombre}` : ''}`;
    doc.text(izq, MARGEN, 290, { maxWidth: 78 });
    doc.text(`Página ${i} de ${total}`, 105, 290, { align: 'center' });
    doc.text('Documento generado digitalmente', 196, 290, { align: 'right' });
  }

  const archivo = `${codigo}.pdf`;
  const blob = doc.output('blob');
  if (descargar) doc.save(archivo);
  return { codigo, fechaTexto, archivo, blob };
}
