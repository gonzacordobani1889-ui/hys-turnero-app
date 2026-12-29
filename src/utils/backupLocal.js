// src/utils/backupLocal.js
// Exportación e importación de respaldo completo (JSON) de todos los datos guardados en LocalStorage.

import { notificarCambioDatos } from './eventosDatos';

export const CLAVES_RESPALDO = [
  'hys_permisos_emitidos_v1',
  'hys_documentos_v1',
  'hys_legajo_digital_v1',
  'hys_perfil_profesional_v1',
  'hys_equipos_v1',
  'hys_inspecciones_v1',
  'hys_desvios_v1',
  'hys_trazabilidad_v1',
  'hys_epp_entregas_v1',
  'hys_planilla_registros_v1'
];

export function exportarRespaldoJSON() {
  const payload = {
    app: 'hys-panel',
    version: 2,
    exportadoEn: new Date().toISOString(),
    datos: {}
  };
  CLAVES_RESPALDO.forEach((clave) => {
    try {
      const val = localStorage.getItem(clave);
      if (val) payload.datos[clave] = JSON.parse(val);
    } catch {
      /* noop */
    }
  });

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const fecha = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `RESPALDO_HYS_PANEL_${fecha}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importarRespaldoJSON(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || !parsed.datos) {
    throw new Error('El archivo no tiene el formato de respaldo válido.');
  }
  let restauradas = 0;
  CLAVES_RESPALDO.forEach((clave) => {
    if (parsed.datos[clave] !== undefined) {
      localStorage.setItem(clave, JSON.stringify(parsed.datos[clave]));
      restauradas += 1;
    }
  });
  notificarCambioDatos();
  return restauradas;
}
