// src/utils/exportarDatos.js
// Exportación de los datos de la app a Excel (.xlsx) y PDF, además del respaldo JSON.
//   - Excel: Desvíos, Trazabilidad, Equipos/Inspecciones, EPP, Legajo y "Exportar todo".
//   - PDF: reportes de Desvíos, Trazabilidad e Inventario de equipos.
// El PDF de cada inspección y de cada entrega de EPP se genera en sus propios módulos.

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { descargarXlsx } from './xlsx';
import { getPerfilProfesional } from './perfilProfesional';
import { dibujarEncabezadoProfesional, dibujarPie } from './generatePlanillasPdf';
import { nombreTipoEquipo } from '../data/equipos';
import { getEquipos, getInspecciones, getDesvios } from './storageEquipos';
import { getEventos } from './trazabilidad';
import { getDocumentos } from './storageModelos';
import { getHistorialPermisos } from './storage';
import { getLegajoState, calcularEstadoVigencia } from './storageLegajo';
import { getEntregasEpp } from './storageEpp';

const dos = (n) => String(n).padStart(2, '0');
const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
};
const fechaCorta = (iso) => {
  if (!iso) return '';
  const [a, m, d] = String(iso).split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
};
const fechaHora = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('es-AR');
};

const ESTADO_DESVIO = { abierto: 'Abierto', resuelto: 'En verificación', cerrado: 'Cerrado' };
const ESTADO_DOC = {
  vigente: 'Vigente',
  por_vencer: 'Por vencer',
  vencido: 'Vencido',
  pendiente: 'En revisión',
  faltante: 'Faltante'
};
const TIPO_DOC = {
  'constancia-visita': 'Constancia de Visita',
  'control-contratistas': 'Control de Contratistas',
  'permiso-trabajo': 'Permiso Diario',
  capacitacion: 'Capacitación',
  ats: 'ATS',
  apr: 'APR',
  'check-herramientas': 'Check de Herramientas'
};

// ---------- Filas reutilizables ----------

const HEAD_DESVIOS = [
  'Código',
  'Estado',
  'Riesgo',
  'Equipo / ubicación',
  'Código equipo',
  'Ítem / hallazgo',
  'Observación',
  'Responsable asignado',
  'Fecha límite',
  'Creado por',
  'Creado el',
  'Solución',
  'Resuelto por',
  'Fecha solución',
  'Verificado / cerrado por',
  'Fecha verificación',
  'Nota de verificación / rechazo'
];

const filasDesvios = (desvios) =>
  desvios.map((d) => {
    const verif = d.verificacion;
    return [
      d.id,
      ESTADO_DESVIO[d.estado] || d.estado,
      d.riesgo || 'Medio',
      d.equipoNombre || (d.inspeccionId ? '' : 'Reporte manual'),
      d.equipoCodigo && d.equipoCodigo !== '—' ? d.equipoCodigo : '',
      d.itemTexto || '',
      d.observacion || '',
      d.responsable || '',
      fechaCorta(d.fechaLimite),
      d.creadoPor || '',
      fechaHora(d.creadoEn),
      d.solucion?.texto || '',
      d.solucion?.quien || '',
      fechaHora(d.solucion?.fechaISO),
      verif?.resultado === 'cerrado' ? verif.quien : '',
      verif?.resultado === 'cerrado' ? fechaHora(verif.fechaISO) : '',
      verif?.nota || ''
    ];
  });

const ultimaPorEquipo = (inspecciones) => {
  const mapa = {};
  inspecciones.forEach((i) => {
    if (!mapa[i.equipoId]) mapa[i.equipoId] = i;
  });
  return mapa;
};

const HEAD_EQUIPOS = [
  'Código',
  'Nombre',
  'Tipo',
  'Ubicación',
  'Obra / cliente',
  'Responsable mantenimiento',
  'Creado el',
  'Última inspección',
  'Resultado'
];

const filasEquipos = (equipos, inspecciones) => {
  const ult = ultimaPorEquipo(inspecciones);
  return equipos.map((e) => {
    const u = ult[e.id];
    return [
      e.codigo,
      e.nombre,
      nombreTipoEquipo(e.tipo),
      e.ubicacion || '',
      e.obra || '',
      e.responsable || '',
      fechaHora(e.creadoEn),
      u ? `${u.fecha} ${u.hora}` : '',
      u ? u.resultado : ''
    ];
  });
};

