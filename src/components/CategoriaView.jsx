// src/components/CategoriaView.jsx
import React from 'react';
import { ArrowLeft, ChevronRight, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import IlustracionTarea from './IlustracionTarea';

export default function CategoriaView({ categoria, onSelectSubTarea, onBack }) {
  const subTareas = categoria.subTareas || [];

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

      {/* ESPACIO RESERVADO: Módulo de Planillas de Control Específicas */}
      <section
        id="contenedor-planillas-control"
        data-seccion="planillas-categoria"
        className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-5 md:p-6 text-center space-y-2 mt-6"
      >
        <div className="w-12 h-12 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center mx-auto">
          <FileSpreadsheet className="w-6 h-6 text-slate-600" />
        </div>
        <h3 className="text-sm md:text-base font-black text-slate-800 uppercase tracking-wide">
          Planillas de Control de {categoria.titulo}
        </h3>
        <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
          [Espacio reservado] Módulo preparado para la inyección de la base de datos de planillas de control e inspección específicas (PTS, Permisos Diarios y Formularios sectoriales).
        </p>
        <div className="pt-2">
          <span className="inline-block text-[11px] font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            Próximamente disponible
          </span>
        </div>
      </section>
    </div>
  );
}
