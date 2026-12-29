// src/utils/cloudBackup.js
// Respaldo automático en Supabase Storage (bucket privado "respaldos").
// - El snapshot incluye todas las claves de datos locales (fotos incluidas).
// - Cada usuario autenticado solo puede leer/escribir su carpeta (RLS).
// - La sincronización sube cambios con debounce y permite restaurar en un
//   dispositivo nuevo. El dispositivo local sigue siendo la fuente de verdad offline.

import { supabase, supabaseConfigurado, SUPABASE_URL, SUPABASE_KEY } from './supabaseClient';
import { CLAVES_RESPALDO } from './backupLocal';
import { notificarEstadoNube } from './eventosDatos';

const CLAVE_DISPOSITIVO = 'hys_dispositivo_id_v1';
const CLAVE_SYNC_ACTIVO = 'hys_cloud_sync_activo_v1';
const CLAVE_HASH = 'hys_cloud_ultimo_hash_v1';
const CLAVE_ULTIMO_RESPALDO = 'hys_cloud_ultimo_respaldo_v1';
const BUCKET = 'respaldos';
const ARCHIVO = 'respaldo.json';

export function getDispositivoId() {
  try {
    let id = localStorage.getItem(CLAVE_DISPOSITIVO);
    if (!id) {
      id = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLAVE_DISPOSITIVO, id);
    }
    return id;
  } catch {
    return 'dev-desconocido';
  }
}

// ---------- Snapshot local ----------

export function leerSnapshotLocal() {
  const datos = {};
  CLAVES_RESPALDO.forEach((clave) => {
    try {
      const raw = localStorage.getItem(clave);
      if (raw) datos[clave] = JSON.parse(raw);
    } catch {
      /* noop */
    }
  });
  return {
    app: 'hys-panel',
    version: 3,
    exportadoEn: new Date().toISOString(),
    dispositivoId: getDispositivoId(),
    datos
  };
}

const hashTexto = (texto) => {
  let h = 5381;
  for (let i = 0; i < texto.length; i += 1) {
    h = ((h << 5) + h + texto.charCodeAt(i)) >>> 0;
  }
  return `${texto.length}-${h.toString(36)}`;
};

export function hashSnapshotLocal() {
  const snap = leerSnapshotLocal();
  return hashTexto(JSON.stringify(snap.datos));
}

export function aplicarSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || !snapshot.datos || typeof snapshot.datos !== 'object') {
    throw new Error('El respaldo no tiene un formato válido.');
  }
  let aplicadas = 0;
  CLAVES_RESPALDO.forEach((clave) => {
    if (snapshot.datos[clave] !== undefined) {
      localStorage.setItem(clave, JSON.stringify(snapshot.datos[clave]));
      aplicadas += 1;
    } else {
      localStorage.removeItem(clave);
    }
  });
  return aplicadas;
}

// ---------- Estado de sincronización por dispositivo ----------

export function estaSyncActivo(userId) {
  if (!userId) return false;
  try {
    return localStorage.getItem(CLAVE_SYNC_ACTIVO) === `${userId}:${getDispositivoId()}`;
  } catch {
    return false;
  }
}

export function activarSync(userId) {
  if (!userId) return;
  try {
    localStorage.setItem(CLAVE_SYNC_ACTIVO, `${userId}:${getDispositivoId()}`);
  } catch {
    /* noop */
  }
}

export function desactivarSync() {
  try {
    localStorage.removeItem(CLAVE_SYNC_ACTIVO);
  } catch {
    /* noop */
  }
}