const HEAD_INSPECCIONES = [
  'ID',
  'Fecha',
  'Hora',
  'Equipo',
  'Código equipo',
  'Inspector',
  'Resultado',
  'Ítems evaluados',
  'No conformes',
  'Desvíos generados',
  'Observaciones'
];

const filasInspecciones = (inspecciones) =>
  inspecciones.map((i) => [
    i.id,
    i.fecha,
    i.hora,
    i.equipoNombre,
    i.equipoCodigo,
    i.inspector,
    i.resultado,
    i.items?.length || 0,
    i.items?.filter((x) => x.estado === 'NO CONFORME').length || 0,
    (i.desviosIds || []).join(', '),
    i.observaciones || ''
  ]);

const HEAD_TRAZABILIDAD = ['Fecha y hora', 'Acción', 'Tipo de registro', 'Quién', 'Origen', 'Referencia', 'Detalle', 'Campos'];
const filasTrazabilidad = (eventos) =>
  eventos.map((e) => [
    e.fecha,
    e.accion,
    e.tipo,
    e.quien,
    e.origen || 'Web',
    e.refId || '',
    e.detalle || '',
    e.campos ? JSON.stringify(e.campos) : ''
  ]);

const HEAD_EPP = ['Código', 'Fecha', 'Trabajador', 'DNI', 'Puesto', 'Empresa', 'Dirección', 'EPP entregados', 'Observaciones', 'Entregado por'];
const filasEpp = (entregas) =>
  entregas.map((en) => [
    en.id,
    en.fecha,
    en.trabajador?.nombre || '',
    en.trabajador?.dni || '',
    en.trabajador?.puesto || '',
    en.empresa || '',
    en.direccion || '',
    (en.items || []).map((i) => i.nombre).join(' · '),
    en.observaciones || '',
    en.entregadoPor || ''
  ]);

const HEAD_LEGAJO = ['Obra / legajo', 'Categoría', 'Documento', 'Norma', 'Obligatorio', 'Estado', 'Emisión', 'Vencimiento', 'Responsable', 'Próxima acción', 'Notas'];
const filasLegajo = (state) => {
  const obras = Object.fromEntries(state.obras.map((o) => [o.id, o.nombre]));
  return state.documentos.map((d) => [
    obras[d.obraId] || '',
    d.categoria || '',
    d.nombre || '',
    d.norma || '',
    d.obligatorio ? 'Sí' : 'No',
    ESTADO_DOC[calcularEstadoVigencia(d)] || '',
    fechaCorta(d.fechaEmision),
    fechaCorta(d.fechaVencimiento),
    d.responsable || '',
    d.proximaAccion || '',
    d.notas || ''
  ]);
};

const HEAD_DOCS = ['ID', 'Tipo', 'Fecha', 'Obra / Empresa', 'Responsable / Instructor', 'Detalle'];
const filasDocs = (docs) =>
  docs.map((d) => [
    d.id,
    TIPO_DOC[d.tipo] || d.tipo || '',
    d.fecha || '',
    d.obra || d.empresa || '',
    d.responsable || d.instructor || '',
    d.titulo || d.capacitacion?.titulo || d.tarea || ''
  ]);

const HEAD_PTS = ['Código', 'Fecha', 'Tarea', 'Obra', 'Responsable', 'DNI / Matrícula', 'Operarios', 'Horario'];
const filasPts = (pts) =>
  pts.map((p) => [
    p.id,
    p.fecha || '',
    p.tarea?.titulo || '',
    p.datosObra?.obra || '',
    p.datosObra?.responsable || '',
    p.datosObra?.matricula || '',
    p.datosObra?.operarios || '',
    p.datosObra?.horario || ''
  ]);

// ---------- Excel ----------

export function exportarDesviosExcel(desvios = getDesvios()) {
  return descargarXlsx(`DESVIOS_${hoyISO()}.xlsx`, [
    { nombre: 'Desvíos', filas: [HEAD_DESVIOS, ...filasDesvios(desvios)] }
  ]);
}

