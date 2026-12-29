// src/components/PlanillaRunner.jsx
// Completa una plantilla de la biblioteca de Planillas (campos, checklists, EPP/riesgos,
// tablas, firmas) y genera el PDF con el encabezado del emisor.
// Fase A: no guarda el registro en Supabase todavía; genera el PDF.

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  FileText,
  Building2,
  User,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  Download
} from 'lucide-react';
import { getPlantilla } from '../data/plantillasOficiales';
import { codigosBaseLegal } from '../data/normas';
import {
  getPerfilProfesional,
  lineaMatricula,
  hayEmpresaEmisora
} from '../utils/perfilProfesional';
import { generarPlanillaPDF } from '../utils/generarPlanillaPDF';
import { guardarRegistroLocal, guardarRegistroEnNube } from '../utils/storagePlanillas';
import SignaturePad from './SignaturePad';

const SPAN = {
  4: 'sm:col-span-4',
  6: 'sm:col-span-6',
  8: 'sm:col-span-8',
  12: 'sm:col-span-12'
};

function hoyISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function inicializar(plantilla) {
  const datos = {};
  for (const campo of plantilla.campos || []) {
    datos[campo.id] = campo.tipo === 'fecha' ? hoyISO() : '';
  }
  const tablas = {};
  for (const seccion of plantilla.secciones || []) {
    if (seccion.tipo === 'tabla') {
      tablas[seccion.id] = Array.from({ length: seccion.filas || 1 }, () => {
        const fila = {};
        for (const col of seccion.columnas || []) fila[col.id] = '';
        return fila;
      });
    }
  }
  return { datos, tablas };
}

