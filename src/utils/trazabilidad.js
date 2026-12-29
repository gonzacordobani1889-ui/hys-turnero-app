// src/utils/trazabilidad.js
// Registro de auditoría de la app: qué pasó, cuándo y quién lo hizo.
// Se guarda en LocalStorage (offline) y se incluye en el respaldo JSON.

import { getPerfilProfesional } from './perfilProfesional';
import { notificarCambioDatos } from './eventosDatos';

const CLAVE = 'hys_trazabilidad_v1';
const MAX_EVENTOS = 2000;

const esPwa = () => {
  try {
    return typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches;
  } catch {
    return false;
  }
};

export function getEventos() {
  try {
    const raw = localStorage.getItem(CLAVE);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error al leer la trazabilidad:', err);
    return [];
  }
}

export function getEventosPorRef(refId) {
  if (!refId) return [];
  return getEventos()
    .filter((e) => e.refId === refId)
    .sort((a, b) => String(a.fechaISO).localeCompare(String(b.fechaISO)));
}

export function registrarEvento({
  accion = 'Creación',
  tipo = 'Registro',
  quien = '',
  detalle = '',
  origen = '',
  refId = null,
  campos = null
} = {}) {
  try {
    const eventos = getEventos();
    const ahora = new Date();
    const evento = {
      id: `EV-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      fechaISO: ahora.toISOString(),
      fecha: ahora.toLocaleString('es-AR'),
      accion,
      tipo,
      quien: String(quien || getPerfilProfesional().nombre || 'Usuario').trim(),
      origen: origen || (esPwa() ? 'PWA' : 'Web'),
      detalle: String(detalle || ''),
      refId,
      campos: campos && typeof campos === 'object' ? campos : null
    };
    const nuevos = [evento, ...eventos].slice(0, MAX_EVENTOS);
    localStorage.setItem(CLAVE, JSON.stringify(nuevos));
    notificarCambioDatos();
    return evento;
  } catch (err) {
    console.error('Error al registrar evento de trazabilidad:', err);
    return null;
  }
}

export function limpiarEventos() {
  try {
    localStorage.removeItem(CLAVE);
    notificarCambioDatos();
    return true;
  } catch {
    return false;
  }
}