export function exportarTrazabilidadExcel(eventos = getEventos()) {
  return descargarXlsx(`TRAZABILIDAD_${hoyISO()}.xlsx`, [
    { nombre: 'Trazabilidad', filas: [HEAD_TRAZABILIDAD, ...filasTrazabilidad(eventos)] }
  ]);
}

export function exportarEquiposExcel({
  equipos = getEquipos(),
  inspecciones = getInspecciones(),
  desvios = getDesvios()
} = {}) {
  return descargarXlsx(`EQUIPOS_E_INSPECCIONES_${hoyISO()}.xlsx`, [
    { nombre: 'Equipos', filas: [HEAD_EQUIPOS, ...filasEquipos(equipos, inspecciones)] },
    { nombre: 'Inspecciones', filas: [HEAD_INSPECCIONES, ...filasInspecciones(inspecciones)] },
    { nombre: 'Desvíos', filas: [HEAD_DESVIOS, ...filasDesvios(desvios)] }
  ]);
}

export function exportarInspeccionesExcel(inspecciones = getInspecciones()) {
  return descargarXlsx(`INSPECCIONES_${hoyISO()}.xlsx`, [
    { nombre: 'Inspecciones', filas: [HEAD_INSPECCIONES, ...filasInspecciones(inspecciones)] }
  ]);
}

export function exportarEppExcel(entregas = getEntregasEpp()) {
  return descargarXlsx(`ENTREGAS_EPP_${hoyISO()}.xlsx`, [
    { nombre: 'Entrega EPP', filas: [HEAD_EPP, ...filasEpp(entregas)] }
  ]);
}

export function exportarLegajoExcel(obra, documentos) {
  const state = getLegajoState();
  const obraNombre = obra?.nombre || '';
  // Si se pasa una obra puntual, exportamos solo sus documentos; si no, todo el legajo.
  const docsFiltrados = obra
    ? state.documentos.filter((d) => d.obraId === obra.id)
    : state.documentos;
  const filas = obra
    ? docsFiltrados.map((d) => [
        obraNombre,
        d.categoria || '',
        d.nombre || '',
        d.norma || '',
        d.obligatorio ? 'Sí' : 'No',
        ESTADO_DOC[calcularEstadoVigencia(d)] || '',
        fechaCorta(d.fechaEmision),
        fechaCorta(d.fechaVencimiento),
        d.responsable || '',
        d.proximaAccion || '',
        d.notas || ''
      ])
    : filasLegajo(state);
  const slug = obraNombre.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24) || 'LEGAJO';
  return descargarXlsx(`LEGAJO_${slug}_${hoyISO()}.xlsx`, [
    { nombre: 'Legajo', filas: [HEAD_LEGAJO, ...filas] }
  ]);
}

// Exportación completa: un workbook con todas las hojas de datos de la app.
export function exportarTodoExcel() {
  const perfil = getPerfilProfesional();
  const equipos = getEquipos();
  const inspecciones = getInspecciones();
  const desvios = getDesvios();
  const eventos = getEventos();
  const docs = getDocumentos();
  const pts = getHistorialPermisos();
  const legajo = getLegajoState();
  const epp = getEntregasEpp();

  const resumen = [
    ['HyS Panel — Exportación de datos'],
    ['Generado', new Date().toLocaleString('es-AR')],
    ['Profesional', perfil.nombre || ''],
    ['Matrícula', perfil.matricula || ''],
    [],
    ['Módulo', 'Registros'],
    ['Equipos', equipos.length],
    ['Inspecciones de equipos', inspecciones.length],
    ['Desvíos', desvios.length],
    ['Entregas de EPP', epp.length],
    ['Eventos de trazabilidad', eventos.length],
    ['Planillas, capacitaciones, ATS y APR', docs.length],
    ['PTS emitidos', pts.length],
    ['Documentos en legajo digital', legajo.documentos.length]
  ];

  return descargarXlsx(`HYS_PANEL_EXPORTACION_${hoyISO()}.xlsx`, [
    { nombre: 'Resumen', filas: resumen },
    { nombre: 'Equipos', filas: [HEAD_EQUIPOS, ...filasEquipos(equipos, inspecciones)] },
    { nombre: 'Inspecciones', filas: [HEAD_INSPECCIONES, ...filasInspecciones(inspecciones)] },
    { nombre: 'Desvíos', filas: [HEAD_DESVIOS, ...filasDesvios(desvios)] },
    { nombre: 'Entrega EPP', filas: [HEAD_EPP, ...filasEpp(epp)] },
    { nombre: 'Trazabilidad', filas: [HEAD_TRAZABILIDAD, ...filasTrazabilidad(eventos)] },
    { nombre: 'Planillas y capacitaciones', filas: [HEAD_DOCS, ...filasDocs(docs)] },
    { nombre: 'PTS', filas: [HEAD_PTS, ...filasPts(pts)] },
    { nombre: 'Legajo digital', filas: [HEAD_LEGAJO, ...filasLegajo(legajo)] }
  ]);
}

