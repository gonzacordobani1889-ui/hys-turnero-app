// src/utils/storagePlanillas.js
// Persistencia de planillas completadas (registros):
//  1) Local: localStorage `hys_planilla_registros_v1` (incluida en el respaldo automático JSON).
//  2) Nube: Supabase tabla `planilla_registros` + PDF en bucket `planillas-archivos`
//     (requiere haber corrido supabase/planillas.sql). Si la tabla no existe,
//     el registro igual queda local y en el respaldo automático.
//  Al reimprimir se regenera el PDF con el mismo código y el encabezado guardado.

import { notificarCambioDatos } from './eventosDatos';
import { supabase } from './supabaseClient';
import { getSesion, estaSyncActivo } from './cloudBackup';
import { generarPlanillaPDF } from './generarPlanillaPDF';

const CLAVE = 'hys_planilla_registros_v1';
const BUCKET = 'planillas-archivos';
const MAX_REGISTROS = 300;

export function getRegistrosPlanillas() {
  try {
    const raw = localStorage.getItem(CLAVE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function guardarRegistroLocal(registro) {
  const actuales = getRegistrosPlanillas();
  const siguiente = [registro, ...actuales.filter((r) => r.codigo !== registro.codigo)].slice(
    0,
    MAX_REGISTROS
  );
  try {
    localStorage.setItem(CLAVE, JSON.stringify(siguiente));
    notificarCambioDatos();
    return { ok: true, registros: siguiente };
  } catch (e) {
    console.error('No se pudo guardar la planilla en el dispositivo', e);
    return { ok: false, registros: actuales, error: e?.message || 'Sin espacio en el dispositivo' };
  }
}

function esTablaFaltante(error) {
  const msg = String(error?.message || '');
  return (
    error?.code === '42P01' ||
    error?.code === 'PGRST205' ||
    /planilla_registros/i.test(msg) ||
    /Could not find the table/i.test(msg) ||
    /relation .* does not exist/i.test(msg)
  );
}

/**
 * Guarda el registro en Supabase (tabla + PDF en Storage).
 * Devuelve { estado, detalle, pdfPath, respaldoActivo }:
 *  - 'db'       guardado en la tabla planilla_registros (y PDF en Storage si se pudo)
 *  - 'respaldo' no se pudo la tabla/bucket, pero el respaldo automático está activo
 *  - 'local'    solo local (sin sesión o sin respaldo activo)
 *  - 'error'    error inesperado de base de datos
 */
export async function guardarRegistroEnNube({ registro, pdfBlob }) {
  const sesion = await getSesion();
  if (!sesion || !supabase) {
    return { estado: 'local', detalle: 'sin-sesion', pdfPath: null, respaldoActivo: false };
  }

  const userId = sesion.user.id;
  const respaldoActivo = estaSyncActivo(userId);
  let pdfPath = null;

  // 1) Subir el PDF a Storage (si el bucket existe; si no, se ignora)
  if (pdfBlob) {
    try {
      const ruta = `${userId}/registros/${registro.codigo}.pdf`;
      const { error } = await supabase.storage.from(BUCKET).upload(ruta, pdfBlob, {
        contentType: 'application/pdf',
        upsert: true
      });
      if (!error) pdfPath = ruta;
    } catch {
      /* el bucket puede no existir todavía; no es bloqueante */
    }
  }

  // 2) Guardar la fila en planilla_registros
  const fila = {
    user_id: userId,
    planilla_id: null,
    planilla_nombre: registro.plantillaNombre,
    planilla_version: parseInt(registro.plantillaVersion, 10) || 1,
    schema_snapshot: registro.schemaSnapshot,
    encabezado_snapshot: registro.encabezadoSnapshot,
    data: {
      datos: registro.datos || {},
      respuestas: registro.respuestas || {},
      checks: registro.checks || {},
      textos: registro.textos || {},
      tablas: registro.tablas || {},
      matrices: registro.matrices || {},
      firmas: registro.firmas || {},
      modoEmisor: registro.modoEmisor || 'personal',
      incluirContacto: !!registro.incluirContacto
    },
    empresa: registro.empresa || null,
    obra: registro.obra || null,
    fecha: registro.fecha || null,
    estado: 'finalizado',
    codigo: registro.codigo,
    finalizado_en: registro.creadoEn || new Date().toISOString(),
    pdf_path: pdfPath
  };

  try {
    const { error } = await supabase
      .from('planilla_registros')
      .upsert(fila, { onConflict: 'codigo' });
    if (error) {
      if (esTablaFaltante(error)) {
        return {
          estado: respaldoActivo ? 'respaldo' : 'local',
          detalle: 'sin-tabla',
          pdfPath,
          respaldoActivo
        };
      }
      return {
        estado: 'error',
        detalle: error.message || 'Error de base de datos',
        pdfPath,
        respaldoActivo
      };
    }
    return { estado: 'db', detalle: '', pdfPath, respaldoActivo };
  } catch (e) {
    return {
      estado: 'error',
      detalle: e?.message || 'Error de conexión',
      pdfPath,
      respaldoActivo
    };
  }
}

export async function listarRegistrosNube() {
  const sesion = await getSesion();
  if (!sesion || !supabase) return [];
  try {
    const { data, error } = await supabase
      .from('planilla_registros')
      .select('*')
      .eq('user_id', sesion.user.id)
      .order('creado_en', { ascending: false })
      .limit(200);
    if (error || !Array.isArray(data)) return [];
    return data.map((row) => ({
      id: row.id,
      codigo: row.codigo || '',
      plantillaId: row.schema_snapshot?.id || null,
      plantillaNombre: row.planilla_nombre || 'Planilla',
      plantillaVersion: row.planilla_version,
      tipo: row.schema_snapshot?.tipo || 'modelo',
      categoria: row.schema_snapshot?.categoria || '',
      baseLegal: row.schema_snapshot?.baseLegal || [],
      schemaSnapshot: row.schema_snapshot || null,
      datos: row.data?.datos || {},
      respuestas: row.data?.respuestas || {},
      checks: row.data?.checks || {},
      textos: row.data?.textos || {},
      tablas: row.data?.tablas || {},
      matrices: row.data?.matrices || {},
      firmas: row.data?.firmas || {},
      modoEmisor: row.data?.modoEmisor || 'personal',
      incluirContacto: !!row.data?.incluirContacto,
      encabezadoSnapshot: row.encabezado_snapshot || {},
      empresa: row.empresa || '',
      obra: row.obra || '',
      fecha: row.fecha || '',
      creadoEn: row.finalizado_en || row.creado_en || '',
      estadoNube: 'db',
      pdfPath: row.pdf_path || null
    }));
  } catch {
    return [];
  }
}

// Mezcla registros locales + de la nube (por código). Los locales tienen todo el detalle.
export async function obtenerRegistrosPlanillas() {
  const locales = getRegistrosPlanillas();
  let nube = [];
  try {
    nube = await listarRegistrosNube();
  } catch {
    nube = [];
  }
  const porCodigo = new Map();
  nube.forEach((r) => {
    if (r.codigo) porCodigo.set(r.codigo, r);
  });
  locales.forEach((r) => {
    const enNube = r.codigo ? porCodigo.get(r.codigo) : null;
    porCodigo.set(r.codigo || r.id, {
      ...r,
      estadoNube: enNube ? 'db' : r.estadoNube || 'local',
      pdfPath: enNube?.pdfPath || r.pdfPath || null
    });
  });
  return [...porCodigo.values()].sort((a, b) =>
    String(b.creadoEn || '').localeCompare(String(a.creadoEn || ''))
  );
}

// Regenera y descarga el PDF de un registro guardado (mismo código y encabezado).
export function descargarPDFRegistro(registro) {
  if (!registro?.schemaSnapshot) {
    throw new Error('La planilla guardada no tiene la definición para regenerar el PDF.');
  }
  return generarPlanillaPDF({
    plantilla: registro.schemaSnapshot,
    datos: registro.datos || {},
    respuestas: registro.respuestas || {},
    checks: registro.checks || {},
    textos: registro.textos || {},
    tablas: registro.tablas || {},
    matrices: registro.matrices || {},
    firmas: registro.firmas || {},
    modoEmisor: registro.modoEmisor || 'personal',
    incluirContacto: !!registro.incluirContacto,
    perfil: registro.encabezadoSnapshot || null,
    codigo: registro.codigo,
    descargar: true
  });
}
