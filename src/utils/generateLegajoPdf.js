// src/utils/generateLegajoPdf.js
// Generador de PDF oficial de Resumen de Legajo Digital (Gap Analysis + Vigencias).

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getPerfilProfesional } from './perfilProfesional';
import { calcularEstadoVigencia, calcularResumenCumplimiento } from './storageLegajo';

const LABEL_ESTADO = {
  vigente: 'VIGENTE',
  por_vencer: 'POR VENCER',
  vencido: 'VENCIDO',
  pendiente: 'EN REVISIÓN',
  faltante: 'FALTANTE'
};

const COLOR_ESTADO = {
  VIGENTE: [22, 101, 52],
  'POR VENCER': [180, 83, 9],
  VENCIDO: [185, 28, 28],
  'EN REVISIÓN': [29, 78, 216],
  FALTANTE: [100, 116, 139]
};

const formatearFecha = (iso) => {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  if (!a || !m || !d) return iso;
  return `${d}/${m}/${a}`;
};

export function generarResumenLegajoPDF({ obra, documentos }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const perfil = getPerfilProfesional();
  const resumen = calcularResumenCumplimiento(documentos);
  const fechaHoy = new Date().toLocaleDateString('es-AR');
  const codigo = `LEG-${Date.now().toString().slice(-6)}`;

  // Encabezado
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, 210, 27, 'F');
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 27, 210, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(perfil.nombre || 'Felipe René', 12, 9);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(perfil.titulo || 'Higiene y Seguridad en el Trabajo', 12, 14);
  const mat = [perfil.matricula ? `Mat.: ${perfil.matricula}` : null, perfil.localidad || null].filter(Boolean).join(' · ');
  if (mat) doc.text(mat, 12, 19);
  const cont = [perfil.email || null, perfil.telefono || null].filter(Boolean).join(' · ');
  if (cont) doc.text(cont, 12, 24);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('RESUMEN DE LEGAJO DIGITAL', 198, 10, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(`Código: ${codigo}`, 198, 16, { align: 'right' });
  doc.text(`Emisión: ${fechaHoy}`, 198, 22, { align: 'right' });

  // Datos de la obra / legajo
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(obra.nombre.toUpperCase(), 12, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  const infoObra = [
    obra.rubro ? `Rubro: ${obra.rubro.toUpperCase()}` : null,
    obra.cuit ? `CUIT: ${obra.cuit}` : null,
    obra.direccion ? `Domicilio: ${obra.direccion}` : null
  ].filter(Boolean).join('  ·  ');
  doc.text(infoObra || 'Legajo Digital de Seguridad e Higiene', 12, 41);

  // KPIs en fila
  const kpis = [
    { label: 'CUMPLIMIENTO', val: `${resumen.porcentaje}%`, color: [37, 99, 235] },
    { label: 'VIGENTES', val: String(resumen.vigentes), color: [22, 101, 52] },
    { label: 'POR VENCER', val: String(resumen.porVencer), color: [180, 83, 9] },
    { label: 'VENCIDOS', val: String(resumen.vencidos), color: [185, 28, 28] },
    { label: 'FALTANTES', val: String(resumen.faltantes), color: [100, 116, 139] }
  ];
  kpis.forEach((k, i) => {
    const x = 12 + i * 38;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(x, 46, 35, 14, 'FD');
    doc.setTextColor(...k.color);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(k.val, x + 17.5, 53.5, { align: 'center' });
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(6);
    doc.text(k.label, x + 17.5, 58, { align: 'center' });
  });

  // Tabla de documentos
  const body = documentos.map((d, i) => {
    const est = LABEL_ESTADO[calcularEstadoVigencia(d)] || 'FALTANTE';
    return [
      String(i + 1),
      d.categoria,
      `${d.nombre}${d.norma ? `\n(${d.norma})` : ''}`,
      est,
      formatearFecha(d.fechaVencimiento),
      d.responsable || '—'
    ];
  });

  autoTable(doc, {
    startY: 65,
    theme: 'grid',
    headStyles: { fillColor: [11, 31, 58], textColor: [255, 255, 255], fontSize: 7.2, fontStyle: 'bold' },
    styles: { fontSize: 6.7, cellPadding: 2, valign: 'middle', lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 28 },
      2: { cellWidth: 74 },
      3: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
      4: { cellWidth: 22, halign: 'center' },
      5: { cellWidth: 30 }
    },
    head: [['#', 'Categoría', 'Documento / Norma', 'Estado', 'Vencimiento', 'Responsable']],
    body,
    margin: { left: 12, right: 12 },
    didParseCell: (data) => {
      if (data.column.index === 3) {
        const rgb = COLOR_ESTADO[data.cell.raw];
        if (rgb) data.cell.styles.textColor = rgb;
      }
    }
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Legajo Digital · ${obra.nombre} · ${perfil.nombre}`, 12, pageHeight - 6);
  doc.text('Control de vigencias y documentación obligatoria', 198, pageHeight - 6, { align: 'right' });

  const slug = obra.nombre.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24);
  doc.save(`LEGAJO_${slug}_${codigo}.pdf`);
  return codigo;
}