export function getUltimoRespaldoNube() {
  try {
    const raw = localStorage.getItem(CLAVE_ULTIMO_RESPALDO);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function guardarUltimoRespaldo(info) {
  try {
    localStorage.setItem(CLAVE_ULTIMO_RESPALDO, JSON.stringify(info));
  } catch {
    /* noop */
  }
}

// ---------- Operaciones en la nube ----------

export async function infoRespaldo(userId) {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase.storage.from(BUCKET).list(userId, { limit: 20 });
    if (error || !Array.isArray(data)) return null;
    const archivo = data.find((f) => f.name === ARCHIVO);
    if (!archivo) return null;
    return {
      actualizadoEn: archivo.updated_at || archivo.created_at || null,
      bytes: archivo.metadata?.size || 0
    };
  } catch {
    return null;
  }
}

export async function subirRespaldo(userId) {
  if (!supabase || !userId) return { ok: false, error: 'La nube no está configurada.' };
  try {
    const snapshot = leerSnapshotLocal();
    const json = JSON.stringify(snapshot);
    const blob = new Blob([json], { type: 'application/json' });
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(`${userId}/${ARCHIVO}`, blob, { upsert: true, contentType: 'application/json', cacheControl: '0' });
    if (error) {
      return { ok: false, error: traducirErrorStorage(error) };
    }
    const hash = hashTexto(JSON.stringify(snapshot.datos));
    try {
      localStorage.setItem(CLAVE_HASH, hash);
    } catch {
      /* noop */
    }
    const info = {
      fechaISO: new Date().toISOString(),
      fecha: new Date().toLocaleString('es-AR'),
      bytes: json.length
    };
    guardarUltimoRespaldo(info);
    notificarEstadoNube({ estado: 'sincronizado', ...info });
    return { ok: true, ...info };
  } catch (err) {
    return { ok: false, error: err?.message || 'No se pudo subir el respaldo.' };
  }
}

export async function subirSiCambio(userId) {
  if (!supabase || !userId) return { subido: false };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { subido: false, offline: true };
  let previo = null;
  try {
    previo = localStorage.getItem(CLAVE_HASH);
  } catch {
    /* noop */
  }
  if (previo && previo === hashSnapshotLocal()) {
    return { subido: false, sinCambios: true };
  }
  return subirRespaldo(userId);
}

export async function descargarRespaldo(userId) {
  if (!supabase || !userId) return { ok: false, error: 'La nube no está configurada.' };
  try {
    const { data, error } = await supabase.storage.from(BUCKET).download(`${userId}/${ARCHIVO}`);
    if (error || !data) return { ok: false, error: traducirErrorStorage(error) };
    const texto = await data.text();
    let snapshot;
    try {
      snapshot = JSON.parse(texto);
    } catch {
      return { ok: false, error: 'El respaldo en la nube está dañado y no se puede leer.' };
    }
    if (!snapshot?.datos) return { ok: false, error: 'El respaldo en la nube no tiene datos válidos.' };
    return { ok: true, snapshot };
  } catch (err) {
    return { ok: false, error: err?.message || 'No se pudo descargar el respaldo.' };
  }
}

export async function evaluarEstadoNube(userId) {
  const info = await infoRespaldo(userId);
  if (!info) {
    return { hayNube: false, info: null, mismoDispositivo: false, activo: estaSyncActivo(userId) };
  }
  const res = await descargarRespaldo(userId);
  const mismoDispositivo = Boolean(res.ok && res.snapshot?.dispositivoId === getDispositivoId());
  return {
    hayNube: true,
    info,
    mismoDispositivo,
    activo: estaSyncActivo(userId),
    snapshot: res.ok ? res.snapshot : null
  };
}

// ---------- Autenticación ----------

export async function getSesion() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session || null;
  } catch {
    return null;
  }
}

export async function iniciarSesionEmail(email, password) {
  if (!supabase) return { ok: false, error: 'La nube no está configurada.' };
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email || '').trim(),
      password: String(password || '')
    });
    if (error) return { ok: false, error: traducirErrorAuth(error) };
    return { ok: true, session: data.session };
  } catch (err) {
    return { ok: false, error: err?.message || 'No se pudo iniciar sesión.' };
  }
}

export async function iniciarSesionGoogle() {
  if (!supabase) return { ok: false, error: 'La nube no está configurada.' };
  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, queryParams: { prompt: 'select_account' } }
    });
    if (error) return { ok: false, error: traducirErrorAuth(error) };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'No se pudo iniciar el login con Google.' };
  }
}

export async function cerrarSesion() {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    /* noop */
  }
  desactivarSync();
}

export async function googleDisponible() {
  if (!supabaseConfigurado) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } });
    if (!r.ok) return false;
    const j = await r.json();
    return Boolean(j?.external?.google);
  } catch {
    return false;
  }
}

function traducirErrorAuth(error) {
  const msg = String(error?.message || error || '');
  const code = String(error?.code || '');
  if (/Invalid login credentials/i.test(msg) || code === 'invalid_credentials') {
    return 'Email o contraseña incorrectos.';
  }
  if (/Email not confirmed/i.test(msg) || code === 'email_not_confirmed') {
    return 'El email todavía no está confirmado. Confirmalo desde tu correo o creá el usuario con "Auto Confirm" en Supabase.';
  }
  if (/provider is not enabled|Unsupported provider|not enabled/i.test(msg)) {
    return 'El inicio de sesión con Google todavía no está habilitado en Supabase.';
  }
  return msg || 'No se pudo iniciar sesión.';
}

function traducirErrorStorage(error) {
  const msg = String(error?.message || '');
  if (/Bucket not found/i.test(msg)) return 'No existe el bucket "respaldos" en Supabase. Hay que correr el SQL de configuración.';
  if (/row-level security|not authorized|Unauthorized|permission/i.test(msg)) {
    return 'Sin permisos para acceder al respaldo. Revisá las políticas del bucket "respaldos".';
  }
  return msg || 'Error al acceder al respaldo en la nube.';
}
