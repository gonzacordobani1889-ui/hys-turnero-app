// src/utils/storageLegajo.js
// Persistencia offline (LocalStorage) para el Legajo Digital:
//   - Obras / Clientes (con su rubro normativo)
//   - Documentos obligatorios y personalizados (con Gap Analysis y vigencias automáticas)
//   - Legajo Personal del Técnico (Felipe René)

import { PLANTILLAS_OBRA, PLANTILLA_LEGAJO_TECNICO } from '../data/legajoTemplates';
import { notificarCambioDatos } from './eventosDatos';

const CLAVE_LEGAJO = 'hys_legajo_digital_v1';
export const MAX_ADJUNTO_BYTES = 1.2 * 1024 * 1024; // ~1.2 MB límite seguro para LocalStorage

const generarId = (prefijo) => `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function crearDocsDesdePlantilla(obraId, items) {
  return items.map((item) => ({
    id: generarId('doc'),
    obraId,
    categoria: item.categoria,
    nombre: item.nombre,
    norma: item.norma || '',
    obligatorio: item.obligatorio !== false,
    vence: item.vence !== false,
    estadoRevision: 'faltante', // 'faltante' | 'pendiente' | 'aprobado'
    fechaEmision: '',
    fechaVencimiento: '',
    responsable: '',
    proximaAccion: '',
    notas: '',
    adjuntoNombre: '',
    adjuntoTipo: '',
    adjuntoData: null,
    actualizadoEn: new Date().toISOString()
  }));
}

function crearEstadoInicial() {
  const obraPrincipalId = 'obra-principal';
  const tecnicoId = 'legajo-tecnico';
  return {
    obras: [
      {
        id: obraPrincipalId,
        nombre: 'Obra / Cliente Principal',
        rubro: 'construccion',
        direccion: '',
        cuit: '',
        esPersonal: false,
        creadoEn: new Date().toISOString()
      },
      {
        id: tecnicoId,
        nombre: 'Mi Legajo Técnico (Felipe René)',
        rubro: 'tecnico',
        direccion: '',
        cuit: '',
        esPersonal: true,
        creadoEn: new Date().toISOString()
      }
    ],
    documentos: [
      ...crearDocsDesdePlantilla(obraPrincipalId, PLANTILLAS_OBRA.construccion),
      ...crearDocsDesdePlantilla(tecnicoId, PLANTILLA_LEGAJO_TECNICO)
    ]
  };
}

export function getLegajoState() {
  try {
    const raw = localStorage.getItem(CLAVE_LEGAJO);
    if (!raw) {
      const inicial = crearEstadoInicial();
      localStorage.setItem(CLAVE_LEGAJO, JSON.stringify(inicial));
      return inicial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.obras) || !Array.isArray(parsed.documentos)) {
      const inicial = crearEstadoInicial();
      localStorage.setItem(CLAVE_LEGAJO, JSON.stringify(inicial));
      return inicial;
    }
    return parsed;
  } catch (err) {
    console.error('Error al leer Legajo Digital:', err);
    return crearEstadoInicial();
  }
}

export function guardarLegajoState(state) {
  try {
    localStorage.setItem(CLAVE_LEGAJO, JSON.stringify(state));
    notificarCambioDatos();
    return true;
  } catch (err) {
    console.error('Error al guardar Legajo Digital (posible límite de espacio):', err);
    return false;
  }
}

export function crearObraConPlantilla({ nombre, rubro = 'construccion', direccion = '', cuit = '' }) {
  const state = getLegajoState();
  const id = generarId('obra');
  const nuevaObra = {
    id,
    nombre: nombre.trim(),
    rubro,
    direccion: direccion.trim(),
    cuit: cuit.trim(),
    esPersonal: false,
    creadoEn: new Date().toISOString()
  };
  const plantilla = PLANTILLAS_OBRA[rubro] || PLANTILLAS_OBRA.construccion;
  const docs = crearDocsDesdePlantilla(id, plantilla);
  const next = {
    obras: [nuevaObra, ...state.obras],
    documentos: [...docs, ...state.documentos]
  };
  guardarLegajoState(next);
  return { state: next, nuevaObra };
}

export function eliminarObra(obraId) {
  const state = getLegajoState();
  const next = {
    obras: state.obras.filter((o) => o.id !== obraId),
    documentos: state.documentos.filter((d) => d.obraId !== obraId)
  };
  guardarLegajoState(next);
  return next;
}

export function actualizarObra(obraId, cambios = {}) {
  const state = getLegajoState();
  if (!cambios.nombre || !String(cambios.nombre).trim()) return state;
  const next = {
    ...state,
    obras: state.obras.map((o) => {
      if (o.id !== obraId) return o;
      const actualizada = {
        ...o,
        nombre: String(cambios.nombre).trim(),
        direccion: String(cambios.direccion ?? o.direccion ?? '').trim(),
        cuit: String(cambios.cuit ?? o.cuit ?? '').trim()
      };
      // El legajo técnico tiene rubro fijo ("tecnico"); las obras sí pueden cambiar de plantilla.
      if (!o.esPersonal && cambios.rubro) actualizada.rubro = cambios.rubro;
      return actualizada;
    })
  };
  guardarLegajoState(next);
  return next;
}

export function agregarDocumentoLegajo(doc) {
  const state = getLegajoState();
  const nuevo = {
    id: generarId('doc'),
    obraId: doc.obraId,
    categoria: doc.categoria || 'General',
    nombre: doc.nombre.trim(),
    norma: doc.norma || '',
    obligatorio: doc.obligatorio !== false,
    vence: doc.vence !== false,
    estadoRevision: doc.estadoRevision || 'aprobado',
    fechaEmision: doc.fechaEmision || '',
    fechaVencimiento: doc.fechaVencimiento || '',
    responsable: doc.responsable || '',
    proximaAccion: doc.proximaAccion || '',
    notas: doc.notas || '',
    adjuntoNombre: doc.adjuntoNombre || '',
    adjuntoTipo: doc.adjuntoTipo || '',
    adjuntoData: doc.adjuntoData || null,
    actualizadoEn: new Date().toISOString()
  };
  const next = { ...state, documentos: [nuevo, ...state.documentos] };
  const ok = guardarLegajoState(next);
  return { ok, state: ok ? next : state, documento: nuevo };
}

export function actualizarDocumentoLegajo(docId, cambios) {
  const state = getLegajoState();
  const next = {
    ...state,
    documentos: state.documentos.map((d) =>
      d.id === docId ? { ...d, ...cambios, actualizadoEn: new Date().toISOString() } : d
    )
  };
  const ok = guardarLegajoState(next);
  return { ok, state: ok ? next : state };
}

export function eliminarDocumentoLegajo(docId) {
  const state = getLegajoState();
  const next = {
    ...state,
    documentos: state.documentos.filter((d) => d.id !== docId)
  };
  guardarLegajoState(next);
  return next;
}

/**
 * Calcula el estado real de vigencia de un documento.
 * @returns {'faltante' | 'pendiente' | 'vencido' | 'por_vencer' | 'vigente'}
 */
export function calcularEstadoVigencia(doc) {
  if (!doc) return 'faltante';
  const tieneCarga = Boolean(doc.fechaEmision || doc.adjuntoData || doc.adjuntoNombre || doc.estadoRevision === 'aprobado' || doc.estadoRevision === 'pendiente');
  if (!tieneCarga || doc.estadoRevision === 'faltante') return 'faltante';
  if (doc.estadoRevision === 'pendiente') return 'pendiente';
  if (doc.fechaVencimiento) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const venc = new Date(`${doc.fechaVencimiento}T00:00:00`);
    const diffDias = Math.ceil((venc - hoy) / (1000 * 60 * 60 * 24));
    if (diffDias < 0) return 'vencido';
    if (diffDias <= 30) return 'por_vencer';
  }
  return 'vigente';
}

export function calcularDiasRestantes(fechaVencimiento) {
  if (!fechaVencimiento) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const venc = new Date(`${fechaVencimiento}T00:00:00`);
  return Math.ceil((venc - hoy) / (1000 * 60 * 60 * 24));
}

export function calcularResumenCumplimiento(documentos) {
  const obligatorios = documentos.filter((d) => d.obligatorio);
  const contadores = {
    total: documentos.length,
    obligatorios: obligatorios.length,
    vigentes: 0,
    porVencer: 0,
    vencidos: 0,
    pendientes: 0,
    faltantes: 0
  };
  documentos.forEach((d) => {
    const est = calcularEstadoVigencia(d);
    if (est === 'vigente') contadores.vigentes += 1;
    else if (est === 'por_vencer') contadores.porVencer += 1;
    else if (est === 'vencido') contadores.vencidos += 1;
    else if (est === 'pendiente') contadores.pendientes += 1;
    else contadores.faltantes += 1;
  });
  const okOblig = obligatorios.filter((d) => {
    const e = calcularEstadoVigencia(d);
    return e === 'vigente' || e === 'por_vencer';
  }).length;
  const porcentaje = obligatorios.length > 0 ? Math.round((okOblig / obligatorios.length) * 100) : 100;
  return { ...contadores, porcentaje };
}

export function obtenerProximosVencimientos(limite = 8) {
  const state = getLegajoState();
  const obrasMap = Object.fromEntries(state.obras.map((o) => [o.id, o.nombre]));
  return state.documentos
    .filter((d) => d.fechaVencimiento && d.estadoRevision !== 'faltante')
    .map((d) => ({
      ...d,
      obraNombre: obrasMap[d.obraId] || 'Sin obra',
      dias: calcularDiasRestantes(d.fechaVencimiento),
      estado: calcularEstadoVigencia(d)
    }))
    .sort((a, b) => a.dias - b.dias)
    .slice(0, limite);
}
