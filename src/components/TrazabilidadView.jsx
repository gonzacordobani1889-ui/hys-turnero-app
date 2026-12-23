// src/components/TrazabilidadView.jsx
// Evidencia de auditoría: lista cronológica de eventos (qué pasó, cuándo y quién lo hizo).
// Incluye inspecciones, desvíos (creación / resolución / cierre / rechazo), equipos, PTS,
// planillas, capacitaciones, ATS y APR.

import React, { useMemo, useState } from 'react';
import { History, Search, ChevronDown, ChevronRight, RefreshCw, ShieldCheck, FileSpreadsheet, FileText } from 'lucide-react';
import { getEventos } from '../utils/trazabilidad';
import { exportarTrazabilidadExcel, exportarTrazabilidadPDF } from '../utils/exportarDatos';

const ACCION_BADGE = {
  Creación: 'bg-emerald-100 text-emerald-800',
  Inspección: 'bg-indigo-100 text-indigo-800',
  Resolución: 'bg-blue-100 text-blue-800',
  Cierre: 'bg-emerald-700 text-white',
  Rechazo: 'bg-rose-100 text-rose-800',
  Modificación: 'bg-amber-100 text-amber-800',
  Eliminación: 'bg-slate-200 text-slate-700'
};

const ACCIONES = ['Todas', 'Creación', 'Inspección', 'Resolución', 'Cierre', 'Rechazo', 'Modificación', 'Eliminación'];

const formatearValor = (valor) => {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (typeof valor === 'object') return JSON.stringify(valor);
  return String(valor);
};

export default function TrazabilidadView() {
  const [eventos, setEventos] = useState(() => getEventos());
  const [filtroAccion, setFiltroAccion] = useState('Todas');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [abiertos, setAbiertos] = useState({});

  const tipos = useMemo(() => {
    const set = new Set(eventos.map((e) => e.tipo).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [eventos]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return eventos.filter((e) => {
      if (filtroAccion !== 'Todas' && e.accion !== filtroAccion) return false;
      if (filtroTipo !== 'todos' && e.tipo !== filtroTipo) return false;
      if (!q) return true;
      const campos = e.campos ? JSON.stringify(e.campos) : '';
      return `${e.accion} ${e.tipo} ${e.quien} ${e.detalle} ${e.origen} ${e.refId || ''} ${campos}`
        .toLowerCase()
        .includes(q);
    });
  }, [eventos, filtroAccion, filtroTipo, busqueda]);

  const toggle = (id) => setAbiertos((prev) => ({ ...prev, [id]: !prev[id] }));

  const refrescar = () => {
    setEventos(getEventos());
  };

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#0B1F3A] text-white rounded-2xl shadow-xs">
            <History className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-blue-700">
              Auditoría · Evidencia
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">Trazabilidad</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Evidencia de auditoría de la organización: qué pasó, cuándo y quién lo hizo.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
            {eventos.length} evento{eventos.length === 1 ? '' : 's'} registrado{eventos.length === 1 ? '' : 's'}
          </span>
          <button
            onClick={() => exportarTrazabilidadExcel(filtrados)}
            className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
            title="Exportar la trazabilidad filtrada a Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => exportarTrazabilidadPDF(filtrados)}
            className="flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
            title="Exportar la trazabilidad filtrada a PDF"
          >
            <FileText className="w-4 h-4 text-rose-700" />
            <span>PDF</span>
          </button>
          <button
            onClick={refrescar}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ACCIONES.map((a) => {
            const activa = filtroAccion === a;
            return (
              <button
                key={a}
                onClick={() => setFiltroAccion(a)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                  activa
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {a}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por quién, registro, detalle, código…"
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <select
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            aria-label="Filtrar por tipo de registro"
          >
            <option value="todos">Todos los tipos</option>
            {tipos.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla */}
      {filtrados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h3 className="text-base font-black text-slate-900">
            {eventos.length === 0 ? 'Todavía no hay eventos de trazabilidad' : 'No hay eventos con ese filtro'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {eventos.length === 0
              ? 'Cada emisión de planilla, PTS, inspección QR, desvío y solución queda registrada acá con fecha, quién y detalle.'
              : 'Probá con otra acción, otro tipo de registro o limpiá la búsqueda.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[820px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-[11px] uppercase tracking-wide text-slate-500">
                  <th className="p-3 font-black">Fecha y hora</th>
                  <th className="p-3 font-black">Acción</th>
                  <th className="p-3 font-black">Tipo de registro</th>
                  <th className="p-3 font-black">Quién</th>
                  <th className="p-3 font-black">Origen</th>
                  <th className="p-3 font-black">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtrados.map((ev) => {
                  const campos = ev.campos && typeof ev.campos === 'object' ? ev.campos : null;
                  const nCampos = campos ? Object.keys(campos).length : 0;
                  const abierto = Boolean(abiertos[ev.id]);
                  return (
                    <React.Fragment key={ev.id}>
                      <tr className="hover:bg-slate-50/70 align-top">
                        <td className="p-3 text-slate-600 whitespace-nowrap">{ev.fecha}</td>
                        <td className="p-3 whitespace-nowrap">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${ACCION_BADGE[ev.accion] || 'bg-slate-100 text-slate-700'}`}>
                            {ev.accion}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-800 whitespace-nowrap">{ev.tipo}</td>
                        <td className="p-3 text-slate-700">{ev.quien}</td>
                        <td className="p-3 text-slate-500 whitespace-nowrap">{ev.origen || 'Web'}</td>
                        <td className="p-3 text-slate-700">
                          <div className="flex items-start gap-2">
                            <span className="leading-snug">{ev.detalle}</span>
                            {campos && nCampos > 0 && (
                              <button
                                type="button"
                                onClick={() => toggle(ev.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:underline whitespace-nowrap cursor-pointer shrink-0"
                              >
                                {abierto ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                {abierto ? 'Ocultar' : `Ver detalle (${nCampos} campo${nCampos === 1 ? '' : 's'})`}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {abierto && campos && (
                        <tr className="bg-slate-50/80">
                          <td />
                          <td colSpan={5} className="p-3 pt-0">
                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 bg-white border border-slate-200 rounded-xl p-3">
                              {Object.entries(campos).map(([k, v]) => (
                                <div key={k} className="flex items-start gap-2 text-[11px]">
                                  <dt className="font-black text-slate-500 uppercase tracking-wide shrink-0 min-w-[92px]">{k}</dt>
                                  <dd className="text-slate-800 break-words">{formatearValor(v)}</dd>
                                </div>
                              ))}
                            </dl>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-slate-100 text-[11px] text-slate-400 bg-slate-50/60">
            Mostrando {filtrados.length} de {eventos.length} eventos · registro local del dispositivo · incluido en el respaldo JSON
          </div>
        </div>
      )}
    </div>
  );
}
