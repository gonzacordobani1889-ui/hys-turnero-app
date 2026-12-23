// src/utils/generateEppPdf.js
// Constancia PDF de entrega de EPP con firma del trabajador (Res. SRT 299/11).

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getPerfilProfesional } from './perfilProfesional';
import { dibujarEncabezadoProfesional, dibujarPie } from './generatePlanillasPdf';

export function generarEntregaEppPDF(entrega) {
  if (!entrega) return null;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const codigo = entrega.id || `EPP-${Date.now().toString().slice(-6)}`;
  const fecha = entrega.fecha || new Date().toLocaleDateString('es-AR');
  const perfil = getPerfilProfesional();
  const cabecera = dibujarEncabezadoProfesional(doc, 'CONSTANCIA DE ENTREGA DE EPP', codigo, fecha);
  const t = entrega.trabajador || {};

  autoTable(doc, {
    startY: 33,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.1, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 44, fontStyle: 'bold', fillColor: [248, 250, 252] },
      1: { cellWidth: 142 }
    },
    body: [
      ['Razón social / empresa', entrega.empresa || 'No especificada'],
      ['Dirección / obra', entrega.direccion || 'No especificada'],
      ['Trabajador', t.nombre || ''],
      ['DNI', t.dni || ''],
      ['Puesto / tarea', t.puesto || 'No especificado'],
      ['Fecha de entrega', fecha],
      ['Entregado por', entrega.entregadoPor || '']
    ],
    margin: { left: 12, right: 12 }
  });

  // Texto legal (Ley 19.587 / Res. SRT 299/11)
  let y = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.6);
  doc.setTextColor(51, 65, 85);
  const legal = doc.splitTextToSize(
    'Se hace entrega de los Elementos de Protección Personal detallados, conforme a la Ley 19.587 de Higiene y Seguridad en el Trabajo y a la Resolución SRT 299/11. El trabajador declara haber recibido la instrucción sobre el uso, conservación, limitaciones y mantenimiento de los EPP, y se compromete a utilizarlos correctamente, cuidarlos, comunicar su deterioro o pérdida y no modificarlos. La empresa se compromete a reponerlos cuando corresponda.',
    186
  );
  doc.text(legal, 12, y);
  y += legal.length * 3.7 + 4;

  // Detalle de EPP entregados
  const items = entrega.items || [];
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7.8, fontStyle: 'bold' },
    styles: { fontSize: 7.4, cellPadding: 2, valign: 'top', lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 78 },
      2: { cellWidth: 34 },
      3: { cellWidth: 40 },
      4: { cellWidth: 25 }
    },
    head: [['#', 'Elemento de Protección Personal', 'Categoría', 'Norma / referencia', 'Observación']],
    body: items.length
      ? items.map((it, i) => [String(i + 1), it.nombre || '', it.categoria || '', it.norma || '', it.observacion || ''])
      : [['—', 'Sin ítems detallados', '', '', '']],
    margin: { left: 12, right: 12 }
  });

  y = doc.lastAutoTable.finalY + 6;
  if (entrega.observaciones) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('OBSERVACIONES:', 12, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    const obs = doc.splitTextToSize(entrega.observaciones, 186);
    doc.text(obs.slice(0, 5), 12, y + 4.5);
    y += Math.max(12, 5 + obs.slice(0, 5).length * 3.8);
  }

  // Firmas
  if (y + 50 > 282) {
    doc.addPage();
    y = 20;
  }
  doc.setDrawColor(148, 163, 184);
  doc.rect(12, y, 92, 38);
  doc.rect(110, y, 88, 38);
  if (entrega.firma) {
    try {
      doc.addImage(entrega.firma, 'PNG', 18, y + 4, 80, 25);
    } catch {
      /* noop */
    }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.3);
  doc.setTextColor(51, 65, 85);
  doc.text('FIRMA DEL TRABAJADOR', 58, y + 32, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(`${t.nombre || ''}${t.dni ? ` · DNI ${t.dni}` : ''}`, 58, y + 36, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.3);
  doc.text('ENTREGADO POR', 154, y + 32, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(`${entrega.entregadoPor || ''} · ${cabecera.titulo || perfil.titulo || ''}`, 154, y + 36, { align: 'center' });

  dibujarPie(doc, perfil, `Constancia de Entrega de EPP · ${codigo} · ${t.nombre || ''}`);
  doc.save(`ENTREGA_EPP_${codigo}.pdf`);
  return codigo;
}
