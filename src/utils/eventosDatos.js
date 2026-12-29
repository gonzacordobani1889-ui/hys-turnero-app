// src/utils/eventosDatos.js
// Eventos internos para avisar que hubo cambios en los datos locales (dispara el
// respaldo automático en la nube) y para comunicar el estado de la nube a la UI.

export const EVENTO_DATOS = 'hys:datos-cambiaron';
export const EVENTO_NUBE = 'hys:nube-estado';

export function notificarCambioDatos() {
  try {
    window.dispatchEvent(new CustomEvent(EVENTO_DATOS));
  } catch {
    /* noop */
  }
}

export function notificarEstadoNube(detalle = {}) {
  try {
    window.dispatchEvent(new CustomEvent(EVENTO_NUBE, { detail: detalle }));
  } catch {
    /* noop */
  }
}
