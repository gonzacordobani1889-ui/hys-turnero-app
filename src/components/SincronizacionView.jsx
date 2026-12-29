// src/components/SincronizacionView.jsx
// Estado Offline / Online, respaldo automático en la nube (Supabase) y respaldo
// manual (JSON / Excel / importación).

import React, { useState, useEffect, useRef } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Download,
  Upload,
  CheckCircle2,
  Database,
  Cloud,
  CloudUpload,
  FileSpreadsheet,
  LogIn,
  LogOut,
  AlertTriangle,
  ShieldCheck,
  Mail
} from 'lucide-react';
import { getHistorialPermisos } from '../utils/storage';
import { getDocumentos } from '../utils/storageModelos';
import { getLegajoState } from '../utils/storageLegajo';
import { exportarRespaldoJSON, importarRespaldoJSON } from '../utils/backupLocal';
import { exportarTodoExcel } from '../utils/exportarDatos';
import { supabaseConfigurado, supabase } from '../utils/supabaseClient';
import {
  getSesion,
  iniciarSesionEmail,
  iniciarSesionGoogle,
  cerrarSesion,
  googleDisponible,
  evaluarEstadoNube,
  infoRespaldo,
  descargarRespaldo,
  aplicarSnapshot,
  subirRespaldo,
  activarSync,
  getUltimoRespaldoNube
} from '../utils/cloudBackup';
import { EVENTO_NUBE, notificarCambioDatos } from '../utils/eventosDatos';

const ESTADO_NUBE_INFO = {
  desconectado: { label: 'Sin sesión', cls: 'bg-slate-100 text-slate-600' },
  pendiente: { label: 'Pendiente de respaldo', cls: 'bg-amber-100 text-amber-800' },
  sincronizando: { label: 'Sincronizando…', cls: 'bg-blue-100 text-blue-800' },
  sincronizado: { label: 'Sincronizado', cls: 'bg-emerald-100 text-emerald-800' },
  offline: { label: 'Sin señal · se subirá al volver', cls: 'bg-slate-100 text-slate-600' },
  conflicto: { label: 'Conflicto entre dispositivos', cls: 'bg-amber-100 text-amber-800' },
  error: { label: 'Error de sincronización', cls: 'bg-rose-100 text-rose-800' }
};

const formatearFechaHora = (valor) => {
  if (!valor) return '';
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? String(valor) : d.toLocaleString('es-AR');
};

