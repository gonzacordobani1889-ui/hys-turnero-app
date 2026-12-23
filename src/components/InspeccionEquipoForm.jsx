// src/components/InspeccionEquipoForm.jsx
// Inspección de un equipo con checklist ítem por ítem (abierta desde su QR).
// Cada "No conforme" exige foto, observación, responsable asignado y fecha límite,
// y al emitir la inspección se crea automáticamente el desvío correspondiente.

import React, { useState } from 'react';
import {
  ArrowLeft,
  QrCode,
  Camera,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
  FileDown,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { obtenerPlantillaEquipo } from '../data/equipos';
import { comprimirImagen } from '../utils/imagenes';
import { crearInspeccionConDesvios } from '../utils/storageEquipos';
import { getPerfilProfesional } from '../utils/perfilProfesional';

const fechaLocalISO = (dias = 0) => {
  const hoy = new Date();
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatearFecha = (iso) => {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
};

const ESTADOS = [
  { id: 'CONFORME', label: 'Conforme', icono: CheckCircle2, activo: 'bg-emerald-600 text-white border-emerald-700' },
  { id: 'NO CONFORME', label: 'No conforme', icono: XCircle, activo: 'bg-rose-600 text-white border-rose-700' },
  { id: 'N/A', label: 'N/A', icono: MinusCircle, activo: 'bg-slate-600 text-white border-slate-700' }
];

const RIESGOS = ['Alto', 'Medio', 'Bajo'];

const itemVacio = (responsable = '') => ({
  estado: '',
  observacion: '',
  foto: null,
  responsable,
  fechaLimite: fechaLocalISO(7),
  riesgo: 'Medio'
});

export default function InspeccionEquipoForm({ equipo, onBack, onIrDesvios }) {
  const plantilla = obtenerPlantillaEquipo(equipo.tipo);
  const perfil = getPerfilProfesional();
  const [inspector, setInspector] = useState(perfil.nombre || '');
  const [resultados, setResultados] = useState(() => plantilla.checks.map(() => itemVacio(equipo.responsable || '')));
  const [observaciones, setObservaciones] = useState('');
  const [firma, setFirma] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [emitiendo, setEmitiendo] = useState(false);
  const [resultado, setResultado] = useState(null);

  const evaluados = resultados.filter((r) => r.estado).length;
  const noConformes = resultados.filter((r) => r.estado === 'NO CONFORME').length;
  const dia = new Date().toLocaleDateString('es-AR');
  const hora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

  const actualizar = (idx, cambios) => {
    setErrorMsg('');
    setResultados((prev) => prev.map((r, i) => (i === idx ? { ...r, ...cambios } : r)));
  };

  const handleFoto = async (idx, file) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const dataUrl = await comprimirImagen(file);
      if (!dataUrl) throw new Error('sin imagen');
      actualizar(idx, { foto: dataUrl });
    } catch {
      setErrorMsg(`No se pudo procesar la foto del ítem ${idx + 1}. Probá con otra imagen.`);
    }
  };

  const handleEmitir = () => {
    if (evaluados !== resultados.length) {
      setErrorMsg('Evaluá todos los ítems del checklist (Conforme / No conforme / N/A) antes de finalizar.');
      return;
    }
    if (!inspector.trim()) {
      setErrorMsg('Indicá quién realiza la inspección.');
      return;
    }
    for (let i = 0; i < resultados.length; i += 1) {
      const r = resultados[i];
      if (r.estado !== 'NO CONFORME') continue;
      if (!r.observacion.trim()) {
        setErrorMsg(`Ítem ${i + 1}: describí la observación del hallazgo.`);
        return;
      }
      if (!r.foto) {
        setErrorMsg(`Ítem ${i + 1}: adjuntá la foto del hallazgo.`);
        return;
      }
      if (!r.responsable.trim()) {
        setErrorMsg(`Ítem ${i + 1}: indicá el responsable asignado para la solución.`);
        return;
      }
      if (!r.fechaLimite) {
        setErrorMsg(`Ítem ${i + 1}: indicá la fecha límite de solución.`);
        return;
      }
    }
    if (!firma) {
      setErrorMsg('Firmá en pantalla para cerrar la inspección en el lugar.');
      return;
    }
    setEmitiendo(true);
    const res = crearInspeccionConDesvios({ equipo, inspector, resultados, observaciones, firma });
    setEmitiendo(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'No se pudo guardar la inspección.');
      return;
    }
    setErrorMsg('');
    setResultado(res);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (resultado) {
    const { inspeccion, desvios } = resultado;
    return (
      <div className="space-y-5">
        <button
          onClick={onBack}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Equipos</span>
        </button>

        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-6 text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            {desvios.length > 0 ? (
              <AlertTriangle className="w-7 h-7 text-amber-600" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-emerald-600" />
            )}
          </div>
          <h3 className="text-emerald-950 font-black text-lg">
            {desvios.length > 0 ? 'INSPECCIÓN REGISTRADA CON DESVÍOS' : 'INSPECCIÓN REGISTRADA — EQUIPO CONFORME'}
          </h3>
          <p className="text-xs text-emerald-800 font-semibold">
            {inspeccion.id} · {equipo.nombre} ({equipo.codigo}) · {inspeccion.fecha} {inspeccion.hora}
          </p>
          {desvios.length > 0 && (
            <div className="max-w-lg mx-auto text-left space-y-2 pt-2">
              <p className="text-xs font-black text-amber-900 uppercase tracking-wide">
                Se generaron {desvios.length} desvío{desvios.length === 1 ? '' : 's'} asignado{desvios.length === 1 ? '' : 's'}:
              </p>
              {desvios.map((d) => (
                <div key={d.id} className="bg-white border border-amber-200 rounded-xl p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-black text-amber-800">{d.id}</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 uppercase">
                      Riesgo {d.riesgo}
                    </span>
                  </div>
                  <div className="font-bold text-slate-800 mt-1">{d.itemTexto}</div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    Responsable: <strong>{d.responsable}</strong> · Límite: <strong>{formatearFecha(d.fechaLimite)}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {desvios.length > 0 && onIrDesvios && (
              <button
                onClick={onIrDesvios}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-xl cursor-pointer transition"
              >
                Ver desvíos generados
              </button>
            )}
            <button
              onClick={onBack}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-black rounded-xl cursor-pointer transition"
            >
              Volver a Equipos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button
        onClick={onBack}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver a Equipos</span>
      </button>

      {/* Cabecera del equipo */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#0B1F3A] text-white rounded-xl">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wider">
                Inspección en campo · {plantilla.nombre}
              </span>
              <h2 className="text-xl md:text-2xl font-black text-slate-900">{equipo.nombre}</h2>
              <div className="text-[11px] text-slate-500">
                <span className="font-mono font-bold text-slate-700">{equipo.codigo}</span>
                {equipo.ubicacion ? ` · ${equipo.ubicacion}` : ''}
                {equipo.obra ? ` · ${equipo.obra}` : ''}
                {equipo.responsable ? ` · Resp.: ${equipo.responsable}` : ''}
              </div>
            </div>
          </div>
          <div className="text-right text-[11px] text-slate-500">
            <div className="font-bold text-slate-700">{dia} · {hora}</div>
            <div>Se registra al emitir</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Inspector / técnico *</label>
            <input
              type="text"
              value={inspector}
              onChange={(e) => {
                setInspector(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Nombre y apellido"
              className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Observaciones generales</label>
            <input
              type="text"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Opcional: condiciones del entorno, accesos, etc."
              className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Progreso */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-slate-700">
          Checklist: <strong>{evaluados}</strong> / {resultados.length} ítems evaluados
          {noConformes > 0 && (
            <span className="ml-2 text-rose-700">· {noConformes} no conforme{noConformes === 1 ? '' : 's'}</span>
          )}
        </div>
        <div className="w-full sm:w-56 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${noConformes > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${Math.round((evaluados / resultados.length) * 100)}%` }}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Checklist */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-3 text-xs font-black uppercase tracking-wider">
          1. Verificación ítem por ítem
        </div>
        <div className="divide-y divide-slate-100">
          {plantilla.checks.map((texto, idx) => {
            const r = resultados[idx];
            const esNoConforme = r.estado === 'NO CONFORME';
            return (
              <div key={idx} className={`p-3.5 ${esNoConforme ? 'bg-rose-50/60' : 'hover:bg-slate-50'}`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 text-xs font-semibold text-slate-800">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 font-black text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-snug pt-0.5">{texto}</span>
                  </div>
                  <div className="flex gap-1.5 shrink-0 pl-8 lg:pl-0">
                    {ESTADOS.map((est) => {
                      const Icono = est.icono;
                      const activo = r.estado === est.id;
                      return (
                        <button
                          key={est.id}
                          type="button"
                          onClick={() => actualizar(idx, { estado: est.id })}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                            activo
                              ? est.activo
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                          aria-pressed={activo}
                        >
                          <Icono className="w-3.5 h-3.5" />
                          {est.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {esNoConforme && (
                  <div className="mt-3 ml-8 space-y-3 bg-white border border-rose-200 rounded-xl p-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Observación del hallazgo *</label>
                        <textarea
                          rows={2}
                          value={r.observacion}
                          onChange={(e) => actualizar(idx, { observacion: e.target.value })}
                          placeholder="Qué está mal y por qué es un riesgo…"
                          className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-rose-400 focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="col-span-2">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Responsable asignado *</label>
                          <input
                            type="text"
                            value={r.responsable}
                            onChange={(e) => actualizar(idx, { responsable: e.target.value })}
                            placeholder="Quién debe resolverlo"
                            className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-rose-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Fecha límite *</label>
                          <input
                            type="date"
                            value={r.fechaLimite}
                            onChange={(e) => actualizar(idx, { fechaLimite: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-rose-400 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Riesgo</label>
                          <select
                            value={r.riesgo}
                            onChange={(e) => actualizar(idx, { riesgo: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl p-2.5 text-xs bg-white focus:ring-2 focus:ring-rose-400 focus:outline-none"
                          >
                            {RIESGOS.map((n) => (
                              <option key={n} value={n}>{n}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-7">
                      <label className="inline-flex items-center gap-2 text-[11px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl px-3 py-2 cursor-pointer transition">
                        <Camera className="w-4 h-4 text-slate-600" />
                        <span>{r.foto ? 'Cambiar foto' : 'Sacar / subir foto *'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          aria-label={`Foto del desvío ${idx + 1}`}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            handleFoto(idx, f);
                          }}
                        />
                      </label>
                      <div className="text-[10px] text-slate-500">La foto se comprime para guardarse offline.</div>
                      {r.foto && (
                        <div className="flex items-center gap-2">
                          <img src={r.foto} alt={`Evidencia ítem ${idx + 1}`} className="w-20 h-20 object-cover rounded-lg border border-slate-300" />
                          <button
                            type="button"
                            onClick={() => actualizar(idx, { foto: null })}
                            className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Quitar
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Al emitir la inspección se crea automáticamente el desvío para <strong>{r.responsable || 'el responsable asignado'}</strong>{' '}
                      con vencimiento el <strong>{formatearFecha(r.fechaLimite)}</strong>.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Firma */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">2. Firma en el lugar</h3>
        <p className="text-[11px] text-slate-500">
          El inspector firma en pantalla al finalizar la recorrida. La firma queda asociada a la inspección y a la
          trazabilidad del dispositivo.
        </p>
        <SignaturePad onSignatureChange={setFirma} />
      </div>

      <button
        onClick={handleEmitir}
        disabled={emitiendo}
        className="w-full py-4 px-4 rounded-xl font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white active:scale-[0.98] transition-all cursor-pointer"
      >
        <FileDown className="w-5 h-5" />
        <span>
          {emitiendo
            ? 'Guardando…'
            : noConformes > 0
              ? `Finalizar inspección y generar ${noConformes} desvío${noConformes === 1 ? '' : 's'}`
              : 'Finalizar inspección conforme'}
        </span>
      </button>
    </div>
  );
}
