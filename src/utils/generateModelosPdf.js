// src/utils/generateModelosPdf.js
// Generadores de PDF para los documentos de gestión (check de herramientas, ATS, APR).

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getPerfilProfesional, lineaMatricula, contactoPerfil } from './perfilProfesional';

const COLOR_ESTADO = {
  CONFORME: [22, 101, 52],
  'NO CONFORME': [185, 28, 28],
  'NO APLICA': [100, 116, 139]
};

export function generarCheckHerramientasPDF({ herramienta, resultados, obra, responsable, observaciones }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fecha = new Date().toLocaleString('es-AR');
  const codigo = `CHK-${Date.now().toString().slice(-6)}`;

  // 1. Encabezado
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('CHECK PRE-USO DE HERRAMIENTA / EQUIPO', 14, 10);

  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.text('Seguridad e Higiene Laboral — Verificación previa a la utilización', 14, 18);

  doc.setFont('helvetica', 'bold');
  doc.text(`CÓDIGO: ${codigo}`, 155, 10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha/Hora: ${fecha}`, 140, 18);

  // 2. Datos generales
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`HERRAMIENTA: ${herramienta.nombre.toUpperCase()}`, 14, 32);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Obra / frente: ${obra || 'No especificada'}`, 14, 38);
  doc.text(`Responsable: ${responsable || 'No especificado'}`, 105, 38);

  // 3. Tabla de controles
  const filas = herramienta.checks.map((control, i) => [
    (i + 1).toString(),
    control,
    resultados[i] || 'SIN EVALUAR'
  ]);

  autoTable(doc, {
    startY: 43,
    theme: 'striped',
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
    styles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 138 },
      2: { cellWidth: 34, halign: 'center', fontStyle: 'bold' }
    },
    head: [['#', 'Control de verificación', 'Estado']],
    body: filas,
    margin: { left: 14, right: 14 },
    didParseCell: (data) => {
      if (data.column.index === 2) {
        const color = COLOR_ESTADO[data.cell.raw] || [15, 23, 42];
        data.cell.styles.textColor = color;
      }
    }
  });

  // 4. Observaciones y conclusión
  let y = doc.lastAutoTable.finalY + 8;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('OBSERVACIONES:', 14, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8.5);
  const obs = doc.splitTextToSize(observaciones || 'Sin observaciones.', 182);
  doc.text(obs, 14, y + 6);

  const tieneNoConforme = resultados.includes('NO CONFORME');
  const yConclusion = y + (obs.length > 1 ? 6 + obs.length * 4 : 14);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  if (tieneNoConforme) {
    doc.setTextColor(185, 28, 28);
    doc.text('RESULTADO: EQUIPO NO APTO PARA SU USO — NO UTILIZAR hasta subsanar las no conformidades.', 14, yConclusion);
  } else {
    doc.setTextColor(22, 101, 52);
    doc.text('RESULTADO: EQUIPO APTO PARA SU USO — Verificación conforme.', 14, yConclusion);
  }

  // 5. Firma responsable
  const yFirma = yConclusion + 12;
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, yFirma, 182, 26);
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text('FIRMA Y ACLARACIÓN DEL RESPONSABLE DEL CONTROL', 16, yFirma + 6);
  doc.text('El suscrito declara haber realizado la verificación pre-uso aquí registrada.', 16, yFirma + 12);

  const nombreArchivo = `CHECK_${herramienta.id.toUpperCase()}_${Date.now()}.pdf`;
  doc.save(nombreArchivo);
  return codigo;
}

export function nivelRiesgo(probabilidad, consecuencia) {
  const v = (Number(probabilidad) || 1) * (Number(consecuencia) || 1);
  if (v <= 4) return 'BAJO';
  if (v <= 9) return 'MEDIO';
  if (v <= 12) return 'ALTO';
  return 'CRÍTICO';
}

const NIVEL_RGB = {
  BAJO: [22, 101, 52],
  MEDIO: [180, 83, 9],
  ALTO: [194, 65, 12],
  'CRÍTICO': [185, 28, 28]
};