export default function SincronizacionView({ onDataRestored }) {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [mensaje, setMensaje] = useState('');
  const [resumen, setResumen] = useState({ pts: 0, docs: 0, legajos: 0, obras: 0 });
  const fileRef = useRef(null);

  // Nube
  const [sesion, setSesion] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(supabaseConfigurado);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorNube, setErrorNube] = useState('');
  const [mensajeNube, setMensajeNube] = useState('');
  const [infoNube, setInfoNube] = useState(null);
  const [estadoNube, setEstadoNube] = useState('desconectado');
  const [conflicto, setConflicto] = useState(false);
  const [googleOk, setGoogleOk] = useState(false);
  const [trabajandoNube, setTrabajandoNube] = useState(false);
  const userIdRef = useRef(null);

  const cargarResumen = () => {
    const legajo = getLegajoState();
    setResumen({
      pts: getHistorialPermisos().length,
      docs: getDocumentos().length,
      legajos: legajo.documentos.length,
      obras: legajo.obras.length
    });
  };

  const revisarNube = async (uid) => {
    if (!uid) return;
    try {
      const estado = await evaluarEstadoNube(uid);
      setInfoNube(estado.info || null);
      if (estado.activo) {
        setConflicto(false);
        setEstadoNube('sincronizado');
      } else if (estado.hayNube && !estado.mismoDispositivo) {
        setConflicto(true);
        setEstadoNube('conflicto');
      } else if (estado.hayNube) {
        setConflicto(false);
        setEstadoNube('sincronizado');
      } else {
        setConflicto(false);
        setEstadoNube('pendiente');
      }
    } catch (err) {
      setErrorNube(err?.message || 'No se pudo consultar la nube.');
    }
  };

  useEffect(() => {
    cargarResumen();
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    if (!supabaseConfigurado || !supabase) {
      setCargandoSesion(false);
      return undefined;
    }
    let activo = true;

    googleDisponible().then((ok) => {
      if (activo) setGoogleOk(ok);
    });

    const inicializar = async () => {
      const s = await getSesion();
      if (!activo) return;
      setSesion(s || null);
      userIdRef.current = s?.user?.id || null;
      setCargandoSesion(false);
      if (s?.user?.id) await revisarNube(s.user.id);
    };
    inicializar();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!activo) return;
      setSesion(s || null);
      userIdRef.current = s?.user?.id || null;
      setCargandoSesion(false);
      if (s?.user?.id) {
        setTimeout(() => {
          if (activo) revisarNube(s.user.id);
        }, 1200);
      } else {
        setInfoNube(null);
        setConflicto(false);
        setEstadoNube('desconectado');
      }
    });

    const onNube = (e) => {
      if (!activo) return;
      const d = e.detail || {};
      if (d.estado) setEstadoNube(d.estado);
      if (d.estado === 'sincronizado') {
        if (d.fecha) {
          setMensajeNube(`Respaldo en la nube actualizado (${d.fecha}).`);
          setErrorNube('');
        }
        if (d.estado === 'sincronizado' && d.nuevo) {
          setMensajeNube(`Respaldo inicial creado en la nube (${d.fecha || ''}).`);
        }
        const uid = userIdRef.current;
        if (uid) {
          infoRespaldo(uid).then((info) => {
            if (activo && info) setInfoNube(info);
          });
        }
      }
      if (d.estado === 'conflicto') setConflicto(true);
      if (d.estado === 'error' && d.error) setErrorNube(d.error);
    };
    window.addEventListener(EVENTO_NUBE, onNube);

    return () => {
      activo = false;
      window.removeEventListener(EVENTO_NUBE, onNube);
      try {
        sub.subscription.unsubscribe();
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImportar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const n = await importarRespaldoJSON(file);
      cargarResumen();
      setMensaje(`Respaldo restaurado correctamente (${n} módulos actualizados).`);
      if (onDataRestored) onDataRestored();
    } catch (err) {
      setMensaje(`Error al importar: ${err.message}`);
    }
    e.target.value = '';
  };

  // ---------- Acciones de la nube ----------

  const handleLoginEmail = async (e) => {
    e.preventDefault();
    setErrorNube('');
    setMensajeNube('');
    if (!email.trim() || !password) {
      setErrorNube('Ingresá email y contraseña.');
      return;
    }
    setTrabajandoNube(true);
    const res = await iniciarSesionEmail(email, password);
    setTrabajandoNube(false);
    if (!res.ok) {
      setErrorNube(res.error || 'No se pudo iniciar sesión.');
      return;
    }
    setSesion(res.session || null);
    userIdRef.current = res.session?.user?.id || null;
    setPassword('');
    setMensajeNube('Sesión iniciada. Sincronizando…');
    setTimeout(() => {
      if (res.session?.user?.id) revisarNube(res.session.user.id);
    }, 1600);
  };

  const handleGoogle = async () => {
    setErrorNube('');
    setMensajeNube('');
    setTrabajandoNube(true);
    const res = await iniciarSesionGoogle();
    setTrabajandoNube(false);
    if (!res.ok) setErrorNube(res.error || 'No se pudo iniciar con Google.');
  };

  const handleLogout = async () => {
    setTrabajandoNube(true);
    await cerrarSesion();
    setTrabajandoNube(false);
    setSesion(null);
    userIdRef.current = null;
    setInfoNube(null);
    setConflicto(false);
    setEstadoNube('desconectado');
    setMensajeNube('Sesión cerrada. Los datos siguen en este dispositivo.');
  };

  const handleSubirAhora = async () => {
    const uid = sesion?.user?.id;
    if (!uid) return;
    setTrabajandoNube(true);
    setErrorNube('');
    const res = await subirRespaldo(uid);
    setTrabajandoNube(false);
    if (!res.ok) {
      setErrorNube(res.error || 'No se pudo subir el respaldo.');
      return;
    }
    activarSync(uid);
    setConflicto(false);
    setEstadoNube('sincronizado');
    setMensajeNube(`Respaldo subido a la nube (${res.fecha}).`);
    const info = await infoRespaldo(uid);
    setInfoNube(info || null);
  };

  const handleRestaurar = async () => {
    const uid = sesion?.user?.id;
    if (!uid) return;
    if (
      !window.confirm(
        'Esto reemplaza los datos de este dispositivo por el respaldo de la nube. ¿Continuar? Asegurate de que este dispositivo no tenga datos nuevos sin respaldar.'
      )
    ) {
      return;
    }
    setTrabajandoNube(true);
    setErrorNube('');
    const res = await descargarRespaldo(uid);
    if (!res.ok) {
      setTrabajandoNube(false);
      setErrorNube(res.error || 'No se pudo descargar el respaldo.');
      return;
    }
    try {
      const n = aplicarSnapshot(res.snapshot);
      activarSync(uid);
      await subirRespaldo(uid);
      setConflicto(false);
      setEstadoNube('sincronizado');
      setMensajeNube(`Datos restaurados desde la nube (${n} módulos).`);
      cargarResumen();
      if (onDataRestored) onDataRestored();
      const info = await infoRespaldo(uid);
      setInfoNube(info || null);
      notificarCambioDatos();
    } catch (err) {
      setErrorNube(err?.message || 'No se pudo restaurar el respaldo.');
    } finally {
      setTrabajandoNube(false);
    }
  };

  // Solo cuentan los documentos realmente emitidos; los ítems del legajo son una checklist
  // (la mayoría son "faltante" al inicio) y se muestran aparte.
  const totalRegistros = resumen.pts + resumen.docs;
  const emailUsuario = sesion?.user?.email || '';
  const estadoInfo = ESTADO_NUBE_INFO[estadoNube] || ESTADO_NUBE_INFO.desconectado;
  const ultimoRespaldo = infoNube?.actualizadoEn || getUltimoRespaldoNube()?.fechaISO || null;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${online ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
            {online ? <Wifi className="w-6 h-6" /> : <WifiOff className="w-6 h-6" />}
          </div>
          <div>
            <span className={`text-[11px] font-black uppercase tracking-widest ${online ? 'text-emerald-700' : 'text-rose-700'}`}>
              {online ? 'Conectado · Online' : 'Sin señal · Modo Offline'}
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              Sincronización y Respaldo
            </h2>
          </div>
        </div>
        <button
          onClick={cargarResumen}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Actualizar estado</span>
        </button>
      </div>

      {mensaje && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      {/* Registros guardados localmente */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Registros emitidos</div>
          <div className="text-3xl font-black text-slate-900 mt-1">{totalRegistros}</div>
          <div className="text-[11px] text-slate-400">planillas, constancias, ATS/APR y checks</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Legajo Digital</div>
          <div className="text-3xl font-black text-blue-700 mt-1">{resumen.legajos}</div>
          <div className="text-[11px] text-slate-400">ítems de checklist en {resumen.obras} legajo{resumen.obras === 1 ? '' : 's'} (incluye faltantes)</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Planillas y Capacit.</div>
          <div className="text-3xl font-black text-emerald-700 mt-1">{resumen.docs}</div>
          <div className="text-[11px] text-slate-400">visitas, permisos, cursos, ATS/APR</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">PTS del Turnero</div>
          <div className="text-3xl font-black text-slate-800 mt-1">{resumen.pts}</div>
          <div className="text-[11px] text-slate-400">permisos emitidos</div>
        </div>
      </div>

      {/* Respaldo automático en la nube */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">Respaldo automático en la nube</h3>
              <p className="text-xs text-slate-500">
                Tus datos se guardan en el dispositivo y se copian solos a la nube cuando hay señal. Si cambiás de
                teléfono o se borran los datos del navegador, los recuperás iniciando sesión.
              </p>
            </div>
          </div>
          {supabaseConfigurado && (
            <span className={`text-[10px] font-black uppercase tracking-wide px-2.5 py-1 rounded-full ${estadoInfo.cls}`}>
              {estadoInfo.label}
            </span>
          )}
        </div>

        {!supabaseConfigurado ? (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl p-3 text-xs font-semibold">
            La nube no está configurada en este despliegue. Los datos siguen guardándose solo en este dispositivo;
            usá el respaldo manual (JSON/Excel) mientras tanto.
          </div>
        ) : cargandoSesion ? (
          <div className="text-xs text-slate-500">Consultando sesión…</div>
        ) : !sesion ? (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-600 leading-relaxed">
              <strong>Importante:</strong> sin iniciar sesión, los datos viven solo en este dispositivo. Iniciá sesión
              una vez para activar el respaldo automático.
            </div>

            {errorNube && (
              <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorNube}</span>
              </div>
            )}
            {mensajeNube && (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs font-semibold">
                {mensajeNube}
              </div>
            )}

            {/* Login con Google */}
            {googleOk ? (
              <>
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={trabajandoNube}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border-2 border-slate-300 text-slate-800 text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Continuar con Google</span>
                </button>
                <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  <span className="flex-1 h-px bg-slate-200" />
                  o con email
                  <span className="flex-1 h-px bg-slate-200" />
                </div>
              </>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-2.5 text-[11px] text-slate-500">
                El inicio con Google todavía no está habilitado en Supabase (Authentication → Providers → Google).
                Mientras tanto podés entrar con email y contraseña.
              </div>
            )}

            <form onSubmit={handleLoginEmail} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  autoComplete="username"
                  className="w-full pl-9 pr-3 border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                autoComplete="current-password"
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={trabajandoNube}
                className="sm:col-span-2 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
              >
                <LogIn className="w-4 h-4" />
                <span>{trabajandoNube ? 'Ingresando…' : 'Ingresar con email'}</span>
              </button>
            </form>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              El usuario se crea desde Supabase (Authentication → Users). Si querés usar Google, hay que habilitar el
              proveedor en Supabase; después acá aparece el botón “Continuar con Google”.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="text-xs">
                <div className="font-black text-slate-800">{emailUsuario}</div>
                <div className="text-[11px] text-slate-500">
                  {ultimoRespaldo
                    ? `Último respaldo en la nube: ${formatearFechaHora(ultimoRespaldo)}`
                    : 'Todavía no hay un respaldo en la nube para esta cuenta.'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                disabled={trabajandoNube}
                className="flex items-center gap-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>

            {errorNube && (
              <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorNube}</span>
              </div>
            )}
            {mensajeNube && (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3 rounded-xl text-xs font-semibold">
                {mensajeNube}
              </div>
            )}

            {conflicto && (
              <div className="bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-black flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Hay un respaldo en la nube de otro dispositivo
                </div>
                <p className="text-[11px] leading-relaxed">
                  Este dispositivo tiene datos propios y la nube tiene un respaldo anterior. Para no pisar nada,
                  elegí cuál conservar:
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleRestaurar}
                    disabled={trabajandoNube}
                    className="flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Restaurar la nube (reemplaza este dispositivo)</span>
                  </button>
                  <button
                    onClick={handleSubirAhora}
                    disabled={trabajandoNube}
                    className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-amber-300 text-amber-900 text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                  >
                    <CloudUpload className="w-4 h-4" />
                    <span>Subir los datos de este dispositivo</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleSubirAhora}
                disabled={trabajandoNube}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
              >
                <CloudUpload className="w-4 h-4" />
                <span>{trabajandoNube ? 'Trabajando…' : 'Subir respaldo ahora'}</span>
              </button>
              <button
                onClick={handleRestaurar}
                disabled={trabajandoNube}
                className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
              >
                <Download className="w-4 h-4" />
                <span>Restaurar desde la nube</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              <strong>Respaldo automático activo:</strong> cada cambio se sube a la nube (con unos segundos de espera)
              cuando hay señal. Si estás sin señal, los cambios quedan en el dispositivo y se suben al volver. Podés
              cerrar sesión cuando quieras; los datos locales siguen en el dispositivo.
            </p>
          </div>
        )}
      </div>

      {/* Respaldo manual JSON / Excel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-black text-slate-900">Respaldo manual (copia de seguridad adicional)</h3>
            <p className="text-xs text-slate-500">
              Descargá una copia completa en JSON (se puede importar en otro dispositivo) o todo en Excel para revisar
              y archivar. Sirve aunque no tengas sesión iniciada.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              exportarRespaldoJSON();
              setMensaje('Respaldo descargado en formato JSON.');
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
          >
            <Download className="w-4 h-4" />
            <span>Exportar respaldo completo (.json)</span>
          </button>
          <button
            onClick={() => {
              exportarTodoExcel();
              setMensaje('Libro Excel generado con equipos, inspecciones, desvíos, EPP, trazabilidad, planillas y legajo.');
            }}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Exportar todo a Excel (.xlsx)</span>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border-2 border-slate-300 text-slate-800 text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
          >
            <Upload className="w-4 h-4" />
            <span>Importar respaldo (.json)</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportar}
            className="hidden"
          />
        </div>
      </div>

      {/* Cómo se protegen los datos */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-5 flex items-start gap-3">
        <ShieldCheck className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="text-sm font-black">¿Cómo se protegen los datos?</h3>
          <ol className="text-xs text-slate-300 leading-relaxed list-decimal pl-4 space-y-0.5">
            <li>En el dispositivo: la app funciona 100 % offline y guarda todo localmente.</li>
            <li>En la nube: al iniciar sesión, cada cambio se respalda automáticamente en Supabase (privado de tu cuenta).</li>
            <li>En tus manos: respaldo manual JSON/Excel cuando quieras, y restauración en un teléfono nuevo.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
