// src/components/PlanillasView.jsx
// Sección Planillas (Fase A): Biblioteca de planillas oficiales/modelos + Normativa.
// - Planillas nuevas: motor PlanillaRunner (Constancia unificada, PTS 61/23, checklists Anexo III).
// - Planillas existentes de la app: se abren desde sus componentes actuales.
// - Normativa: biblioteca legal embebida con buscador y fichas.

import React, { useMemo, useState, useEffect } from 'react';
import {
  FileText,
  BookOpen,
  ShieldCheck,
  Search,
  X,
  ExternalLink,
  Lock,
  ArrowRight,
  ClipboardList,
  Info,
  Download,
  RefreshCw
} from 'lucide-react';
import {
  PLANTILLAS_OFICIALES,
  PLANTILLAS_PROXIMAS
} from '../data/plantillasOficiales';
import { NORMAS, ETIQUETAS_NORMAS, AVISO_LEGAL } from '../data/normas';
import { MODELOS } from '../data/modelos';
import PlanillaRunner from './PlanillaRunner';
import PerfilProfesionalBar from './PerfilProfesionalBar';
import {
  getRegistrosPlanillas,
  obtenerRegistrosPlanillas,
  descargarPDFRegistro
} from '../utils/storagePlanillas';

const MODELOS_EXISTENTES = [
  'control-contratistas',
  'permisos-trabajo',
  'check-herramientas',
  'ats',
  'apr',
  'capacitacion'
];

function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function contarItems(plantilla) {
  let total = 0;
  for (const s of plantilla.secciones || []) {
    if (s.tipo === 'checklist' || s.tipo === 'checkboxGroup') total += s.items.length;
    if (s.tipo === 'matriz') {
      total += (s.grupos || []).reduce((acc, g) => acc + g.items.length, 0);
    }
  }
  return total;
}

const ESTADOS_NUBE = {
  db: { label: 'En la nube (base de planillas)', clase: 'bg-emerald-100 text-emerald-800' },
  respaldo: { label: 'En tu respaldo de nube', clase: 'bg-sky-100 text-sky-800' },
  local: { label: 'Solo en este dispositivo', clase: 'bg-amber-100 text-amber-800' },
  error: { label: 'Guardada local (error de nube)', clase: 'bg-rose-100 text-rose-800' }
};

function fechaCorta(valor) {
  if (!valor) return '—';
  const s = String(valor);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString('es-AR');
}

