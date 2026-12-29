// src/utils/storageEpp.js
// Persistencia offline de las constancias de entrega de EPP (Res. SRT 299/11).
// Cada entrega queda registrada con los elementos entregados, la firma del
// trabajador y el responsable de la entrega; además se registra en la trazabilidad.

import { EPP_ITEMS } from '../data/epp';
import { registrarEvento } from './trazabilidad';
import { getPerfilProfesional } from './perfilProfesional';
import { notificarCambioDatos } from './eventosDatos';

const CLAVE = 'hys_epp_entregas_v1';

export function getEntregasEpp() {
  try {
    const raw = localStorage.getItem(CLAVE);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error al leer entregas de EPP:', err);
    return [];
  }
}

function guardar(entregas) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(entregas));
    notificarCambioDatos();
    return true;
  } catch (err) {
    console.error('Error al guardar entrega de EPP:', err);
    return false;
  }
}

/**
 * @param {{ trabajador: { nombre: string, dni: string, puesto: string }, empresa: string, direccion: string, fecha: string, items: Array<{ id: string, entregado: boolean }>, observaciones: string, entregadoPor: string, firma: string }} datos
 */
export function guardarEntregaEpp(datos = {}) {
  const entregas = getEntregasEpp();
  const trabajador = datos.trabajador || {};
  const nombre = String(trabajador.nombre || '').trim();
  const dni = String(trabajador.dni || '').trim();
  if (!nombre) return { ok: false, error: 'Ingresá el nombre del trabajador.' };
  if (!dni) return { ok: false, error: 'Ingresá el DNI del trabajador.' };
  const seleccionados = (datos.items || []).filter((i) => i.entregado);
  if (seleccionados.length === 0) return { ok: false, error: 'Marcá al menos un EPP entregado.' };
  if (!datos.firma) return { ok: false, error: 'Se requiere la firma del trabajador.' };
  const entregadoPor = String(datos.entregadoPor || getPerfilProfesional().nombre || 'Usuario').trim();
  const ahora = new Date();
  const id = `EPP-${ahora.getTime().toString().slice(-6)}`;
  const items = EPP_ITEMS.map((epp) => {
    const sel = seleccionados.find((s) => s.id === epp.id);
    if (!sel) return null;
    return {
      id: epp.id,
      categoria: epp.categoria,
      nombre: epp.nombre,
      norma: epp.norma,
      observacion: String(sel.observacion || '').trim()
    };
  }).filter(Boolean);
  const entrega = {
    id,
    fecha: datos.fecha || ahora.toLocaleDateString('es-AR'),
    fechaISO: ahora.toISOString(),
    trabajador: {
      nombre,
      dni,
      puesto: String(trabajador.puesto || '').trim()
    },
    empresa: String(datos.empresa || '').trim(),
    direccion: String(datos.direccion || '').trim(),
    items,
    observaciones: String(datos.observaciones || '').trim(),
    entregadoPor,
    firma: datos.firma,
    creadoEn: ahora.toISOString()
  };
  const next = [entrega, ...entregas];
  if (!guardar(next)) {
    return { ok: false, error: 'No hay espacio en el dispositivo para guardar la entrega.' };
  }
  registrarEvento({
    accion: 'Creación',
    tipo: 'Entrega de EPP',
    quien: entregadoPor,
    detalle: `Entrega a ${nombre} (DNI ${dni}) — ${items.length} EPP`,
    refId: id,
    campos: {
      trabajador: nombre,
      dni,
      puesto: entrega.trabajador.puesto,
      empresa: entrega.empresa,
      direccion: entrega.direccion,
      fecha: entrega.fecha,
      items: items.map((i) => i.nombre).join(' · '),
      observaciones: entrega.observaciones,
      firmaTrabajador: 'adjunta'
    }
  });
  return { ok: true, entrega, entregas: next };
}

export function eliminarEntregaEpp(id) {
  const entregas = getEntregasEpp();
  const actual = entregas.find((e) => e.id === id);
  if (!actual) return { ok: false, error: 'Entrega no encontrada.' };
  const next = entregas.filter((e) => e.id !== id);
  if (!guardar(next)) return { ok: false, error: 'No se pudo eliminar la entrega.' };
  registrarEvento({
    accion: 'Eliminación',
    tipo: 'Entrega de EPP',
    quien: getPerfilProfesional().nombre || 'Usuario',
    detalle: `Entrega a ${actual.trabajador?.nombre || ''} (${actual.id})`,
    refId: id,
    campos: { id }
  });
  return { ok: true, entregas: next };
}