export function generarATSPDF({ obra, tarea, responsable, filas, signatureDataUrl }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fecha = new Date().toLocaleString('es-AR');
  const codigo = `ATS-${Date.now().toString().slice(-6)}`;

  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('ANÁLISIS DE TRABAJO SEGURO (ATS)', 14, 10);
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.text('Análisis paso a paso de la tarea: peligros asociados y medidas de control', 14, 18);
  doc.setFont('helvetica', 'bold');
  doc.text(`CÓDIGO: ${codigo}`, 155, 10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha/Hora: ${fecha}`, 140, 18);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`TAREA ANALIZADA: ${(tarea || '').toUpperCase()}`, 14, 32);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Obra / frente: ${obra || 'No especificada'}`, 14, 38);
  doc.text(`Responsable del análisis: ${responsable || 'No especificado'}`, 105, 38);

  const body = filas.map((f, i) => [String(i + 1), f.paso || '', f.peligros || '', f.controles || '']);
  autoTable(doc, {
    startY: 43,
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2, valign: 'top' },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 55 },
      2: { cellWidth: 58 },
      3: { cellWidth: 59 }
    },
    head: [['#', 'Paso de la tarea', 'Peligro asociado', 'Medidas de control']],
    body,
    margin: { left: 14, right: 14 }
  });

  const yFirma = doc.lastAutoTable.finalY + 10;
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, yFirma, 182, 30);
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text('FIRMA Y ACLARACIÓN DEL RESPONSABLE DEL ANÁLISIS', 16, yFirma + 5);
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, 'PNG', 20, yFirma + 8, 70, 20);
    } catch {
      doc.text('(Firma digital registrada)', 22, yFirma + 18);
    }
  }
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('HABILITACIÓN OPERATIVA OTORGADA', 110, yFirma + 14);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`Registro Digital N° ${codigo}`, 110, yFirma + 20);

  doc.save(`ATS_${Date.now()}.pdf`);
  return codigo;
}

export function generarAPRPDF({ obra, actividad, responsable, filas, signatureDataUrl }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fecha = new Date().toLocaleString('es-AR');
  const codigo = `APR-${Date.now().toString().slice(-6)}`;

  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 24, 'F');
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('ANÁLISIS DE RIESGOS (APR)', 14, 10);
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.text('Evaluación de probabilidad y consecuencia — matriz de riesgo', 14, 18);
  doc.setFont('helvetica', 'bold');
  doc.text(`CÓDIGO: ${codigo}`, 155, 10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha/Hora: ${fecha}`, 140, 18);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`ACTIVIDAD ANALIZADA: ${(actividad || '').toUpperCase()}`, 14, 32);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Obra / frente: ${obra || 'No especificada'}`, 14, 38);
  doc.text(`Responsable: ${responsable || 'No especificado'}`, 105, 38);

  const body = filas.map((f, i) => {
    const nivel = nivelRiesgo(f.probabilidad, f.consecuencia);
    return [
      String(i + 1),
      f.peligro || '',
      String(f.probabilidad || 1),
      String(f.consecuencia || 1),
      nivel,
      f.medidas || ''
    ];
  });

  autoTable(doc, {
    startY: 43,
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2, valign: 'top' },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 50 },
      2: { cellWidth: 12, halign: 'center' },
      3: { cellWidth: 12, halign: 'center' },
      4: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
      5: { cellWidth: 80 }
    },
    head: [['#', 'Peligro / riesgo', 'P', 'C', 'Nivel', 'Medidas preventivas']],
    body,
    margin: { left: 14, right: 14 },
    didParseCell: (data) => {
      if (data.column.index === 4) {
        data.cell.styles.textColor = NIVEL_RGB[data.cell.raw] || [15, 23, 42];
      }
    }
  });

  const yFirma = doc.lastAutoTable.finalY + 10;
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, yFirma, 182, 30);
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text('FIRMA Y ACLARACIÓN DEL RESPONSABLE DE LA EVALUACIÓN', 16, yFirma + 5);
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, 'PNG', 20, yFirma + 8, 70, 20);
    } catch {
      doc.text('(Firma digital registrada)', 22, yFirma + 18);
    }
  }
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('HABILITACIÓN OPERATIVA OTORGADA', 110, yFirma + 14);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`Registro Digital N° ${codigo}`, 110, yFirma + 20);

  doc.save(`APR_${Date.now()}.pdf`);
  return codigo;
}

