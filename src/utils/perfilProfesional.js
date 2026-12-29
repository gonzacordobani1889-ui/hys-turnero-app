// src/utils/perfilProfesional.js
// Perfil configurable del profesional de Higiene y Seguridad (se imprime en encabezados PDF).
// Guardado localmente en el dispositivo para no tener que reescribirlo en cada planilla.
// Privacidad: el email y el teléfono NO se imprimen por defecto en los PDFs.
// Se habilitan con `mostrarContacto` (interruptor del perfil) o por planilla/registro.

import { notificarCambioDatos } from './eventosDatos.js';

const CLAVE_PERFIL = 'hys_perfil_profesional_v1';

export const PERFIL_DEFAULT = {
  nombre: 'Felipe René',
  titulo: 'Higiene y Seguridad en el Trabajo',
  matricula: '',
  matriculaEntidad: '',
  localidad: '',
  email: '',
  telefono: '',
  mostrarContacto: false,
  // Empresa emisora (opcional): se usa cuando la planilla se emite bajo una empresa/servicio.
  empresaNombre: '',
  empresaCuit: '',
  empresaDireccion: '',
  empresaLocalidad: '',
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

// "Mat.: CPHSSO L2-11029-9" (o solo el número si no cargó la entidad)
export function lineaMatricula(perfil = {}) {
  const entidad = (perfil.matriculaEntidad || '').trim();
  const numero = (perfil.matricula || '').trim();
  if (!entidad && !numero) return '';
  return `Mat.: ${[entidad, numero].filter(Boolean).join(' ')}`;
}

// Línea de contacto. Devuelve '' si el contacto no está habilitado (privacidad por defecto).
export function contactoPerfil(perfil = {}, forzar = null) {
  const mostrar = forzar === null ? !!perfil.mostrarContacto : !!forzar;
  if (!mostrar) return '';
  return [perfil.email || null, perfil.telefono || null].filter(Boolean).join(' · ');
}

export function hayEmpresaEmisora(perfil = {}) {
  return !!(perfil.empresaNombre || '').trim();
}