export default function PlanillasView({ onAbrirModelo, onIrTab }) {
  const [tab, setTab] = useState('biblioteca');
  const [plantillaActiva, setPlantillaActiva] = useState(null);
  const [normaAbierta, setNormaAbierta] = useState(null);
  const [busquedaNorma, setBusquedaNorma] = useState('');
  const [etiquetaActiva, setEtiquetaActiva] = useState('');
  const [registros, setRegistros] = useState([]);
  const [cargandoRegistros, setCargandoRegistros] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab, plantillaActiva]);

  useEffect(() => {
    let activo = true;
    if (tab === 'mias') {
      setCargandoRegistros(true);
      setErrorRegistro('');
      setRegistros(getRegistrosPlanillas());
      obtenerRegistrosPlanillas()
        .then((lista) => {
          if (activo) {
            setRegistros(lista);
            setCargandoRegistros(false);
          }
        })
        .catch(() => {
          if (activo) setCargandoRegistros(false);
        });
    }
    return () => {
      activo = false;
    };
  }, [tab, plantillaActiva]);

  const manejarDescargarRegistro = (registro) => {
    try {
      setErrorRegistro('');
      descargarPDFRegistro(registro);
    } catch (e) {
      setErrorRegistro(e?.message || 'No se pudo regenerar el PDF de esta planilla.');
    }
  };

  const recargarRegistros = async () => {
    setCargandoRegistros(true);
    setRegistros(getRegistrosPlanillas());
    try {
      const lista = await obtenerRegistrosPlanillas();
      setRegistros(lista);
    } catch {
      /* nos quedamos con la lista local */
    } finally {
      setCargandoRegistros(false);
    }
  };

  const normasFiltradas = useMemo(() => {
    const q = normalizar(busquedaNorma.trim());
    return NORMAS.filter((n) => {
      if (etiquetaActiva && !(n.etiquetas || []).includes(etiquetaActiva)) return false;
      if (!q) return true;
      const texto = normalizar(
        [n.codigo, n.titulo, n.resumen, n.organismo, (n.etiquetas || []).join(' '), n.contenido]
          .filter(Boolean)
          .join(' ')
      );
      return texto.includes(q);
    });
  }, [busquedaNorma, etiquetaActiva]);

  const modelosExistentes = useMemo(
    () => MODELOS.filter((m) => MODELOS_EXISTENTES.includes(m.id)),
    []
  );

  if (plantillaActiva) {
    return (
      <PlanillaRunner
        key={plantillaActiva}
        plantillaId={plantillaActiva}
        onBack={() => setPlantillaActiva(null)}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="bg-gradient-to-br from-[#0B1F3A] via-slate-900 to-blue-950 text-white rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-600 rounded-xl shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black leading-tight">Planillas</h2>
            <p className="text-xs md:text-sm text-blue-100/90 mt-1 max-w-2xl leading-relaxed">
              Planillas oficiales y modelos de gestión basados en la normativa argentina. Elegí una
              para completarla, firmarla y descargar el PDF con tu encabezado profesional.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('biblioteca')}
            className={`inline-flex items-center gap-2 text-xs font-black px-4 py-2 rounded-xl cursor-pointer transition ${
              tab === 'biblioteca'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <ClipboardList className="w-4 h-4" /> Biblioteca de planillas
          </button>
          <button
            type="button"
            onClick={() => setTab('normativa')}
            className={`inline-flex items-center gap-2 text-xs font-black px-4 py-2 rounded-xl cursor-pointer transition ${
              tab === 'normativa'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Normativa ({NORMAS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('mias')}
            className={`inline-flex items-center gap-2 text-xs font-black px-4 py-2 rounded-xl cursor-pointer transition ${
              tab === 'mias'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <FileText className="w-4 h-4" /> Mis planillas
          </button>
        </div>
      </div>

      {tab === 'biblioteca' && (
        <>
          <PerfilProfesionalBar />

          <div>
            <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Planillas oficiales y modelos
                </h3>
                <p className="text-[11px] text-slate-500">
                  La “oficial” replica una planilla de la norma; el “modelo” es una adaptación
                  profesional. Siempre se indica la base legal.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PLANTILLAS_OFICIALES.map((p) => {
                const items = contarItems(p);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlantillaActiva(p.id)}
                    className="text-left bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 hover:shadow-md transition-all p-4 cursor-pointer group"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2.5 rounded-xl shrink-0 ${
                          p.tipo === 'oficial'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-700 text-white'
                        }`}
                      >
                        {p.tipo === 'oficial' ? (
                          <ShieldCheck className="w-5 h-5" />
                        ) : (
                          <ClipboardList className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              p.tipo === 'oficial'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.tipo === 'oficial' ? 'Oficial' : 'Modelo'}
                          </span>
                          <span className="text-[10px] text-slate-500">{p.categoria}</span>
                        </div>
                        <h4 className="text-sm font-black text-slate-900 mt-1 leading-snug group-hover:text-blue-800">
                          {p.nombre}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                          {p.descripcion}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {items > 0 && (
                            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                              {items} ítems
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400">
                            v{p.version} · PDF con firmas
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 shrink-0 mt-1" />
                    </div>
                  </button>
                );
              })}
              {PLANTILLAS_PROXIMAS.map((p) => (
                <div
                  key={p.id}
                  className="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-200 text-slate-500 shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">
                          Próximamente
                        </span>
                        <span className="text-[10px] text-slate-500">{p.categoria || 'Altura'}</span>
                      </div>
                      <h4 className="text-sm font-black text-slate-700 mt-1">{p.nombre}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{p.descripcion}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-black text-slate-900">Planillas y permisos de la app</h3>
            <p className="text-[11px] text-slate-500 mb-2">
              Formularios que ya funcionan en la app (constancia de capacitación, control de
              contratistas, permisos diarios, ATS/APR, check de herramientas).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {modelosExistentes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onAbrirModelo && onAbrirModelo(m.id)}
                  className="text-left bg-white rounded-2xl border border-slate-200 md:border-slate-200 hover:border-slate-400 shadow-xs p-4 cursor-pointer transition group flex items-start gap-3"
                >
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0 group-hover:bg-slate-200">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-black text-slate-900 leading-snug">{m.titulo}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      {m.subtitulo}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 ml-auto shrink-0 mt-1" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => onIrTab && onIrTab('epp')}
                className="text-left bg-amber-50 rounded-2xl border border-amber-200 hover:border-amber-300 shadow-xs p-4 cursor-pointer transition group flex items-start gap-3"
              >
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                  <Info className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-black text-amber-950 leading-snug">
                    Entrega de EPP — Res. 299/11
                  </h4>
                  <p className="text-[11px] text-amber-800/80 mt-0.5 leading-relaxed">
                    La constancia de EPP vigente se está actualizando al formulario obligatorio de la
                    Res. 299/11. Por ahora se usa el módulo actual de EPP.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-400 group-hover:text-amber-700 ml-auto shrink-0 mt-1" />
              </button>
            </div>
          </div>
        </>
      )}

      {tab === 'normativa' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
            <div className="flex items-start gap-2 text-[11px] text-slate-500">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
              <span>
                {AVISO_LEGAL} Esta biblioteca viaja en la app para consulta sin internet; los
                enlaces abren la fuente oficial.
              </span>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={busquedaNorma}
                onChange={(e) => setBusquedaNorma(e.target.value)}
                placeholder="Buscar norma, tema o palabra (ej: altura, EPP, excavación…)"
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setEtiquetaActiva('')}
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition ${
                  !etiquetaActiva
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Todas
              </button>
              {ETIQUETAS_NORMAS.map((et) => (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => setEtiquetaActiva(etiquetaActiva === et.id ? '' : et.id)}
                  className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer transition ${
                    etiquetaActiva === et.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {et.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {normasFiltradas.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                No se encontraron normas con ese criterio.
              </div>
            )}
            {normasFiltradas.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex items-start gap-3"
              >
                <div className="p-2 rounded-xl bg-slate-900 text-white shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wide text-blue-800 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">
                      {n.codigo}
                    </span>
                    <span className="text-[10px] text-slate-500">{n.tipo}</span>
                    {n.estado === 'vigente' && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        Vigente
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-black text-slate-900 mt-1 leading-snug">{n.titulo}</h4>
                  <p className="text-[12px] text-slate-600 mt-1 leading-relaxed">{n.resumen}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setNormaAbierta(n)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-black text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                      Ver ficha y texto <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {n.urlOficial && (
                      <a
                        href={n.urlOficial}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                      >
                        Fuente oficial <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'mias' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Planillas guardadas</h3>
                <p className="text-[12px] text-slate-600 mt-1 max-w-2xl leading-relaxed">
                  Son las planillas que completaste y firmaste. Se guardan en este dispositivo y en
                  tu <strong>respaldo automático de la nube</strong>; si la base de planillas está
                  configurada, también en la tabla de registros con su PDF. Podés volver a
                  descargarlas cuando quieras.
                </p>
              </div>
              <button
                type="button"
                onClick={recargarRegistros}
                disabled={cargandoRegistros}
                className="inline-flex items-center gap-1.5 text-[11px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 px-3 py-2 rounded-xl cursor-pointer transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${cargandoRegistros ? 'animate-spin' : ''}`} />
                {cargandoRegistros ? 'Actualizando…' : 'Actualizar'}
              </button>
            </div>
            {errorRegistro && (
              <div className="mt-3 text-[12px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {errorRegistro}
              </div>
            )}
          </div>

          {registros.length === 0 && !cargandoRegistros && (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-black text-slate-800">Todavía no hay planillas guardadas</h4>
              <p className="text-[12px] text-slate-500 mt-1 max-w-md mx-auto">
                Abrí una planilla de la biblioteca, completala y tocá “Generar PDF”. Acá va a quedar
                guardada para volver a descargarla.
              </p>
              <button
                type="button"
                onClick={() => setTab('biblioteca')}
                className="mt-4 inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer transition"
              >
                Ir a la biblioteca <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {registros.map((r) => {
            const estado = ESTADOS_NUBE[r.estadoNube] || ESTADOS_NUBE.local;
            return (
              <div
                key={r.codigo || r.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="p-2.5 rounded-xl bg-blue-700 text-white shrink-0 self-start">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {r.codigo || '—'}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${estado.clase}`}>
                      {estado.label}
                    </span>
                    {r.tipo === 'oficial' && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        Oficial
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-black text-slate-900 mt-1 leading-snug">
                    {r.plantillaNombre}
                  </h4>
                  <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>Fecha: {fechaCorta(r.fecha || r.creadoEn)}</span>
                    {r.empresa && <span>Empresa: {r.empresa}</span>}
                    {r.obra && <span>Obra / ubicación: {r.obra}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => manejarDescargarRegistro(r)}
                  className="inline-flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer transition shrink-0"
                >
                  <Download className="w-3.5 h-3.5" /> Descargar PDF
                </button>
              </div>
            );
          })}

          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex items-start gap-2 text-[11px] text-slate-600">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
            <span>
              <strong>Próximamente (Fase B):</strong> crear tus propias planillas con un constructor,
              duplicar las oficiales para adaptarlas y subir planillas en PDF/imagen. En esta fase ya
              podés crear y guardar planillas completadas desde la biblioteca.
            </span>
          </div>
        </div>
      )}

      {/* Modal de norma */}
      {normaAbierta && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-xs p-3 md:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-4">
            <div className="flex items-start justify-between gap-3 p-5 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl z-10">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wide text-blue-800 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">
                    {normaAbierta.codigo}
                  </span>
                  <span className="text-[10px] text-slate-500">{normaAbierta.tipo}</span>
                  <span className="text-[10px] text-slate-500">· {normaAbierta.organismo}</span>
                </div>
                <h3 className="text-base md:text-lg font-black text-slate-900 mt-1">
                  {normaAbierta.titulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNormaAbierta(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer shrink-0"
                aria-label="Cerrar ficha"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Resumen
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">{normaAbierta.resumen}</p>
              </div>
              {(normaAbierta.puntosClave || []).length > 0 && (
                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Puntos clave
                  </h4>
                  <ul className="space-y-1.5">
                    {normaAbierta.puntosClave.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-[13px] text-slate-700">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {normaAbierta.contenido && (
                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    {normaAbierta.notaTexto ? 'Extracto de la norma' : 'Texto'}
                  </h4>
                  <pre className="whitespace-pre-wrap font-sans text-[12px] text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed max-h-96 overflow-y-auto">
                    {normaAbierta.contenido}
                  </pre>
                  {normaAbierta.notaTexto && (
                    <p className="text-[10px] text-slate-400 mt-1">{normaAbierta.notaTexto}</p>
                  )}
                </div>
              )}
              {(normaAbierta.anexos || []).length > 0 && (
                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Anexos oficiales
                  </h4>
                  <div className="space-y-1.5">
                    {normaAbierta.anexos.map((a, i) => (
                      <a
                        key={i}
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-[12px] font-bold text-blue-700 hover:text-blue-900"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> {a.titulo}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-[10px] text-slate-400">
                  Verificado: {normaAbierta.verificadoEn || '—'} · Fuente oficial recomendada
                </span>
                {normaAbierta.urlOficial && (
                  <a
                    href={normaAbierta.urlOficial}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-black text-blue-700 hover:text-blue-900"
                  >
                    Abrir fuente oficial <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
