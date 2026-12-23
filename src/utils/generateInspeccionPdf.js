// src/utils/generateInspeccionPdf.js
// Informe PDF de una inspección de equipo (checklist + no conformidades + desvíos + firma).

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getPerfilProfesional } from './perfilProfesional';
import { dibujarEncabezadoProfesional, dibujarPie } from './generatePlanillasPdf';
import { nombreTipoEquipo } from '../data/equipos';

const formatearFecha = (iso) => {
  if (!iso) return '—';
  const [a, m, d] = String(iso).split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
};

const COLOR_ESTADO = {
  CONFORME: [22, 101, 52],
  'NO CONFORME': [185, 28, 28],
  'N/A': [100, 116, 139]
};

export function generarInformeInspeccionPDF({ inspeccion, desvios = [], equipo = null }) {
  if (!inspeccion) return null;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const codigo = inspeccion.id || `INSP-${Date.now().toString().slice(-6)}`;
  const fecha = inspeccion.fecha || new Date().toLocaleDateString('es-AR');
  const perfil = dibujarEncabezadoProfesional(doc, 'INFORME DE INSPECCIÓN DE EQUIPO', codigo, fecha);
  const porId = Object.fromEntries((desvios || []).map((d) => [d.id, d]));
  const noConformes = (inspeccion.items || []).filter((i) => i.estado === 'NO CONFORME');

  // Datos generales
  autoTable(doc, {
    startY: 33,
    theme: 'grid',
    styles: { fontSize: 7.6, cellPadding: 2, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 40, fontStyle: 'bold', fillColor: [248, 250, 252] },
      1: { cellWidth: 146 }
    },
    body: [
      ['Equipo', `${inspeccion.equipoNombre || ''} (${inspeccion.equipoCodigo || ''})`],
      ['Tipo', equipo ? nombreTipoEquipo(equipo.tipo) : ''],
      ['Ubicación / obra', [equipo?.ubicacion, equipo?.obra].filter(Boolean).join(' · ') || 'No especificada'],
      ['Inspector / técnico', inspeccion.inspector || ''],
      ['Fecha y hora', `${inspeccion.fecha || ''} ${inspeccion.hora || ''}`.trim()],
      ['Resultado', `${inspeccion.resultado || ''} · ${(inspeccion.items || []).length} ítems · ${noConformes.length} no conforme${noConformes.length === 1 ? '' : 's'}`]
    ],
    margin: { left: 12, right: 12 }
  });

  // Checklist
  const body = (inspeccion.items || []).map((it, idx) => {
    const d = it.desvioId ? porId[it.desvioId] : null;
    const detalle =
      it.estado === 'NO CONFORME'
        ? [
            d?.observacion || '',
            d
              ? `Resp.: ${d.responsable || '—'} · Límite: ${formatearFecha(d.fechaLimite)} · Riesgo: ${d.riesgo || 'Medio'} · Desvío: ${d.id}`
              : it.desvioId
                ? `Desvío: ${it.desvioId}`
                : ''
          ]
            .filter(Boolean)
            .join('\n')
        : '';
    return [String(idx + 1), it.texto || '', it.estado || '', detalle];
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 4,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7.4, fontStyle: 'bold' },
    styles: { fontSize: 6.9, cellPadding: 1.8, valign: 'top', lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 102 },
      2: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
      3: { cellWidth: 54 }
    },
    head: [['#', 'Ítem verificado', 'Resultado', 'Detalle del hallazgo / desvío']],
    body,
    margin: { left: 12, right: 12 },
    didParseCell: (data) => {
      if (data.column.index === 2 && data.section === 'body') {
        const color = COLOR_ESTADO[data.cell.raw];
        if (color) data.cell.styles.textColor = color;
      }
    }
  });

  // Observaciones generales
  let y = doc.lastAutoTable.finalY + 6;
  if (inspeccion.observaciones) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('OBSERVACIONES GENERALES:', 12, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    const lineas = doc.splitTextToSize(inspeccion.observaciones, 186);
    doc.text(lineas.slice(0, 6), 12, y + 4.5);
    y += Math.max(12, 5 + lineas.slice(0, 6).length * 3.8);
  }

  // Firma del inspector
  if (y + 48 > 282) {
    doc.addPage();
    y = 20;
  }
  doc.setDrawColor(148, 163, 184);
  doc.rect(12, y, 92, 36);
  doc.rect(110, y, 88, 36);
  if (inspeccion.firma) {
    try {
      doc.addImage(inspeccion.firma, 'PNG', 18, y + 4, 80, 24);
    } catch {
      /* noop */
    }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(51, 65, 85);
  doc.text('FIRMA DEL INSPECTOR / TÉCNICO', 58, y + 31, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(inspeccion.inspector || '', 58, y + 34.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.text('RESPONSABLE DEL EQUIPO / ÁREA', 154, y + 31, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Recibido / notificado', 154, y + 35, { align: 'center' });

  dibujarPie(doc, perfil, `Informe de Inspección · ${codigo} · ${inspeccion.equipoNombre || ''} · ${perfil.nombre}`);
  doc.save(`INSPECCION_${codigo}_${inspeccion.equipoCodigo || 'EQ'}.pdf`);
  return codigo;
}
