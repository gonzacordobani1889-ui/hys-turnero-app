// src/utils/storageModelos.js
// Persistencia offline (LocalStorage) para los documentos de gestión:
// check de herramientas, ATS, APR, capacitaciones, etc.

import { registrarEvento } from './trazabilidad';
import { getPerfilProfesional } from './perfilProfesional';
import { notificarCambioDatos } from './eventosDatos';

const CLAVE = 'hys_documentos_v1';

const TIPO_LABEL = {
  'constancia-visita': 'Constancia de Visita',
  'control-contratistas': 'Control de Contratistas',
  'permiso-trabajo': 'Permiso Diario',
  capacitacion: 'Capacitación',
  ats: 'ATS',
  apr: 'APR',
  'check-herramientas': 'Check de Herramientas'
};

const quienDocumento = (doc) =>
  doc.responsable || doc.instructor || getPerfilProfesional().nombre || 'Usuario';

const detalleDocumento = (doc) =>
  doc.titulo || doc.empresa || doc.obra || doc.tarea || doc.capacitacion?.titulo || doc.id;

export function getDocumentos() {
  try {
    const data = localStorage.getItem(CLAVE);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al leer documentos:', error);
    return [];
  }
}

export function guardarDocumento(documento) {
  try {
    const actuales = getDocumentos();
    const nuevos = [documento, ...actuales];
    localStorage.setItem(CLAVE, JSON.stringify(nuevos));
    notificarCambioDatos();
    try {
      registrarEvento({
        accion: 'Creación',
        tipo: TIPO_LABEL[documento.tipo] || 'Documento',
        quien: quienDocumento(documento),
        detalle: detalleDocumento(documento),
        refId: documento.id,
        campos: {
          id: documento.id,
          tipo: documento.tipo,
          fecha: documento.fecha,
          obra: documento.obra,
          empresa: documento.empresa,
          responsable: documento.responsable,
          instructor: documento.instructor
        }
      });
    } catch {
      /* la trazabilidad nunca debe bloquear la emisión */
    }
    return nuevos;
  } catch (error) {
    console.error('Error al guardar documento:', error);
    return [];
  }
}

export function eliminarDocumento(id) {
  try {
    const actuales = getDocumentos();
    const filtrados = actuales.filter((d) => d.id !== id);
    localStorage.setItem(CLAVE, JSON.stringify(filtrados));
    notificarCambioDatos();
    return filtrados;
  } catch (error) {
    console.error('Error al eliminar documento:', error);
    return [];
  }
}
