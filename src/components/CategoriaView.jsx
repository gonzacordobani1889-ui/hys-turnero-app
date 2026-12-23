// src/components/CategoriaView.jsx
import React from 'react';
import { ArrowLeft, ChevronRight, FileSpreadsheet, CheckCircle2, ShieldAlert, GraduationCap, ClipboardCheck, Users } from 'lucide-react';
import IlustracionTarea from './IlustracionTarea';
import { PERMISOS_TRABAJO } from '../data/planillas';

export default function CategoriaView({
  categoria,
  onSelectSubTarea,
  onBack,
  onAbrirPermiso,
  onAbrirCapacitacion,
  onAbrirModelo
}) {
  const subTareas = categoria.subTareas || [];
  const permisoCategoria = PERMISOS_TRABAJO.find((p) => p.categoriaId === categoria.id);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Botón Volver al menú principal */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver a Categorías Principales</span>
      </button>

      {/* Cabecera de la Categoría */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white rounded-2xl shadow-lg border-2 border-slate-700 overflow-hidden">
        <div className="p-5 md:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80">
          <div className="flex items-center gap-4">
            <div className="bg-slate-800 rounded-2xl p-2 shrink-0 border border-slate-700">
              <IlustracionTarea id={categoria.id} className="w-14 h-14 md:w-16 md:h-16 text-slate-200" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                Categoría Crítica &middot; Paso 2
              </span>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">
                {categoria.titulo}
              </h2>
              <p className="text-xs md:text-sm text-slate-300 mt-0.5">
                {categoria.subtitulo}
              </p>
            </div>
          </div>
          <span className="bg-slate-700/80 text-white text-xs font-black px-3.5 py-1.5 rounded-lg uppercase tracking-wider border border-slate-600">
            {subTareas.length} Sub-tareas registradas
          </span>
        </div>

        <div className="p-4 md:p-6 bg-slate-950/40">
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-3xl">
            Seleccione la sub-tarea específica a realizar para acceder a los decretos normativos, protocolo de actuación y checklist operativo de campo.
          </p>
        </div>
      </div>

      {/* Listado de Sub-tareas de la Categoría */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-slate-800 font-black text-sm uppercase tracking-wide">
          <CheckCircle2 className="w-4 h-4 text-slate-600" />
          <span>Sub-tareas Específicas Disponibles</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {subTareas.map((st, idx) => (
            <button
              key={st.id || idx}
              onClick={() => onSelectSubTarea(st)}
              className="w-full text-left bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-slate-800 rounded-2xl p-4 md:p-5 shadow-xs hover:shadow-md transition-all duration-150 transform active:scale-[0.98] flex items-center justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-slate-900 group-hover:text-white text-slate-700 font-black text-xs flex items-center justify-center transition-colors shrink-0">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="text-sm md:text-base font-black text-slate-900 group-hover:text-slate-950 leading-snug">
                    {st.titulo}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Tocar para abrir normativa y checklist
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-1 transition-all shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Planillas de Control, Permisos y Capacitaciones de la Categoría */}
      <section
        id="contenedor-planillas-control"
        data-seccion="planillas-categoria"
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 md:p-6 space-y-4 mt-6"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-black text-slate-900 uppercase tracking-wide">
              Planillas, Permisos y Capacitaciones de {categoria.titulo}
            </h3>
            <p className="text-xs text-slate-500">
              Accesos directos con encabezado PDF personalizable para Felipe René.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {permisoCategoria && onAbrirPermiso && (
            <button
              onClick={() => onAbrirPermiso(categoria.id)}
              className="text-left bg-red-50 hover:bg-red-100 border-2 border-red-200 hover:border-red-400 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition group"
            >
              <div className="p-2.5 bg-red-600 text-white rounded-xl shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black uppercase text-red-700 tracking-wider">Permiso Diario</div>
                <div className="text-sm font-black text-slate-900 truncate">{permisoCategoria.titulo}</div>
                <div className="text-[11px] text-slate-600 truncate">{permisoCategoria.normativa}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-red-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          )}

          {permisoCategoria?.capacitacionSugeridaId && onAbrirCapacitacion && (
            <button
              onClick={() => onAbrirCapacitacion(permisoCategoria.capacitacionSugeridaId)}
              className="text-left bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 hover:border-emerald-400 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition group"
            >
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black uppercase text-emerald-700 tracking-wider">Capacitación · Ley 19.587</div>
                <div className="text-sm font-black text-slate-900 truncate">Constancia de Capacitación</div>
                <div className="text-[11px] text-slate-600 truncate">Temario, asistentes y firma en PDF</div>
              </div>
              <ChevronRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          )}

          {categoria.id === 'altura' && onAbrirCapacitacion && (
            <button
              onClick={() => onAbrirCapacitacion('charla-5min')}
              className="text-left bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 hover:border-amber-400 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition group"
            >
              <div className="p-2.5 bg-amber-500 text-white rounded-xl shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Res. SRT 61/23</div>
                <div className="text-sm font-black text-slate-900 truncate">Charla Operativa 5 Min</div>
                <div className="text-[11px] text-slate-600 truncate">Registro diario vinculado al PTS</div>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          )}

          {onAbrirModelo && (
            <>
              <button
                onClick={() => onAbrirModelo('constancia-visita')}
                className="text-left bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 hover:border-blue-400 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition group"
              >
                <div className="p-2.5 bg-blue-700 text-white rounded-xl shrink-0">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-black uppercase text-blue-700 tracking-wider">Visita Profesional</div>
                  <div className="text-sm font-black text-slate-900 truncate">Constancia de Visita HyS</div>
                  <div className="text-[11px] text-slate-600 truncate">26 ítems · Documentación y Condiciones</div>
                </div>
                <ChevronRight className="w-4 h-4 text-blue-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>

              <button
                onClick={() => onAbrirModelo('control-contratistas')}
                className="text-left bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 hover:border-slate-400 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition group"
              >
                <div className="p-2.5 bg-slate-900 text-white rounded-xl shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-black uppercase text-slate-600 tracking-wider">Res. 35/98 · 51/97 · 319/99 · 61/23</div>
                  <div className="text-sm font-black text-slate-900 truncate">Control de Contratistas</div>
                  <div className="text-[11px] text-slate-600 truncate">Hasta 4 contratistas · 18 ítems</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