// ---------- PDF de reportes ----------

const coloresEstado = (data) => {
  const val = String(data.cell.raw || '');
  if (['Cerrado', 'VIGENTE', 'CONFORME', 'Cerrado'].includes(val)) data.cell.styles.textColor = [22, 101, 52];
  else if (['Abierto', 'Por vencer', 'CON DESVÍOS', 'En verificación'].includes(val)) data.cell.styles.textColor = [180, 83, 9];
  else if (['Vencido', 'VENCIDO', 'NO CONFORME'].includes(val)) data.cell.styles.textColor = [185, 28, 28];
};

const encabezadoReporte = (doc, titulo, codigo, fecha) => {
  const perfil = dibujarEncabezadoProfesional(doc, titulo, codigo, fecha);
  return perfil;
};

export function exportarDesviosPDF(desvios = getDesvios()) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const codigo = `RPT-DESV-${Date.now().toString().slice(-6)}`;
  const fecha = new Date().toLocaleDateString('es-AR');
  const perfil = encabezadoReporte(doc, 'REPORTE DE DESVÍOS', codigo, fecha);
  const abiertos = desvios.filter((d) => d.estado === 'abierto').length;
  const enVerif = desvios.filter((d) => d.estado === 'resuelto').length;
  const cerrados = desvios.filter((d) => d.estado === 'cerrado').length;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`Total: ${desvios.length}  ·  Abiertos: ${abiertos}  ·  En verificación: ${enVerif}  ·  Cerrados: ${cerrados}`, 12, 36);

  if (desvios.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('No hay desvíos registrados en este dispositivo.', 12, 44);
  } else {
    autoTable(doc, {
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 6.8, fontStyle: 'bold' },
      styles: { fontSize: 6.4, cellPadding: 1.6, valign: 'top', lineColor: [203, 213, 225] },
      columnStyles: {
        0: { cellWidth: 26, fontStyle: 'bold' },
        1: { cellWidth: 20 },
        2: { cellWidth: 13, halign: 'center' },
        3: { cellWidth: 44 },
        4: { cellWidth: 62 },
        5: { cellWidth: 32 },
        6: { cellWidth: 18, halign: 'center' },
        7: { cellWidth: 58 }
      },
      head: [['Código', 'Estado', 'Riesgo', 'Equipo / ubicación', 'Ítem / hallazgo', 'Responsable', 'Límite', 'Solución / cierre']],
      body: desvios.map((d) => {
        const verif = d.verificacion;
        const cierre = d.solucion
          ? `${d.solucion.texto}${d.solucion.quien ? `\n(${d.solucion.quien})` : ''}${verif ? `\n${verif.resultado === 'cerrado' ? 'Cierre' : 'Rechazo'}: ${verif.nota || ''}` : ''}`
          : '';
        return [
          d.id,
          ESTADO_DESVIO[d.estado] || d.estado,
          d.riesgo || 'Medio',
          `${d.equipoNombre || ''}${d.equipoCodigo && d.equipoCodigo !== '—' ? ` (${d.equipoCodigo})` : ''}`,
          `${d.itemTexto || ''}${d.observacion ? `\n${d.observacion}` : ''}`,
          d.responsable || '',
          fechaCorta(d.fechaLimite),
          cierre
        ];
      }),
      margin: { left: 12, right: 12 },
      didParseCell: (data) => {
        if (data.column.index === 1 && data.section === 'body') coloresEstado(data);
      }
    });
  }

  dibujarPie(doc, perfil, `Reporte de Desvíos · ${codigo} · ${perfil.nombre}`);
  doc.save(`REPORTE_DESVIOS_${hoyISO()}.pdf`);
  return codigo;
}

