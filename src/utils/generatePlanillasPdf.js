// src/utils/generatePlanillasPdf.js
// Generadores de PDF oficiales con encabezado personalizable del profesional (Felipe René):
//   - Constancia de Visita en HyS (26 ítems en 2 columnas)
//   - Control de Contratistas (Res. 35/98, 51/97, 319/99 y 61/23 — 18 ítems x hasta 4 contratistas)
//   - Permiso Diario de Trabajo (Altura Res. SRT 61/23 y demás categorías críticas)

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  getPerfilProfesional,
  lineaMatricula,
  contactoPerfil,
  hayEmpresaEmisora
} from './perfilProfesional.js';

// Encabezado de PDF. Opciones (todas opcionales, para no romper los generadores existentes):
//  - perfil: perfil a usar (por defecto, el guardado en el dispositivo)
//  - modo: 'personal' (por defecto) | 'empresa' (empresa emisora + profesional responsable)
//  - incluirContacto: true/false; si no se pasa, usa perfil.mostrarContacto (por defecto false)
//  - empresa: { nombre, cuit, direccion, localidad } para modo empresa
export function dibujarEncabezadoProfesional(doc, tituloDoc, codigo, fechaTexto, opciones = {}) {
  const perfil = opciones.perfil || getPerfilProfesional();
  const pageWidth = doc.internal.pageSize.getWidth();
  const modo = opciones.modo || 'personal';
  const incluirContacto =
    opciones.incluirContacto === undefined ? !!perfil.mostrarContacto : !!opciones.incluirContacto;
  const empresa = { ...perfil, ...(opciones.empresa || {}) };
  const usarEmpresa = modo === 'empresa' && hayEmpresaEmisora(empresa);

  // Banda izquierda (datos del emisor) + banda derecha (título del documento)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 27, 'F');

  // Franja de acento azul
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 27, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  const lineaContacto = contactoPerfil(perfil, incluirContacto);

  if (usarEmpresa) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.text((empresa.empresaNombre || '').toUpperCase(), 12, 9, { maxWidth: pageWidth / 2 - 12 });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);
    const lineaEmpresa = [
      'Servicio de Higiene y Seguridad',
      empresa.empresaCuit ? `CUIT ${empresa.empresaCuit}` : null
    ]
      .filter(Boolean)
      .join(' · ');
    doc.text(lineaEmpresa, 12, 14);

    const lineaProf = [perfil.nombre || null, lineaMatricula(perfil) || null]
      .filter(Boolean)
      .join(' · ');
    if (lineaProf) doc.text(lineaProf, 12, 19, { maxWidth: pageWidth / 2 - 8 });
    if (lineaContacto) doc.text(lineaContacto, 12, 24, { maxWidth: pageWidth / 2 - 8 });
  } else {
    // Izquierda: profesional
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.text(perfil.nombre || 'Felipe René', 12, 9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);
    doc.text(perfil.titulo || 'Higiene y Seguridad en el Trabajo', 12, 14);

    const lineaMat = [lineaMatricula(perfil) || null, perfil.localidad || null]
      .filter(Boolean)
      .join(' · ');
    if (lineaMat) doc.text(lineaMat, 12, 19);

    if (lineaContacto) doc.text(lineaContacto, 12, 24);
  }

  // Derecha: título + código + fecha
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(tituloDoc.length > 30 ? 9 : 10.5);
  doc.text(tituloDoc, pageWidth - 12, 10, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(`Código: ${codigo}`, pageWidth - 12, 16, { align: 'right' });
  doc.text(`Fecha: ${fechaTexto}`, pageWidth - 12, 22, { align: 'right' });

  return perfil;
}

export function dibujarPie(doc, perfil, textoExtra) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  const izq = textoExtra || `${perfil.nombre} — ${perfil.leyendaPie || 'Higiene y Seguridad'}`;
  doc.text(izq, 12, pageHeight - 6);
  doc.text('Documento generado digitalmente', pageWidth - 12, pageHeight - 6, { align: 'right' });
}

function pintarEstado(data, colIndices) {
  if (!colIndices.includes(data.column.index)) return;
  const val = String(data.cell.raw || '').toUpperCase();
  if (val === 'C' || val === 'OK' || val === 'CUMPLE') {
    data.cell.styles.textColor = [22, 101, 52];
    data.cell.styles.fontStyle = 'bold';
  } else if (val === 'X' || val === 'NC' || val === 'NO CUMPLE' || val === 'INCUMPLE') {
    data.cell.styles.textColor = [185, 28, 28];
    data.cell.styles.fontStyle = 'bold';
  } else if (val === 'N/A' || val === '---') {
    data.cell.styles.textColor = [100, 116, 139];
  }
}

