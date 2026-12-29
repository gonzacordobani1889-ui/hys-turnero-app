// src/data/modelos.js
// Menú de "Documentos y Modelos" de gestión disponibles en el tótem.
// Cada entrada mapea a un formulario en App.jsx (renderModelo).

export const MODELOS = [
  {
    id: 'constancia-visita',
    titulo: 'Constancia de Visita HyS — unificada',
    subtitulo: '26 puntos (Documentación y Condiciones), cabecera completa, recomendaciones y doble firma',
    icono: 'ClipboardCheck',
    colorBg: 'bg-blue-700 hover:bg-blue-800',
    colorBadge: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'control-contratistas',
    titulo: 'Control de Contratistas en Obra',
    subtitulo: 'Res. SRT 35/98, 51/97, 319/99 y 61/23 — hasta 4 contratistas',
    icono: 'Users',
    colorBg: 'bg-slate-900 hover:bg-slate-800',
    colorBadge: 'bg-slate-100 text-slate-800'
  },
  {
    id: 'permisos-trabajo',
    titulo: 'Permisos Diarios de Trabajo',
    subtitulo: 'Altura (Res. SRT 61/23), Excavación, Eléctrico, Confinado, Caliente e Izaje',
    icono: 'ShieldAlert',
    colorBg: 'bg-red-600 hover:bg-red-700',
    colorBadge: 'bg-red-100 text-red-800'
  },
  {
    id: 'capacitacion',
    titulo: 'Modelos de Capacitación (Ley 19.587)',
    subtitulo: 'Constancias por rubro + Charla 5 min (Res. 61/23) con asistencia y firma',
    icono: 'GraduationCap',
    colorBg: 'bg-emerald-700 hover:bg-emerald-800',
    colorBadge: 'bg-emerald-100 text-emerald-800'
  },
  {
    id: 'ats',
    titulo: 'ATS — Análisis de Trabajo Seguro',
    subtitulo: 'Desglose de la tarea en pasos, peligros y medidas de control',
    icono: 'ClipboardList',
    colorBg: 'bg-indigo-700 hover:bg-indigo-800',
    colorBadge: 'bg-indigo-100 text-indigo-800'
  },
  {
    id: 'apr',
    titulo: 'APR — Análisis de Riesgos',
    subtitulo: 'Matriz de probabilidad y consecuencia con nivel de riesgo',
    icono: 'Gauge',
    colorBg: 'bg-slate-800 hover:bg-slate-900',
    colorBadge: 'bg-slate-100 text-slate-800'
  },
  {
    id: 'check-herramientas',
    titulo: 'Check de Herramientas',
    subtitulo: 'Verificación pre-uso de herramientas y equipos portátiles',
    icono: 'Wrench',
    colorBg: 'bg-slate-700 hover:bg-slate-800',
    colorBadge: 'bg-slate-100 text-slate-800'
  }
];