export function exportarTrazabilidadPDF(eventos = getEventos()) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const codigo = `RPT-TRZ-${Date.now().toString().slice(-6)}`;
  const fecha = new Date().toLocaleDateString('es-AR');
  const perfil = encabezadoReporte(doc, 'TRAZABILIDAD · EVIDENCIA DE AUDITORÍA', codigo, fecha);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`Eventos registrados: ${eventos.length}`, 12, 36);

  if (eventos.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('No hay eventos de trazabilidad registrados.', 12, 44);
  } else {
    autoTable(doc, {
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 6.8, fontStyle: 'bold' },
      styles: { fontSize: 6.3, cellPadding: 1.6, valign: 'top', lineColor: [203, 213, 225] },
      columnStyles: {
        0: { cellWidth: 27 },
        1: { cellWidth: 20 },
        2: { cellWidth: 30 },
        3: { cellWidth: 34 },
        4: { cellWidth: 12 },
        5: { cellWidth: 24 },
        6: { cellWidth: 126 }
      },
      head: [['Fecha y hora', 'Acción', 'Tipo de registro', 'Quién', 'Origen', 'Referencia', 'Detalle']],
      body: eventos.map((e) => [e.fecha, e.accion, e.tipo, e.quien, e.origen || 'Web', e.refId || '', e.detalle || '']),
      margin: { left: 12, right: 12 }
    });
  }

  dibujarPie(doc, perfil, `Trazabilidad · ${codigo} · ${perfil.nombre}`);
  doc.save(`TRAZABILIDAD_${hoyISO()}.pdf`);
  return codigo;
}

export function exportarInventarioEquiposPDF({
  equipos = getEquipos(),
  inspecciones = getInspecciones()
} = {}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const codigo = `RPT-EQ-${Date.now().toString().slice(-6)}`;
  const fecha = new Date().toLocaleDateString('es-AR');
  const perfil = encabezadoReporte(doc, 'INVENTARIO DE EQUIPOS E INSPECCIONES', codigo, fecha);
  const ult = ultimaPorEquipo(inspecciones);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`Equipos: ${equipos.length}  ·  Inspecciones registradas: ${inspecciones.length}`, 12, 36);

  if (equipos.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('No hay equipos registrados.', 12, 44);
  } else {
    autoTable(doc, {
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7, fontStyle: 'bold' },
      styles: { fontSize: 6.8, cellPadding: 1.8, valign: 'middle', lineColor: [203, 213, 225] },
      columnStyles: {
        0: { cellWidth: 22, fontStyle: 'bold' },
        1: { cellWidth: 66 },
        2: { cellWidth: 36 },
        3: { cellWidth: 44 },
        4: { cellWidth: 38 },
        5: { cellWidth: 36 },
        6: { cellWidth: 20, halign: 'center' },
        7: { cellWidth: 26, halign: 'center' }
      },
      head: [['Código', 'Equipo', 'Tipo', 'Ubicación', 'Obra / cliente', 'Responsable', 'Última insp.', 'Resultado']],
      body: equipos.map((e) => {
        const u = ult[e.id];
        return [
          e.codigo,
          e.nombre,
          nombreTipoEquipo(e.tipo),
          e.ubicacion || '',
          e.obra || '',
          e.responsable || '',
          u ? `${u.fecha} ${u.hora}` : '',
          u ? u.resultado : 'Sin inspección'
        ];
      }),
      margin: { left: 12, right: 12 }
    });
  }
  dibujarPie(doc, perfil, `Inventario de equipos · ${codigo} · ${perfil.nombre}`);
  doc.save(`INVENTARIO_EQUIPOS_${hoyISO()}.pdf`);
  return codigo;
}