export function generarConstanciaVisitaPDF({
  empresa,
  domicilio,
  fecha,
  itemsDoc,
  resultadosDoc,
  itemsCond,
  resultadosCond,
  recomendaciones,
  firmaEmpresa,
  firmaHys
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fechaTexto = fecha || new Date().toLocaleDateString('es-AR');
  const codigo = `VIS-${Date.now().toString().slice(-6)}`;
  const perfil = dibujarEncabezadoProfesional(doc, 'CONSTANCIA DE VISITA EN HYS', codigo, fechaTexto);

  // Datos de la empresa
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('EMPRESA / RAZÓN SOCIAL:', 12, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(empresa || 'Sin especificar', 60, 35);

  doc.setFont('helvetica', 'bold');
  doc.text('DOMICILIO:', 12, 41);
  doc.setFont('helvetica', 'normal');
  doc.text(domicilio || 'Sin especificar', 36, 41);

  doc.setFont('helvetica', 'bold');
  doc.text('FECHA DE VISITA:', 142, 41);
  doc.setFont('helvetica', 'normal');
  doc.text(fechaTexto, 174, 41);

  // Tabla unificada en 2 bloques paralelos (Documentación 1-13 | Condiciones 14-26)
  const totalFilas = Math.max(itemsDoc.length, itemsCond.length);
  const body = [];
  for (let i = 0; i < totalFilas; i++) {
    body.push([
      itemsDoc[i] ? `${i + 1}. ${itemsDoc[i]}` : '',
      resultadosDoc[i] === 'CUMPLE' ? 'Cumple' : resultadosDoc[i] === 'NO CUMPLE' ? 'No cumple' : 'N/A',
      itemsCond[i] ? `${i + 14}. ${itemsCond[i]}` : '',
      resultadosCond[i] === 'CUMPLE' ? 'Cumple' : resultadosCond[i] === 'NO CUMPLE' ? 'No cumple' : 'N/A'
    ]);
  }

  autoTable(doc, {
    startY: 46,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: 'bold',
      halign: 'center'
    },
    styles: { fontSize: 6.9, cellPadding: 2, valign: 'middle', lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 71 },
      1: { cellWidth: 22, halign: 'center' },
      2: { cellWidth: 71 },
      3: { cellWidth: 22, halign: 'center' }
    },
    head: [['Documentación (1–13)', 'Estado', 'Condiciones de HyS (14–26)', 'Estado']],
    body,
    margin: { left: 12, right: 12 },
    didParseCell: (data) => pintarEstado(data, [1, 3])
  });

  // Recomendaciones
  let y = doc.lastAutoTable.finalY + 6;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(12, y, 186, 40, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('RECOMENDACIONES Y OBSERVACIONES:', 15, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  const textoRec = doc.splitTextToSize(recomendaciones?.trim() || 'Sin observaciones adicionales.', 180);
  doc.text(textoRec.slice(0, 8), 15, y + 12);

  // Firmas (Empresa + HyS)
  const yFirma = y + 48;
  doc.setDrawColor(148, 163, 184);
  doc.rect(12, yFirma, 88, 32);
  doc.rect(110, yFirma, 88, 32);

  if (firmaEmpresa) {
    try { doc.addImage(firmaEmpresa, 'PNG', 22, yFirma + 3, 68, 20); } catch { /* noop */ }
  }
  if (firmaHys) {
    try { doc.addImage(firmaHys, 'PNG', 120, yFirma + 3, 68, 20); } catch { /* noop */ }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text('FIRMA DE LA EMPRESA', 56, yFirma + 29, { align: 'center' });
  doc.text(`FIRMA DE HYS — ${perfil.nombre.toUpperCase()}`, 154, yFirma + 29, { align: 'center' });

  dibujarPie(doc, perfil, `Constancia de Visita HyS · ${codigo} · ${perfil.nombre}`);
  doc.save(`CONSTANCIA_VISITA_${codigo}.pdf`);
  return codigo;
}

export function generarControlContratistasPDF({
  obra,
  contratistas,
  items,
  evaluaciones,
  observaciones,
  firmaAsesor,
  firmaResponsable
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fechaTexto = obra.fecha || new Date().toLocaleDateString('es-AR');
  const codigo = `CC-${Date.now().toString().slice(-6)}`;
  const perfil = dibujarEncabezadoProfesional(
    doc,
    'CONTROL DE CONTRATISTAS · RES. 35/98, 51/97, 319/99, 61/23',
    codigo,
    fechaTexto
  );

  // Datos de la obra
  autoTable(doc, {
    startY: 32,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.8, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 112 },
      1: { cellWidth: 74 }
    },
    body: [
      [`RAZÓN SOCIAL: ${obra.razonSocial || ''}`, `CUIT: ${obra.cuit || ''}`],
      [`DOMICILIO DE OBRA: ${obra.domicilio || ''}`, `LOCALIDAD: ${obra.localidad || ''}`],
      [`TELÉFONO: ${obra.telefono || ''}`, `FECHA: ${fechaTexto}`]
    ],
    margin: { left: 12, right: 12 }
  });

  // Tabla de contratistas (A, B, C, D)
  const letras = ['A', 'B', 'C', 'D'];
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 3,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 7.3, halign: 'center' },
    styles: { fontSize: 7, cellPadding: 1.6, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 69 },
      2: { cellWidth: 48 },
      3: { cellWidth: 60 }
    },
    head: [['', 'Contratista / Cant. Personal', 'Rubro', 'ART - N° Cto. / Seguros AP']],
    body: letras.map((letra, idx) => {
      const c = contratistas[idx] || {};
      return [letra, c.nombre ? `${c.nombre}${c.cantPersonal ? ` (${c.cantPersonal} op.)` : ''}` : '', c.rubro || '', c.artSeguro || ''];
    }),
    margin: { left: 12, right: 12 }
  });

  // 18 ítems x A, B, C, D
  const simbolo = (v) => (v === 'CUMPLE' ? 'OK' : v === 'INCUMPLE' ? 'X' : '---');
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 3,
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], fontSize: 7, halign: 'center' },
    styles: { fontSize: 6.7, cellPadding: 1.45, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 126 },
      2: { cellWidth: 13, halign: 'center' },
      3: { cellWidth: 13, halign: 'center' },
      4: { cellWidth: 13, halign: 'center' },
      5: { cellWidth: 13, halign: 'center' }
    },
    head: [['#', 'Ítem a verificar (OK = Cumple · X = Incumplimiento · --- = No aplica)', 'A', 'B', 'C', 'D']],
    body: items.map((texto, i) => [
      String(i + 1),
      texto,
      simbolo(evaluaciones[i]?.[0]),
      simbolo(evaluaciones[i]?.[1]),
      simbolo(evaluaciones[i]?.[2]),
      simbolo(evaluaciones[i]?.[3])
    ]),
    margin: { left: 12, right: 12 },
    didParseCell: (data) => pintarEstado(data, [2, 3, 4, 5])
  });

  // Observaciones
  let y = doc.lastAutoTable.finalY + 4;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(12, y, 186, 26, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text('OBSERVACIONES Y RECOMENDACIONES:', 15, y + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(51, 65, 85);
  const obsLines = doc.splitTextToSize(observaciones?.trim() || 'Sin observaciones.', 180);
  doc.text(obsLines.slice(0, 5), 15, y + 10);

  // Nota legal
  y += 30;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.6);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'El contratista deberá implementar las recomendaciones realizadas en forma inmediata a fin de evitar incidentes, accidentes y enfermedades profesionales.',
    12,
    y
  );

  // Firmas
  y += 4;
  doc.setDrawColor(148, 163, 184);
  doc.rect(12, y, 88, 26);
  doc.rect(110, y, 88, 26);
  if (firmaAsesor) {
    try { doc.addImage(firmaAsesor, 'PNG', 22, y + 2, 68, 17); } catch { /* noop */ }
  }
  if (firmaResponsable) {
    try { doc.addImage(firmaResponsable, 'PNG', 120, y + 2, 68, 17); } catch { /* noop */ }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);
  doc.text(`ASESOR / TÉC. HYS — ${perfil.nombre.toUpperCase()}`, 56, y + 23, { align: 'center' });
  doc.text('RESPONSABLE DE OBRA / CONTRATISTA', 154, y + 23, { align: 'center' });

  dibujarPie(doc, perfil, `Control de Contratistas · ${codigo} · Rev. 01 · Confeccionó: ${perfil.nombre}`);
  doc.save(`CONTROL_CONTRATISTAS_${codigo}.pdf`);
  return codigo;
}

