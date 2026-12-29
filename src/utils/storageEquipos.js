// src/utils/storageEquipos.js
// Persistencia offline de Equipos, Inspecciones y Desvíos.
// Flujo: QR del equipo -> checklist -> firma -> se crean los desvíos por cada
// ítem "No conforme" -> mantenimiento registra la solución -> HyS verifica y cierra.
// Cada paso queda registrado en la trazabilidad (utils/trazabilidad.js).

import { obtenerPlantillaEquipo } from '../data/equipos';
import { registrarEvento } from './trazabilidad';
import { getPerfilProfesional } from './perfilProfesional';
import { notificarCambioDatos } from './eventosDatos';

const CLAVE_EQUIPOS = 'hys_equipos_v1';
const CLAVE_INSPECCIONES = 'hys_inspecciones_v1';
const CLAVE_DESVIOS = 'hys_desvios_v1';

const leer = (clave) => {
  try {
    const raw = localStorage.getItem(clave);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error(`Error al leer ${clave}:`, err);
    return [];
  }
};

const escribir = (clave, valor) => {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    notificarCambioDatos();
    return true;
  } catch (err) {
    console.error(`Error al guardar ${clave} (posible límite de espacio):`, err);
    return false;
  }
};

const genId = (prefijo) => `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const quienPorDefecto = () => getPerfilProfesional().nombre || 'Usuario';

export function getEquipos() {
  return leer(CLAVE_EQUIPOS);
}

export function getInspecciones() {
  return leer(CLAVE_INSPECCIONES);
}

export function getDesvios() {
  return leer(CLAVE_DESVIOS);
}

export function getEquipoPorId(id) {
  return getEquipos().find((e) => e.id === id) || null;
}

export function buscarEquipoPorCodigo(codigo) {
  const norm = String(codigo || '').trim().toUpperCase();
  if (!norm) return null;
  return getEquipos().find((e) => String(e.codigo || '').toUpperCase() === norm) || null;
}

export function generarCodigoEquipo() {
  const usados = new Set(getEquipos().map((e) => String(e.codigo || '').toUpperCase()));
  let n = usados.size + 1;
  let codigo = `EQ-${String(n).padStart(3, '0')}`;
  while (usados.has(codigo)) {
    n += 1;
    codigo = `EQ-${String(n).padStart(3, '0')}`;
  }
  return codigo;
}

export function crearEquipo(datos = {}) {
  const equipos = getEquipos();
  const nombre = String(datos.nombre || '').trim();
  if (!nombre) return { ok: false, error: 'Ingresá el nombre del equipo.' };
  let codigo = String(datos.codigo || '').trim().toUpperCase();
  if (!codigo) codigo = generarCodigoEquipo();
  if (!/^[A-Z0-9_-]{3,20}$/.test(codigo)) {
    return { ok: false, error: 'El código debe tener entre 3 y 20 caracteres (letras, números o guion).' };
  }
  if (equipos.some((e) => String(e.codigo || '').toUpperCase() === codigo)) {
    return { ok: false, error: `Ya existe un equipo con el código ${codigo}.` };
  }
  const tipo = obtenerPlantillaEquipo(datos.tipo).id;
  const ahora = new Date().toISOString();
  const equipo = {
    id: genId('eq'),
    codigo,
    nombre,
    tipo,
    ubicacion: String(datos.ubicacion || '').trim(),
    obra: String(datos.obra || '').trim(),
    responsable: String(datos.responsable || '').trim(),
    creadoEn: ahora,
    actualizadoEn: ahora
  };
  const next = [equipo, ...equipos];
  if (!escribir(CLAVE_EQUIPOS, next)) {
    return { ok: false, error: 'No hay espacio en el dispositivo para guardar el equipo.' };
  }
  registrarEvento({
    accion: 'Creación',
    tipo: 'Equipo',
    quien: quienPorDefecto(),
    detalle: `${equipo.nombre} (${equipo.codigo})`,
    refId: equipo.id,
    campos: { codigo: equipo.codigo, tipo: equipo.tipo, ubicacion: equipo.ubicacion, obra: equipo.obra, responsable: equipo.responsable }
  });
  return { ok: true, equipo, equipos: next };
}

export function actualizarEquipo(id, cambios = {}) {
  const equipos = getEquipos();
  const actual = equipos.find((e) => e.id === id);
  if (!actual) return { ok: false, error: 'Equipo no encontrado.' };
  const nombre = cambios.nombre !== undefined ? String(cambios.nombre).trim() : actual.nombre;
  if (!nombre) return { ok: false, error: 'Ingresá el nombre del equipo.' };
  const next = equipos.map((e) =>
    e.id === id
      ? {
          ...e,
          nombre,
          tipo: obtenerPlantillaEquipo(cambios.tipo ?? e.tipo).id,
          ubicacion: String(cambios.ubicacion ?? e.ubicacion ?? '').trim(),
          obra: String(cambios.obra ?? e.obra ?? '').trim(),
          responsable: String(cambios.responsable ?? e.responsable ?? '').trim(),
          actualizadoEn: new Date().toISOString()
        }
      : e
  );
  if (!escribir(CLAVE_EQUIPOS, next)) return { ok: false, error: 'No hay espacio para guardar los cambios.' };
  registrarEvento({
    accion: 'Modificación',
    tipo: 'Equipo',
    quien: quienPorDefecto(),
    detalle: `${nombre} (${actual.codigo})`,
    refId: id,
    campos: { codigo: actual.codigo, tipo: cambios.tipo ?? actual.tipo, ubicacion: cambios.ubicacion, responsable: cambios.responsable }
  });
  return { ok: true, equipos: next, equipo: next.find((e) => e.id === id) };
}

export function eliminarEquipo(id) {
  const equipos = getEquipos();
  const actual = equipos.find((e) => e.id === id);
  if (!actual) return { ok: false, error: 'Equipo no encontrado.' };
  const next = equipos.filter((e) => e.id !== id);
  if (!escribir(CLAVE_EQUIPOS, next)) return { ok: false, error: 'No se pudo eliminar el equipo.' };
  registrarEvento({
    accion: 'Eliminación',
    tipo: 'Equipo',
    quien: quienPorDefecto(),
    detalle: `${actual.nombre} (${actual.codigo})`,
    refId: id,
    campos: { codigo: actual.codigo, tipo: actual.tipo }
  });
  return { ok: true, equipos: next };
}

/**
 * Crea una inspección y, por cada ítem "NO CONFORME", un desvío abierto asignado
 * al responsable y con fecha límite indicados en el propio checklist.
 * Las fotos viven en el desvío (no se duplican en la inspección).
 */
export function crearInspeccionConDesvios({
  equipo,
  inspector = '',
  resultados = [],
  observaciones = '',
  firma = null
}) {
  if (!equipo) return { ok: false, error: 'Equipo no encontrado.' };
  const plantilla = obtenerPlantillaEquipo(equipo.tipo);
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-AR');
  const hora = ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  const baseCodigo = ahora.getTime().toString().slice(-6);
  const inspeccionId = `INSP-${baseCodigo}`;
  const inspeccionesPrevias = getInspecciones();
  const desviosPrevios = getDesvios();
  const nuevosDesvios = [];

  const items = plantilla.checks.map((texto, i) => {
    const r = resultados[i] || {};
    if (r.estado === 'NO CONFORME') {
      const desvioId = `DV-${baseCodigo}-${String(i + 1).padStart(2, '0')}`;
      nuevosDesvios.push({
        id: desvioId,
        equipoId: equipo.id,
        equipoCodigo: equipo.codigo,
        equipoNombre: equipo.nombre,
        equipoTipo: equipo.tipo,
        inspeccionId,
        itemIndex: i,
        itemTexto: texto,
        observacion: String(r.observacion || '').trim(),
        foto: r.foto || null,
        riesgo: r.riesgo || 'Medio',
        responsable: String(r.responsable || '').trim(),
        fechaLimite: r.fechaLimite || '',
        estado: 'abierto',
        creadoEn: ahora.toISOString(),
        actualizadoEn: ahora.toISOString(),
        creadoPor: String(inspector || quienPorDefecto()).trim(),
        solucion: null,
        verificacion: null
      });
      return { texto, estado: 'NO CONFORME', desvioId };
    }
    return { texto, estado: r.estado || 'N/A' };
  });

  const inspeccion = {
    id: inspeccionId,
    equipoId: equipo.id,
    equipoCodigo: equipo.codigo,
    equipoNombre: equipo.nombre,
    equipoTipo: equipo.tipo,
    fecha,
    hora,
    inspector: String(inspector || quienPorDefecto()).trim(),
    observaciones: String(observaciones || '').trim(),
    items,
    resultado: nuevosDesvios.length > 0 ? 'CON DESVÍOS' : 'CONFORME',
    desviosIds: nuevosDesvios.map((d) => d.id),
    firma: firma || null,
    creadoEn: ahora.toISOString()
  };

  const nextDesvios = [...nuevosDesvios, ...desviosPrevios];
  const nextInspecciones = [inspeccion, ...inspeccionesPrevias];

  if (!escribir(CLAVE_DESVIOS, nextDesvios)) {
    return { ok: false, error: 'No hay espacio para guardar las fotos de los desvíos. Probá con fotos más livianas.' };
  }
  if (!escribir(CLAVE_INSPECCIONES, nextInspecciones)) {
    escribir(CLAVE_DESVIOS, desviosPrevios);
    return { ok: false, error: 'No hay espacio para guardar la inspección.' };
  }

  registrarEvento({
    accion: 'Inspección',
    tipo: 'Inspección',
    quien: inspeccion.inspector,
    detalle: `${equipo.nombre} (${equipo.codigo}) — ${inspeccion.resultado}`,
    refId: inspeccionId,
    campos: {
      equipo: equipo.nombre,
      codigo: equipo.codigo,
      tipoEquipo: plantilla.nombre,
      fecha,
      hora,
      itemsEvaluados: plantilla.checks.length,
      noConformes: nuevosDesvios.length,
      resultado: inspeccion.resultado,
      observaciones: inspeccion.observaciones
    }
  });

  nuevosDesvios.forEach((d) => {
    registrarEvento({
      accion: 'Creación',
      tipo: 'Desvío',
      quien: inspeccion.inspector,
      detalle: `${d.itemTexto} — ${equipo.nombre} (${equipo.codigo})`,
      refId: d.id,
      campos: {
        equipo: equipo.nombre,
        codigo: equipo.codigo,
        inspeccion: inspeccionId,
        observacion: d.observacion,
        riesgo: d.riesgo,
        responsable: d.responsable,
        fechaLimite: d.fechaLimite,
        foto: d.foto ? 'adjunta' : 'sin foto'
      }
    });
  });

  return { ok: true, inspeccion, desvios: nuevosDesvios };
}

/**
 * Reporte manual de un desvío / observación de seguridad (sin inspección QR),
 * por ejemplo un acto o condición insegura detectada en recorrida. Sigue el
 * mismo ciclo que los desvíos generados por inspección.
 */
export function crearDesvioManual({
  titulo = '',
  descripcion = '',
  ubicacion = '',
  riesgo = 'Medio',
  responsable = '',
  fechaLimite = '',
  foto = null,
  quien = ''
} = {}) {
  const itemTexto = String(titulo || '').trim();
  if (!itemTexto) return { ok: false, error: 'Ingresá el título del hallazgo.' };
  const obs = String(descripcion || '').trim();
  if (!obs) return { ok: false, error: 'Describí la observación.' };
  const resp = String(responsable || '').trim();
  if (!resp) return { ok: false, error: 'Asigná un responsable.' };
  if (!fechaLimite) return { ok: false, error: 'Indicá la fecha límite.' };

  const desvios = getDesvios();
  const ahora = new Date();
  const base = ahora.getTime().toString().slice(-6);
  const usados = new Set(desvios.map((d) => d.id));
  let id = `DV-${base}-M`;
  let n = 2;
  while (usados.has(id)) {
    id = `DV-${base}-M${n}`;
    n += 1;
  }
  const desvio = {
    id,
    equipoId: null,
    equipoCodigo: '',
    equipoNombre: String(ubicacion || '').trim() || 'Reporte manual',
    equipoTipo: 'generico',
    inspeccionId: null,
    itemIndex: null,
    itemTexto,
    observacion: obs,
    foto: foto || null,
    riesgo: ['Alto', 'Medio', 'Bajo'].includes(riesgo) ? riesgo : 'Medio',
    responsable: resp,
    fechaLimite,
    estado: 'abierto',
    creadoEn: ahora.toISOString(),
    actualizadoEn: ahora.toISOString(),
    creadoPor: String(quien || quienPorDefecto()).trim(),
    solucion: null,
    verificacion: null
  };
  const next = [desvio, ...desvios];
  if (!escribir(CLAVE_DESVIOS, next)) {
    return { ok: false, error: 'No hay espacio para guardar el desvío (probá con una foto más liviana).' };
  }
  registrarEvento({
    accion: 'Creación',
    tipo: 'Desvío',
    quien: desvio.creadoPor,
    detalle: `${itemTexto} — ${desvio.equipoNombre}`,
    refId: id,
    campos: {
      origen: 'Reporte manual',
      ubicacion: desvio.equipoNombre,
      observacion: obs,
      riesgo: desvio.riesgo,
      responsable: resp,
      fechaLimite,
      foto: foto ? 'adjunta' : 'sin foto'
    }
  });
  return { ok: true, desvio, desvios: next };
}

export function resolverDesvio(desvioId, { solucion = '', foto = null, quien = '' } = {}) {
  const desvios = getDesvios();
  const actual = desvios.find((d) => d.id === desvioId);
  if (!actual) return { ok: false, error: 'Desvío no encontrado.' };
  if (actual.estado !== 'abierto') return { ok: false, error: 'Solo se puede resolver un desvío abierto.' };
  const texto = String(solucion || '').trim();
  if (!texto) return { ok: false, error: 'Describí la solución aplicada.' };
  const ahora = new Date();
  const nombre = String(quien || 'Mantenimiento').trim();
  const next = desvios.map((d) =>
    d.id === desvioId
      ? {
          ...d,
          estado: 'resuelto',
          solucion: { texto, foto: foto || null, quien: nombre, fechaISO: ahora.toISOString(), fecha: ahora.toLocaleString('es-AR') },
          verificacion: null,
          actualizadoEn: ahora.toISOString()
        }
      : d
  );
  if (!escribir(CLAVE_DESVIOS, next)) {
    return { ok: false, error: 'No hay espacio para guardar la solución (probá sin foto o con una más liviana).' };
  }
  registrarEvento({
    accion: 'Resolución',
    tipo: 'Desvío',
    quien: nombre,
    detalle: `Solución registrada — ${actual.equipoNombre} (${actual.equipoCodigo})`,
    refId: desvioId,
    campos: { solucion: texto, foto: foto ? 'adjunta' : 'sin foto', equipo: actual.equipoNombre, item: actual.itemTexto }
  });
  return { ok: true, desvio: next.find((d) => d.id === desvioId), desvios: next };
}

export function verificarCerrarDesvio(desvioId, { nota = '', quien = '' } = {}) {
  const desvios = getDesvios();
  const actual = desvios.find((d) => d.id === desvioId);
  if (!actual) return { ok: false, error: 'Desvío no encontrado.' };
  if (actual.estado !== 'resuelto') {
    return { ok: false, error: 'Primero mantenimiento debe registrar la solución.' };
  }
  const ahora = new Date();
  const nombre = String(quien || quienPorDefecto()).trim();
  const next = desvios.map((d) =>
    d.id === desvioId
      ? {
          ...d,
          estado: 'cerrado',
          verificacion: { resultado: 'cerrado', nota: String(nota || '').trim(), quien: nombre, fechaISO: ahora.toISOString(), fecha: ahora.toLocaleString('es-AR') },
          actualizadoEn: ahora.toISOString()
        }
      : d
  );
  if (!escribir(CLAVE_DESVIOS, next)) return { ok: false, error: 'No se pudo guardar el cierre.' };
  registrarEvento({
    accion: 'Cierre',
    tipo: 'Desvío',
    quien: nombre,
    detalle: `Verificado y cerrado — ${actual.equipoNombre} (${actual.equipoCodigo})`,
    refId: desvioId,
    campos: { notaVerificacion: String(nota || '').trim(), solucion: actual.solucion?.texto || '', equipo: actual.equipoNombre, item: actual.itemTexto }
  });
  return { ok: true, desvio: next.find((d) => d.id === desvioId), desvios: next };
}

export function rechazarSolucion(desvioId, { motivo = '', quien = '' } = {}) {
  const desvios = getDesvios();
  const actual = desvios.find((d) => d.id === desvioId);
  if (!actual) return { ok: false, error: 'Desvío no encontrado.' };
  if (actual.estado !== 'resuelto') return { ok: false, error: 'Solo se puede rechazar una solución pendiente de verificación.' };
  const textoMotivo = String(motivo || '').trim();
  if (!textoMotivo) return { ok: false, error: 'Indicá el motivo del rechazo.' };
  const ahora = new Date();
  const nombre = String(quien || quienPorDefecto()).trim();
  const next = desvios.map((d) =>
    d.id === desvioId
      ? {
          ...d,
          estado: 'abierto',
          solucion: null,
          verificacion: { resultado: 'rechazado', nota: textoMotivo, quien: nombre, fechaISO: ahora.toISOString(), fecha: ahora.toLocaleString('es-AR') },
          actualizadoEn: ahora.toISOString()
        }
      : d
  );
  if (!escribir(CLAVE_DESVIOS, next)) return { ok: false, error: 'No se pudo guardar el rechazo.' };
  registrarEvento({
    accion: 'Rechazo',
    tipo: 'Desvío',
    quien: nombre,
    detalle: `Solución rechazada — ${actual.equipoNombre} (${actual.equipoCodigo})`,
    refId: desvioId,
    campos: { motivo: textoMotivo, solucionRechazada: actual.solucion?.texto || '', equipo: actual.equipoNombre, item: actual.itemTexto }
  });
  return { ok: true, desvio: next.find((d) => d.id === desvioId), desvios: next };
}

export function getResumenDesvios() {
  const desvios = getDesvios();
  const abiertos = desvios.filter((d) => d.estado === 'abierto');
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const vencidos = abiertos.filter((d) => d.fechaLimite && new Date(`${d.fechaLimite}T00:00:00`) < hoy).length;
  return {
    total: desvios.length,
    abiertos: abiertos.length,
    altoRiesgo: abiertos.filter((d) => d.riesgo === 'Alto').length,
    enVerificacion: desvios.filter((d) => d.estado === 'resuelto').length,
    cerrados: desvios.filter((d) => d.estado === 'cerrado').length,
    vencidos
  };
}

export function getInspeccionesDeEquipo(equipoId) {
  return getInspecciones().filter((i) => i.equipoId === equipoId);
}