export default function PlanillaRunner({ plantillaId, onBack }) {
  const plantilla = useMemo(() => getPlantilla(plantillaId), [plantillaId]);
  const perfil = useMemo(() => getPerfilProfesional(), []);
  const empresaDisponible = hayEmpresaEmisora(perfil);

  const [estado, setEstado] = useState(() => (plantilla ? inicializar(plantilla) : { datos: {}, tablas: {} }));
  const [respuestas, setRespuestas] = useState({});
  const [checks, setChecks] = useState({});
  const [textos, setTextos] = useState({});
  const [matrices, setMatrices] = useState({});
  const [firmas, setFirmas] = useState({});
  const [modoEmisor, setModoEmisor] = useState('personal');
  const [incluirContacto, setIncluirContacto] = useState(false);
  const [error, setError] = useState('');
  const [emitido, setEmitido] = useState(null);
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [plantillaId]);

  if (!plantilla) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <p className="text-sm text-slate-600">No se encontró la planilla solicitada.</p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
        )}
      </div>
    );
  }

  const { datos, tablas } = estado;
  const baseLegal = codigosBaseLegal(plantilla.baseLegal);
  const esOficial = plantilla.tipo === 'oficial';
  const contactoVisible =
    incluirContacto && (perfil.email || perfil.telefono)
      ? [perfil.email, perfil.telefono].filter(Boolean).join(' · ')
      : 'Oculto en este PDF';

  const setCampo = (id, valor) => {
    setEstado((prev) => ({ ...prev, datos: { ...prev.datos, [id]: valor } }));
  };

  const setRespuesta = (seccionId, indice, valor) => {
    setRespuestas((prev) => {
      const actual = [...(prev[seccionId] || [])];
      actual[indice] = valor;
      return { ...prev, [seccionId]: actual };
    });
  };

  const toggleCheck = (seccionId, indice) => {
    setChecks((prev) => ({
      ...prev,
      [seccionId]: {
        ...(prev[seccionId] || {}),
        [indice]: !(prev[seccionId] || {})[indice]
      }
    }));
  };

  const setTexto = (seccionId, valor) => {
    setTextos((prev) => ({ ...prev, [seccionId]: valor }));
  };

  const setCelda = (seccionId, filaIdx, colId, valor) => {
    setEstado((prev) => {
      const filas = [...(prev.tablas[seccionId] || [])];
      filas[filaIdx] = { ...(filas[filaIdx] || {}), [colId]: valor };
      return { ...prev, tablas: { ...prev.tablas, [seccionId]: filas } };
    });
  };

  const setMatriz = (seccionId, clave, valor) => {
    setMatrices((prev) => ({
      ...prev,
      [seccionId]: { ...(prev[seccionId] || {}), [clave]: valor }
    }));
  };

  const setFirma = (firmaId, dataUrl) => {
    setFirmas((prev) => ({ ...prev, [firmaId]: dataUrl || null }));
  };

  const validar = () => {
    if (modoEmisor === 'empresa' && !empresaDisponible) {
      return 'Para emitir como empresa, primero cargá los datos de la empresa emisora en tu perfil.';
    }
    for (const campo of plantilla.campos || []) {
      if (campo.requerido && !String(datos[campo.id] || '').trim()) {
        return `Completá el campo obligatorio: ${campo.etiqueta}.`;
      }
    }
    for (const seccion of plantilla.secciones || []) {
      if (seccion.tipo === 'checklist') {
        const respuestasSeccion = respuestas[seccion.id] || [];
        const faltan = seccion.items.filter((_, i) => !respuestasSeccion[i]).length;
        if (faltan > 0) {
          return `Faltan marcar ${faltan} ítem(s) en "${seccion.titulo}".`;
        }
      }
      if (seccion.tipo === 'matriz') {
        const filasEquipos = tablas[seccion.equiposTablaId] || [];
        const activos = filasEquipos
          .map((f, i) => (String(f.identificacion || '').trim() ? i : -1))
          .filter((i) => i >= 0);
        if (!activos.length) {
          return 'Completá al menos un equipo verificado (N° / identificación interno) para la matriz de puntos de control.';
        }
        for (const col of activos) {
          const fila = filasEquipos[col] || {};
          if (!String(fila.condiciones || '').trim()) {
            return `Indicá si el equipo ${col + 1} está en condiciones operativas (Sí / No).`;
          }
          for (const [gi, grupo] of (seccion.grupos || []).entries()) {
            for (let i = 0; i < grupo.items.length; i += 1) {
              const clave = `${gi}-${i}-${col}`;
              if (!(matrices[seccion.id] || {})[clave]) {
                return `Falta el punto de control "${grupo.items[i]}" del equipo ${col + 1} (${grupo.titulo}).`;
              }
            }
          }
        }
      }
    }
    for (const firma of plantilla.firmas || []) {
      if (firma.requerido && !firmas[firma.id]) {
        return `Falta la firma: ${firma.etiqueta}.`;
      }
    }
    return '';
  };

  const manejarEmitir = async () => {
    if (generando) return;
    const problema = validar();
    if (problema) {
      setError(problema);
      setEmitido(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setError('');
    setGenerando(true);
    try {
      const resultado = generarPlanillaPDF({
        plantilla,
        datos,
        respuestas,
        checks,
        textos,
        tablas,
        matrices,
        firmas,
        modoEmisor,
        incluirContacto,
        descargar: true
      });
      const perfilActual = getPerfilProfesional();
      const registro = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `reg-${Date.now()}`,
        codigo: resultado.codigo,
        plantillaId: plantilla.id,
        plantillaNombre: plantilla.nombre,
        plantillaVersion: plantilla.version,
        tipo: plantilla.tipo,
        categoria: plantilla.categoria,
        baseLegal: plantilla.baseLegal || [],
        schemaSnapshot: plantilla,
        datos,
        respuestas,
        checks,
        textos,
        tablas,
        matrices,
        firmas,
        modoEmisor,
        incluirContacto,
        encabezadoSnapshot: perfilActual,
        empresa: datos.empresa || datos.razonSocial || datos.empresaNombre || '',
        obra: datos.domicilio || datos.ubicacionEquipo || '',
        fecha: datos.fecha || '',
        creadoEn: new Date().toISOString(),
        estadoNube: 'local',
        pdfPath: null
      };

      // 1) Guardar en el dispositivo (y disparar el respaldo automático de la nube)
      const local = guardarRegistroLocal(registro);
      if (!local.ok) {
        setError(
          'El PDF se generó, pero no se pudo guardar la planilla en este dispositivo (poco espacio). Probá liberar espacio o borrar planillas viejas.'
        );
      }

      // 2) Guardar en Supabase (tabla planilla_registros + PDF en Storage si está configurado)
      const nube = await guardarRegistroEnNube({ registro, pdfBlob: resultado.blob });
      guardarRegistroLocal({
        ...registro,
        estadoNube: nube.estado,
        pdfPath: nube.pdfPath || null
      });

      setEmitido({
        codigo: resultado.codigo,
        archivo: resultado.archivo,
        nube: nube.estado,
        detalle: nube.detalle,
        respaldoActivo: nube.respaldoActivo
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      console.error(e);
      setError('No se pudo generar/guardar la planilla. Revisá la consola o intentá nuevamente.');
    } finally {
      setGenerando(false);
    }
  };

  const mensajeGuardado = () => {
    if (!emitido) return '';
    if (emitido.nube === 'db') {
      return 'Guardada en la nube (tabla de planillas) y en este dispositivo.';
    }
    if (emitido.nube === 'respaldo') {
      return 'Guardada en este dispositivo y en tu respaldo automático de la nube.';
    }
    if (emitido.nube === 'error') {
      return emitido.respaldoActivo
        ? `Guardada en este dispositivo y en tu respaldo automático; la base de planillas dio un error: ${emitido.detalle}`
        : `Guardada en este dispositivo; la base de planillas dio un error: ${emitido.detalle}`;
    }
    if (emitido.detalle === 'sin-sesion') {
      return 'Guardada en este dispositivo. Iniciá sesión en Sincronización para que se respalde en la nube.';
    }
    return 'Guardada en este dispositivo. Activá el respaldo en Sincronización para subirla a la nube.';
  };

  return (
    <div className="space-y-5">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-blue-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a Planillas
        </button>
        <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wide">
          <span
            className={`px-2.5 py-1 rounded-full ${
              esOficial ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {esOficial ? 'Planilla oficial' : 'Modelo de gestión'}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {plantilla.categoria}
          </span>
        </div>
      </div>

      {/* Cabecera de la plantilla */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">
              {plantilla.nombre}
            </h2>
            <p className="text-xs md:text-sm text-slate-600 mt-1">{plantilla.descripcion}</p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {baseLegal && (
                <span className="text-[11px] font-bold text-blue-800 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-lg">
                  Base legal: {baseLegal}
                </span>
              )}
              <span className="text-[11px] text-slate-500">Versión {plantilla.version}</span>
            </div>
          </div>
        </div>
        {plantilla.nota && (
          <div
            className={`mt-4 flex items-start gap-2 text-[11px] rounded-xl p-3 border ${
              esOficial
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{plantilla.nota}</span>
          </div>
        )}
        <div className="mt-3 text-[11px] text-slate-500 flex items-start gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>
            La planilla completada se guarda en tu dispositivo y en tu respaldo automático de la
            nube (y en la base de planillas cuando esté configurada). Podés volver a descargarla
            desde Planillas → Mis planillas. El profesional es responsable del contenido y de
            verificar la normativa vigente.
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-sm font-semibold flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {emitido && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4 text-sm flex items-start gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-black">PDF generado: {emitido.codigo}</div>
            <div className="text-xs mt-0.5">
              Se descargó <strong>{emitido.archivo}</strong>. {mensajeGuardado()}
            </div>
            <div className="text-[11px] mt-1 text-emerald-800/80">
              Podés volver a descargarla desde <strong>Planillas → Mis planillas</strong>. También
              podés emitir otro registro con la misma plantilla.
            </div>
          </div>
        </div>
      )}

      {/* Emisor */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-700" /> Encabezado del emisor
          </h3>
          {empresaDisponible && (
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setModoEmisor('personal')}
                className={`flex items-center gap-1.5 text-[11px] font-black px-3 py-1.5 rounded-lg cursor-pointer transition ${
                  modoEmisor === 'personal' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
                }`}
              >
                <User className="w-3.5 h-3.5" /> Personal
              </button>
              <button
                type="button"
                onClick={() => setModoEmisor('empresa')}
                className={`flex items-center gap-1.5 text-[11px] font-black px-3 py-1.5 rounded-lg cursor-pointer transition ${
                  modoEmisor === 'empresa' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" /> Empresa
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-900 text-white p-3.5">
            {modoEmisor === 'empresa' ? (
              <>
                <div className="text-[10px] uppercase tracking-widest font-black text-blue-300">
                  Empresa emisora
                </div>
                <div className="text-base font-black mt-0.5">{perfil.empresaNombre}</div>
                <div className="text-[11px] text-slate-300">
                  {[perfil.empresaCuit ? `CUIT ${perfil.empresaCuit}` : null, perfil.empresaLocalidad || null]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div className="text-[11px] text-slate-200 mt-1.5">
                  {perfil.nombre}
                  {lineaMatricula(perfil) ? ` · ${lineaMatricula(perfil)}` : ''}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{contactoVisible}</div>
              </>
            ) : (
              <>
                <div className="text-[10px] uppercase tracking-widest font-black text-blue-300">
                  Profesional
                </div>
                <div className="text-base font-black mt-0.5">{perfil.nombre}</div>
                <div className="text-[11px] text-slate-300">{perfil.titulo}</div>
                <div className="text-[11px] text-slate-200 mt-1">
                  {[lineaMatricula(perfil) || null, perfil.localidad || null].filter(Boolean).join(' · ') ||
                    'Completá tu matrícula en el perfil'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{contactoVisible}</div>
              </>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
            {!empresaDisponible && (
              <p className="text-[11px] text-slate-500">
                Para emitir con el nombre de una empresa, cargá la “Empresa emisora” en tu perfil
                (se edita desde cualquier planilla de la app o en Planillas → Normativa).
              </p>
            )}
            <label className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={incluirContacto}
                onChange={(e) => setIncluirContacto(e.target.checked)}
                className="mt-0.5 accent-blue-600"
              />
              <span>
                <strong>Incluir mi email y teléfono en este PDF.</strong> Por defecto no se imprimen
                (solo nombre, título, matrícula y localidad). Si lo marcás, se incluirá lo que tengas
                cargado en tu perfil.
              </span>
            </label>
            {incluirContacto && !(perfil.email || perfil.telefono) && (
              <p className="text-[11px] text-amber-700">
                No tenés email/teléfono cargados en el perfil; se imprimirá solo el encabezado sin
                contacto.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Datos generales */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-black text-slate-900">Datos de la planilla</h3>
        <div className="grid grid-cols-12 gap-3">
          {(plantilla.campos || []).map((campo) => (
            <div key={campo.id} className={`col-span-12 ${SPAN[campo.ancho] || 'sm:col-span-6'}`}>
              <label
                htmlFor={`campo-${campo.id}`}
                className="block text-[11px] font-black text-slate-700 uppercase tracking-wide mb-1"
              >
                {campo.etiqueta}
                {campo.requerido && <span className="text-rose-600"> *</span>}
              </label>
              {campo.tipo === 'select' ? (
                <select
                  id={`campo-${campo.id}`}
                  value={datos[campo.id] || ''}
                  onChange={(e) => setCampo(campo.id, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar…</option>
                  {(campo.opciones || []).map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`campo-${campo.id}`}
                  type={campo.tipo === 'fecha' ? 'date' : campo.tipo === 'hora' ? 'time' : 'text'}
                  value={datos[campo.id] || ''}
                  onChange={(e) => setCampo(campo.id, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Secciones dinámicas */}
      {(plantilla.secciones || []).map((seccion) => {
        if (seccion.tipo === 'checklist') {
          const respuestasSeccion = respuestas[seccion.id] || [];
          return (
            <div
              key={seccion.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3"
            >
              <h3 className="text-sm font-black text-slate-900">{seccion.titulo}</h3>
              <div className="divide-y divide-slate-100">
                {seccion.items.map((item, i) => (
                  <div key={i} className="py-2.5 flex flex-col lg:flex-row lg:items-center gap-2">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className="text-[11px] font-black text-slate-400 w-5 shrink-0 text-right">
                        {i + 1}
                      </span>
                      <span className="text-[13px] text-slate-700 leading-snug">{item}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 shrink-0 pl-7 lg:pl-0">
                      {(seccion.opciones || []).map((op) => {
                        const activo = respuestasSeccion[i] === op;
                        return (
                          <button
                            key={op}
                            type="button"
                            onClick={() => setRespuesta(seccion.id, i, op)}
                            className={`text-[11px] font-black px-2.5 py-1.5 rounded-lg border cursor-pointer transition ${
                              activo
                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {op}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (seccion.tipo === 'checkboxGroup') {
          const seleccion = checks[seccion.id] || {};
          return (
            <div
              key={seccion.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3"
            >
              <h3 className="text-sm font-black text-slate-900">{seccion.titulo}</h3>
              <div
                className={`grid grid-cols-1 gap-2 ${
                  seccion.columnas === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                }`}
              >
                {seccion.items.map((item, i) => (
                  <label
                    key={i}
                    className={`flex items-center gap-2 text-[12px] rounded-xl border px-3 py-2 cursor-pointer transition ${
                      seleccion[i]
                        ? 'bg-blue-50 border-blue-300 text-blue-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!!seleccion[i]}
                      onChange={() => toggleCheck(seccion.id, i)}
                      className="accent-blue-600"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        }

        if (seccion.tipo === 'textarea') {
          return (
            <div
              key={seccion.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-2"
            >
              <label
                htmlFor={`texto-${seccion.id}`}
                className="block text-sm font-black text-slate-900"
              >
                {seccion.etiqueta || seccion.titulo}
              </label>
              <textarea
                id={`texto-${seccion.id}`}
                rows={seccion.filas || 3}
                value={textos[seccion.id] || ''}
                onChange={(e) => setTexto(seccion.id, e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Completar…"
              />
            </div>
          );
        }

        if (seccion.tipo === 'tabla') {
          const filas = tablas[seccion.id] || [];
          return (
            <div
              key={seccion.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3 overflow-x-auto"
            >
              <h3 className="text-sm font-black text-slate-900">{seccion.titulo}</h3>
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr>
                    <th className="text-[10px] font-black uppercase tracking-wide text-slate-500 p-2 w-8">
                      #
                    </th>
                    {(seccion.columnas || []).map((col) => (
                      <th
                        key={col.id}
                        className="text-[10px] font-black uppercase tracking-wide text-slate-500 p-2"
                      >
                        {col.etiqueta}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filas.map((fila, fi) => (
                    <tr key={fi} className="border-t border-slate-100">
                      <td className="p-1.5 text-[11px] text-slate-400 font-bold text-center">
                        {fi + 1}
                      </td>
                      {(seccion.columnas || []).map((col) =>
                        col.firmaPapel ? (
                          <td key={col.id} className="p-1.5">
                            <div className="h-9 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-[10px] text-slate-400">
                              Firma en papel
                            </div>
                          </td>
                        ) : col.tipo === 'select' ? (
                          <td key={col.id} className="p-1.5">
                            <select
                              value={fila[col.id] || ''}
                              onChange={(e) => setCelda(seccion.id, fi, col.id, e.target.value)}
                              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">—</option>
                              {(col.opciones || []).map((op) => (
                                <option key={op} value={op}>
                                  {op}
                                </option>
                              ))}
                            </select>
                          </td>
                        ) : (
                          <td key={col.id} className="p-1.5">
                            <input
                              type="text"
                              value={fila[col.id] || ''}
                              onChange={(e) => setCelda(seccion.id, fi, col.id, e.target.value)}
                              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (seccion.tipo === 'matriz') {
          const cols = seccion.columnasEquipo || 5;
          const valores = matrices[seccion.id] || {};
          const filasEquipos = tablas[seccion.equiposTablaId] || [];
          const activos = filasEquipos
            .map((f, i) => (String(f.identificacion || '').trim() ? i : -1))
            .filter((i) => i >= 0);
          return (
            <div
              key={seccion.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3 overflow-x-auto"
            >
              <div>
                <h3 className="text-sm font-black text-slate-900">{seccion.titulo}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Completá una valoración por equipo identificado arriba. Referencias:{' '}
                  {(seccion.opciones || []).join(' / ')}. Las columnas sin equipo identificado se
                  dejan vacías.
                </p>
              </div>
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr>
                    <th className="text-[10px] font-black uppercase tracking-wide text-slate-500 p-2">
                      Punto de control
                    </th>
                    {Array.from({ length: cols }, (_, c) => (
                      <th
                        key={c}
                        className={`text-[10px] font-black uppercase tracking-wide p-2 text-center w-20 ${
                          activos.includes(c) ? 'text-blue-800' : 'text-slate-400'
                        }`}
                      >
                        Eq. {c + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(seccion.grupos || []).map((grupo, gi) => (
                    <React.Fragment key={gi}>
                      <tr className="bg-slate-100">
                        <td
                          colSpan={cols + 1}
                          className="p-2 text-[11px] font-black text-slate-800 uppercase tracking-wide"
                        >
                          {grupo.titulo}
                        </td>
                      </tr>
                      {grupo.items.map((item, i) => (
                        <tr key={i} className="border-t border-slate-100">
                          <td className="p-2 text-[12px] text-slate-700">{item}</td>
                          {Array.from({ length: cols }, (_, c) => {
                            const clave = `${gi}-${i}-${c}`;
                            return (
                              <td key={c} className="p-1 text-center">
                                <select
                                  value={valores[clave] || ''}
                                  onChange={(e) => setMatriz(seccion.id, clave, e.target.value)}
                                  disabled={!activos.includes(c)}
                                  className={`w-16 rounded-lg border px-1.5 py-1 text-[11px] text-center focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    activos.includes(c)
                                      ? 'border-slate-300 bg-white'
                                      : 'border-slate-200 bg-slate-50 text-slate-300'
                                  }`}
                                >
                                  <option value="">—</option>
                                  {(seccion.opciones || []).map((op) => (
                                    <option key={op} value={op}>
                                      {op}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return null;
      })}

      {/* Firmas */}
      {(plantilla.firmas || []).length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-black text-slate-900">Firmas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(plantilla.firmas || []).map((firma) => (
              <div key={firma.id} className="space-y-1.5">
                <SignaturePad
                  label={`${firma.etiqueta}${firma.requerido ? ' *' : ''}`}
                  onSignatureChange={(dataUrl) => setFirma(firma.id, dataUrl)}
                />
                {firmas[firma.id] ? (
                  <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Firma capturada
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Firmá con el dedo o el mouse dentro del recuadro.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Acción final */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-[11px] text-slate-600">
          <div className="font-bold text-slate-800">
            {esOficial ? 'Planilla oficial' : 'Modelo de gestión'} · {plantilla.nombre}
          </div>
          <div>
            Revisá los datos antes de emitir. El PDF se descarga automáticamente.
          </div>
        </div>
        <button
          type="button"
          onClick={manejarEmitir}
          disabled={generando}
          className={`inline-flex items-center justify-center gap-2 text-white text-sm font-black px-5 py-3 rounded-xl shadow-sm transition active:scale-[0.99] ${
            generando
              ? 'bg-blue-400 cursor-wait'
              : 'bg-blue-700 hover:bg-blue-800 cursor-pointer'
          }`}
        >
          <Download className="w-4 h-4" /> {generando ? 'Generando y guardando…' : 'Generar PDF'}
        </button>
      </div>
    </div>
  );
}