export function generarPermisoTrabajoPDF({
  permiso,
  datos,
  resultados,
  trabajadores,
  observaciones,
  firmaResponsable,
  firmaHys
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fechaTexto = datos.fecha || new Date().toLocaleDateString('es-AR');
  const codigo = `${permiso.codigoPrefijo}-${Date.now().toString().slice(-6)}`;
  const perfil = dibujarEncabezadoProfesional(doc, permiso.titulo.toUpperCase(), codigo, fechaTexto);

  // Normativa aplicable
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.rect(12, 31, 186, 10, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 64, 175);
  doc.text(`NORMATIVA: ${permiso.normativa}`, 15, 37.2);

  // Datos de la tarea
  const alturaNum = Number(datos.alturaMetros);
  const filasDatos = [
    [`OBRA / EMPRESA: ${datos.obra || ''}`, `SECTOR / FRENTE: ${datos.sector || ''}`],
    [`RESPONSABLE DE TAREA: ${datos.responsable || ''}`, `VALIDEZ: ${fechaTexto} (${datos.horaInicio || '--:--'} a ${datos.horaFin || '--:--'})`],
    [
      `DESCRIPCIÓN: ${datos.descripcion || ''}`,
      permiso.requiereAltura
        ? `ALTURA ESTIMADA: ${datos.alturaMetros ? `${datos.alturaMetros} m` : 'No indicada'}${alturaNum >= 6 ? '  [EXIGE RES. 61/23]' : ''}`
        : `EQUIPOS / ELEMENTOS: ${datos.equipos || 'Estándar'}`
    ]
  ];
  autoTable(doc, {
    startY: 43,
    theme: 'grid',
    styles: { fontSize: 7.4, cellPadding: 2, lineColor: [203, 213, 225] },
    columnStyles: { 0: { cellWidth: 106 }, 1: { cellWidth: 80 } },
    body: filasDatos,
    margin: { left: 12, right: 12 }
  });

  // Verificaciones
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 3,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], fontSize: 7.5, halign: 'center' },
    styles: { fontSize: 7.2, cellPadding: 1.9, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 151 },
      2: { cellWidth: 26, halign: 'center' }
    },
    head: [['#', 'Control de seguridad obligatorio antes del inicio', 'Estado']],
    body: permiso.verificaciones.map((v, i) => [
      String(i + 1),
      v,
      resultados[i] === 'CUMPLE' ? 'Cumple' : resultados[i] === 'NO CUMPLE' ? 'No cumple' : 'N/A'
    ]),
    margin: { left: 12, right: 12 },
    didParseCell: (data) => pintarEstado(data, [2])
  });

  // Nómina de trabajadores intervinientes
  const trabValidos = (trabajadores || []).filter((t) => t.nombre?.trim());
  const trabBody = (trabValidos.length > 0 ? trabValidos : [{ nombre: '', dni: '', rol: '' }]).map((t, i) => [
    String(i + 1),
    t.nombre || '',
    t.dni || '',
    t.rol || '',
    ''
  ]);
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 4,
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], fontSize: 7.3, halign: 'center' },
    styles: { fontSize: 7.2, cellPadding: 2.2, lineColor: [203, 213, 225] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 70 },
      2: { cellWidth: 28, halign: 'center' },
      3: { cellWidth: 41 },
      4: { cellWidth: 38, halign: 'center' }
    },
    head: [['#', 'Trabajador interviniente', 'DNI', 'Función / Rol', 'Firma']],
    body: trabBody,
    margin: { left: 12, right: 12 }
  });

  // Observaciones + firmas (salto de página si no entra)
  let y = doc.lastAutoTable.finalY + 5;
  if (y + 52 > 282) {
    doc.addPage();
    y = 18;
  }

  if (observaciones?.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42);
    doc.text('OBSERVACIONES / PLAN DE RESCATE:', 12, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(observaciones, 186);
    doc.text(lines.slice(0, 4), 12, y + 4.5);
    y += Math.max(12, 5 + lines.slice(0, 4).length * 4);
  }

  doc.setDrawColor(148, 163, 184);
  doc.rect(12, y, 88, 28);
  doc.rect(110, y, 88, 28);
  if (firmaResponsable) {
    try { doc.addImage(firmaResponsable, 'PNG', 22, y + 2, 68, 19); } catch { /* noop */ }
  }
  if (firmaHys) {
    try { doc.addImage(firmaHys, 'PNG', 120, y + 2, 68, 19); } catch { /* noop */ }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(51, 65, 85);
  doc.text('RESPONSABLE DE TAREA / CAPATAZ', 56, y + 25, { align: 'center' });
  doc.text(`PROFESIONAL HYS — ${perfil.nombre.toUpperCase()}`, 154, y + 25, { align: 'center' });

  dibujarPie(doc, perfil, `${permiso.titulo} · ${codigo} · ${permiso.normativa}`);
  doc.save(`${permiso.codigoPrefijo}_${codigo}.pdf`);
  return codigo;
}