export function generarCapacitacionPDF({
  capacitacion,
  instructor,
  empresa,
  direccion,
  fechaCap,
  duracion,
  metodo,
  participantes,
  signatureDataUrl
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const perfil = getPerfilProfesional();
  const fecha = fechaCap || new Date().toLocaleDateString('es-AR');
  const codigo = `CAP-${Date.now().toString().slice(-6)}`;

  // 1. Encabezado con perfil profesional (Felipe René)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 26, 'F');
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 26, 210, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(perfil.nombre || 'Felipe René', 14, 9);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(perfil.titulo || 'Higiene y Seguridad en el Trabajo', 14, 14);
  const sub = [lineaMatricula(perfil) || null, perfil.localidad || null].filter(Boolean).join(' · ');
  if (sub) doc.text(sub, 14, 19);
  const contacto = contactoPerfil(perfil);
  if (contacto) doc.text(contacto, 14, 24, { maxWidth: 110 });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('CAPACITACIÓN EN HIGIENE Y SEGURIDAD', 196, 10, { align: 'right' });
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`Código: ${codigo}`, 196, 16, { align: 'right' });
  doc.text(`Fecha: ${fecha}`, 196, 22, { align: 'right' });

  // 2. Cuadro de datos (formato constancia Ley 19.587)
  autoTable(doc, {
    startY: 31,
    theme: 'grid',
    styles: { fontSize: 8.2, cellPadding: 2, lineColor: [203, 213, 225] },
    columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold', fillColor: [248, 250, 252] }, 1: { cellWidth: 136 } },
    body: [
      ['Razón Social / Empresa:', empresa || 'No especificada'],
      ['Dirección / Obra:', direccion || 'No especificada'],
      ['Fecha de capacitación:', fecha],
      ['Duración:', duracion || capacitacion.duracion],
      ['Método utilizado:', metodo || 'Explicación oral y entrega de material informativo/folletos'],
      ['Instructor / Responsable:', instructor || perfil.nombre || 'No especificado']
    ],
    margin: { left: 14, right: 14 }
  });

  // Leyenda legal Ley 19.587 Art. 10° Inc. D
  let yLegal = doc.lastAutoTable.finalY + 5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(51, 65, 85);
  const textoLegal = doc.splitTextToSize(
    'Los firmantes han sido designados por el empleador para recibir capacitación, dejando constancia de su cumplimiento, según el Art. 10°, Inc. D, de la Ley 19.587, declarando haber comprendido el contenido y el alcance del temario desarrollado.',
    182
  );
  doc.text(textoLegal, 14, yLegal);

  // 3. Temario y objetivo
  let yTemario = yLegal + textoLegal.length * 4 + 3;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`TEMARIO — ${capacitacion.titulo.toUpperCase()}`, 14, yTemario);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  let y = yTemario + 5;
  capacitacion.contenidos.forEach((c) => {
    doc.text(`•  ${c}`, 16, y);
    y += 4.2;
  });

  // 4. Planilla de asistencia
  const body = participantes.map((p, i) => [String(i + 1), p.nombre || '', p.dni || '', '']);
  autoTable(doc, {
    startY: y + 4,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
    styles: { fontSize: 8.2, minCellHeight: 8 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 90 },
      2: { cellWidth: 38, halign: 'center' },
      3: { cellWidth: 44, halign: 'center' }
    },
    head: [['#', 'Participantes', 'D.N.I. N°', 'Firma']],
    body,
    margin: { left: 14, right: 14 }
  });

  // 5. Firma del instructor
  const yFirma = doc.lastAutoTable.finalY + 8;
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, yFirma, 182, 28);
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text('FIRMA Y ACLARACIÓN DEL INSTRUCTOR / RESPONSABLE HYS', 16, yFirma + 5);
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, 'PNG', 20, yFirma + 7, 70, 19);
    } catch {
      doc.text('(Firma digital registrada)', 22, yFirma + 17);
    }
  }
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('CONSTANCIA EMITIDA', 114, yFirma + 13);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`Registro Digital N° ${codigo} · ${perfil.nombre}`, 114, yFirma + 19);

  doc.save(`CAPACITACION_${capacitacion.id.toUpperCase()}_${codigo}.pdf`);
  return codigo;
}
