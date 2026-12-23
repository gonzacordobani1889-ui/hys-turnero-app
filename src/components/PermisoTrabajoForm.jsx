// src/components/PermisoTrabajoForm.jsx
// Permisos Diarios de Trabajo de Alto Riesgo (incluye Res. SRT 61/23 para Altura >= 6 m).
// Reutilizable para las 6 categorías críticas de obra.

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldAlert,
  FileDown,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import PerfilProfesionalBar from './PerfilProfesionalBar';
import { PERMISOS_TRABAJO } from '../data/planillas';
import { generarPermisoTrabajoPDF } from '../utils/generatePlanillasPdf';
import { guardarDocumento } from '../utils/storageModelos';

const ESTADOS = [
  { id: 'CUMPLE', label: 'Cumple', activo: 'bg-emerald-600 text-white border-emerald-700' },
  { id: 'NO CUMPLE', label: 'No cumple', activo: 'bg-rose-600 text-white border-rose-700' },
  { id: 'N/A', label: 'N/A', activo: 'bg-slate-600 text-white border-slate-700' }
];

const trabajadorVacio = () => ({ nombre: '', dni: '', rol: '' });

export default function PermisoTrabajoForm({ initialCategoriaId = null, onBack, onAbrirCapacitacion }) {
  const hoyISO = new Date().toISOString().slice(0, 10);
  const permisoInicial =
    PERMISOS_TRABAJO.find((p) => p.categoriaId === initialCategoriaId) || PERMISOS_TRABAJO[0];

  const [permisoId, setPermisoId] = useState(permisoInicial.id);
  const permiso = PERMISOS_TRABAJO.find((p) => p.id === permisoId) || PERMISOS_TRABAJO[0];

  const [datos, setDatos] = useState({
    obra: '',
    sector: '',
    responsable: '',
    fecha: hoyISO,
    horaInicio: '08:00',
    horaFin: '17:00',
    descripcion: '',
    alturaMetros: '',
    equipos: ''
  });
  const [resultados, setResultados] = useState(permiso.verificaciones.map(() => 'CUMPLE'));
  const [trabajadores, setTrabajadores] = useState([trabajadorVacio(), trabajadorVacio()]);
  const [observaciones, setObservaciones] = useState('');
  const [firmaResponsable, setFirmaResponsable] = useState(null);
  const [firmaHys, setFirmaHys] = useState(null);
  const [codigoEmitido, setCodigoEmitido] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setResultados(permiso.verificaciones.map(() => 'CUMPLE'));
    setCodigoEmitido(null);
    setErrorMsg('');
  }, [permisoId]);

  const alturaNum = Number(datos.alturaMetros);
  const exigeRes61 = permiso.requiereAltura && alturaNum >= 6;
  const hayNoCumple = resultados.includes('NO CUMPLE');

  const actualizarDato = (campo, valor) => setDatos((prev) => ({ ...prev, [campo]: valor }));
  const setCheck = (i, val) => setResultados((prev) => prev.map((v, idx) => (idx === i ? val : v)));

  const actualizarTrabajador = (i, campo, valor) =>
    setTrabajadores((prev) => prev.map((t, idx) => (idx === i ? { ...t, [campo]: valor } : t)));
  const agregarTrabajador = () => setTrabajadores((prev) => [...prev, trabajadorVacio()]);
  const quitarTrabajador = (i) =>
    setTrabajadores((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));

  const formatearFecha = (iso) => {
    if (!iso) return new Date().toLocaleDateString('es-AR');
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  };

  const handleEmitir = () => {
    if (!datos.obra.trim()) {
      setErrorMsg('Ingrese la obra o empresa.');
      return;
    }
    if (!datos.responsable.trim()) {
      setErrorMsg('Indique el responsable de la tarea.');
      return;
    }
    if (!trabajadores.some((t) => t.nombre.trim())) {
      setErrorMsg('Cargue al menos un trabajador interviniente.');
      return;
    }
    if (!firmaHys && !firmaResponsable) {
      setErrorMsg('Se requiere al menos la firma del responsable o del profesional HyS.');
      return;
    }
    try {
      const fechaTexto = formatearFecha(datos.fecha);
      const codigo = generarPermisoTrabajoPDF({
        permiso,
        datos: { ...datos, fecha: fechaTexto },
        resultados,
        trabajadores,
        observaciones,
        firmaResponsable,
        firmaHys
      });
      guardarDocumento({
        id: codigo,
        tipo: 'permiso-trabajo',
        permisoId: permiso.id,
        titulo: permiso.titulo,
        obra: datos.obra,
        responsable: datos.responsable,
        fecha: fechaTexto,
        alturaMetros: datos.alturaMetros || null
      });
      setCodigoEmitido(codigo);
      setErrorMsg('');
    } catch (err) {
      console.error(err);
      setErrorMsg('Error al generar el PDF del permiso de trabajo.');
    }
  };

  return (
    <div className="space-y-5">
      <button
        onClick={onBack}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver</span>
      </button>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 md:p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-600 text-white rounded-xl">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold text-red-700 uppercase tracking-wider">
                {permiso.normativa}
              </span>
              <h2 className="text-xl md:text-2xl font-black text-slate-900">
                {permiso.titulo}
              </h2>
            </div>
          </div>
          {onAbrirCapacitacion && permiso.capacitacionSugeridaId && (
            <button
              type="button"
              onClick={() => onAbrirCapacitacion(permiso.capacitacionSugeridaId)}
              className="text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 px-3 py-2 rounded-xl cursor-pointer transition"
            >
              Abrir capacitación asociada →
            </button>
          )}
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{permiso.resumen}</p>

        {/* Selector de tipo de permiso */}
        <div className="flex flex-wrap gap-2 pt-1">
          {PERMISOS_TRABAJO.map((p) => {
            const activo = p.id === permisoId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPermisoId(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  activo
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p.titulo.replace('Permiso Diario de ', '').replace('Permiso de ', '')}
              </button>
            );
          })}
        </div>
      </div>

      <PerfilProfesionalBar />

      {exigeRes61 && (
        <div className="bg-amber-50 border-2 border-amber-400 text-amber-950 p-4 rounded-2xl text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Trabajo a {datos.alturaMetros} m — Exigencia obligatoria Res. SRT 61/23:</strong>
            {' '}Requiere PTS diario vinculado a capacitación/charla de 5 min con nómina firmada, responsable presente, plan de rescate, arnés con dispositivo antitrauma y check diario de equipos (Anexo III). Archivar en el Legajo Técnico de la obra.
          </div>
        </div>
      )}

      {hayNoCumple && (
        <div className="bg-rose-50 border-2 border-rose-400 text-rose-900 p-4 rounded-2xl text-xs font-semibold flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <span>
            Hay ítems marcados como <strong>No cumple</strong>. Aplicá <strong>Stop Work Authority</strong>: no iniciar la tarea hasta subsanar las no conformidades.
          </span>
        </div>
      )}

      {codigoEmitido ? (
        <div className="bg-emerald-50 border-2 border-emerald-300 p-6 rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h4 className="text-emerald-950 font-black text-lg">PERMISO DE TRABAJO EMITIDO</h4>
          <p className="text-xs text-emerald-800 font-semibold">
            Código: <span className="font-mono font-bold">{codigoEmitido}</span>
          </p>
          <button
            onClick={() => {
              setCodigoEmitido(null);
              setResultados(permiso.verificaciones.map(() => 'CUMPLE'));
              setTrabajadores([trabajadorVacio(), trabajadorVacio()]);
              setObservaciones('');
              setFirmaResponsable(null);
              setFirmaHys(null);
            }}
            className="text-xs font-bold text-slate-700 hover:text-slate-900 underline cursor-pointer"
          >
            Emitir otro permiso de trabajo
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Datos del permiso */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              1. Datos Generales del Permiso
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={datos.obra}
                onChange={(e) => actualizarDato('obra', e.target.value)}
                placeholder="Obra / Empresa *"
                className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={datos.sector}
                onChange={(e) => actualizarDato('sector', e.target.value)}
                placeholder="Sector / Frente de trabajo"
                className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={datos.responsable}
                onChange={(e) => actualizarDato('responsable', e.target.value)}
                placeholder="Responsable de la tarea *"
                className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="date"
                value={datos.fecha}
                onChange={(e) => actualizarDato('fecha', e.target.value)}
                className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={datos.horaInicio}
                  onChange={(e) => actualizarDato('horaInicio', e.target.value)}
                  className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="time"
                  value={datos.horaFin}
                  onChange={(e) => actualizarDato('horaFin', e.target.value)}
                  className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              {permiso.requiereAltura ? (
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={datos.alturaMetros}
                  onChange={(e) => actualizarDato('alturaMetros', e.target.value)}
                  placeholder="Altura estimada (metros)"
                  className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              ) : (
                <input
                  type="text"
                  value={datos.equipos}
                  onChange={(e) => actualizarDato('equipos', e.target.value)}
                  placeholder="Equipos / herramientas"
                  className="border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              )}
            </div>
            <input
              type="text"
              value={datos.descripcion}
              onChange={(e) => actualizarDato('descripcion', e.target.value)}
              placeholder="Descripción breve de la tarea a ejecutar..."
              className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Checklist obligatorio */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-4 py-3 text-xs font-black uppercase tracking-wider">
              2. Verificaciones de Seguridad Previas ({permiso.verificaciones.length} ítems)
            </div>
            <div className="divide-y divide-slate-100">
              {permiso.verificaciones.map((texto, idx) => (
                <div
                  key={idx}
                  className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50"
                >
                  <div className="flex items-start gap-2.5 text-xs font-semibold text-slate-800">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 font-black text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-snug pt-0.5">{texto}</span>
                  </div>
                  <div className="flex gap-1.5 shrink-0 pl-8 sm:pl-0">
                    {ESTADOS.map((est) => (
                      <button
                        key={est.id}
                        type="button"
                        onClick={() => setCheck(idx, est.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                          resultados[idx] === est.id
                            ? est.activo
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {est.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nómina de trabajadores */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                3. Trabajadores Intervinientes
              </h3>
              <button
                type="button"
                onClick={agregarTrabajador}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 px-3 py-2 rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar</span>
              </button>
            </div>
            {trabajadores.map((t, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={t.nombre}
                  onChange={(e) => actualizarTrabajador(i, 'nombre', e.target.value)}
                  placeholder={`Trabajador ${i + 1} — Nombre y apellido`}
                  className="flex-1 border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={t.dni}
                  onChange={(e) => actualizarTrabajador(i, 'dni', e.target.value)}
                  placeholder="DNI"
                  className="sm:w-32 border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={t.rol}
                  onChange={(e) => actualizarTrabajador(i, 'rol', e.target.value)}
                  placeholder="Función / Rol"
                  className="sm:w-44 border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                {trabajadores.length > 1 && (
                  <button
                    type="button"
                    onClick={() => quitarTrabajador(i)}
                    className="p-2.5 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-xl cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Observaciones / Plan de rescate */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              4. Observaciones / Detalles del Plan de Rescate
            </h3>
            <textarea
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Ej: Punto de anclaje seleccionado, rescatistas designados, teléfono de emergencia local..."
              className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Firmas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Firma Responsable de Tarea / Capataz
              </h3>
              <SignaturePad onSignatureChange={setFirmaResponsable} />
            </div>
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Firma Profesional HyS (Felipe René)
              </h3>
              <SignaturePad onSignatureChange={setFirmaHys} />
            </div>
          </div>

          <button
            onClick={handleEmitir}
            className="w-full py-4 px-4 rounded-xl font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md bg-blue-700 hover:bg-blue-800 text-white active:scale-[0.98] transition-all cursor-pointer"
          >
            <FileDown className="w-5 h-5" />
            <span>Validar y Emitir Permiso (PDF)</span>
          </button>
        </div>
      )}
    </div>
  );
}
