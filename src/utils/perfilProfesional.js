// src/utils/perfilProfesional.js
// Perfil configurable del profesional de Higiene y Seguridad (se imprime en encabezados PDF).
// Guardado localmente en el dispositivo para no tener que reescribirlo en cada planilla.

import { notificarCambioDatos } from './eventosDatos';

const CLAVE_PERFIL = 'hys_perfil_profesional_v1';

export const PERFIL_DEFAULT = {
  nombre: 'Felipe René',
  titulo: 'Higiene y Seguridad en el Trabajo',
  matricula: '',
  localidad: '',
  email: '',
  telefono: '',
  leyendaPie: 'Sistema de Gestión de Higiene y Seguridad en el Trabajo'
};

export function getPerfilProfesional() {
  try {
    const raw = localStorage.getItem(CLAVE_PERFIL);
    if (!raw) return { ...PERFIL_DEFAULT };
    const parsed = JSON.parse(raw);
    return { ...PERFIL_DEFAULT, ...parsed };
  } catch {
    return { ...PERFIL_DEFAULT };
  }
}

export function guardarPerfilProfesional(perfil) {
  try {
    const merged = { ...PERFIL_DEFAULT, ...perfil };
    localStorage.setItem(CLAVE_PERFIL, JSON.stringify(merged));
    notificarCambioDatos();
    return merged;
  } catch {
    return perfil;
  }
}
