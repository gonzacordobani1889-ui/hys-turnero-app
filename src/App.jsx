// src/App.jsx
import React, { useState } from 'react';
import { Wrench, FolderOpen, ClipboardList, Gauge, GraduationCap, ClipboardCheck, Users, ShieldAlert } from 'lucide-react';
import Header from './components/Header';
import TurneroCard from './components/TurneroCard';
import DetalleTarea from './components/DetalleTarea';
import HistorialModal from './components/HistorialModal';
import Buscador from './components/Buscador';
import CheckHerramientas from './components/CheckHerramientas';
import ATSForm from './components/ATSForm';
import APRForm from './components/APRForm';
import Capacitaciones from './components/Capacitaciones';
import ConstanciaVisitaForm from './components/ConstanciaVisitaForm';
import ControlContratistasForm from './components/ControlContratistasForm';
import PermisoTrabajoForm from './components/PermisoTrabajoForm';
import Asistente from './components/Asistente';
import CategoriaView from './components/CategoriaView';
import { TAREAS_CRITICAS } from './data/tareas';
import { MODELOS } from './data/modelos';
import { buscarEnTareas } from './utils/busqueda';

const MODELO_ICONOS = { Wrench, ClipboardList, Gauge, GraduationCap, ClipboardCheck, Users, ShieldAlert };

export default function App() {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);
  const [subTareaSeleccionada, setSubTareaSeleccionada] = useState(null);
  const [historialAbierto, setHistorialAbierto] = useState(false);
  const [modeloSeleccionado, setModeloSeleccionado] = useState(null);
  const [permisoCategoriaId, setPermisoCategoriaId] = useState(null);
  const [capacitacionInicialId, setCapacitacionInicialId] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  const resultados = buscarEnTareas(busqueda);
  const hayBusqueda = busqueda.trim().length > 0;

  // Paso 1 -> Paso 2: Abrir la categoría seleccionada
  const abrirCategoria = (categoria) => {
    setCategoriaSeleccionada(categoria);
    setSubTareaSeleccionada(null);
    setModeloSeleccionado(null);
    setBusqueda('');
  };

  // Paso 2 -> Detalle: Abrir la sub-tarea dentro de la categoría
  const abrirSubTarea = (subTarea) => {
    setSubTareaSeleccionada(subTarea);
  };

  // Volver desde detalle de sub-tarea a la pantalla de la categoría
  const volverACategoria = () => {
    setSubTareaSeleccionada(null);
  };

  // Volver desde categoría al menú principal
  const volverAMenuPrincipal = () => {
    setCategoriaSeleccionada(null);
    setSubTareaSeleccionada(null);
  };

  // Apertura directa desde buscador
  const abrirTareaDesdeBuscador = (tarea) => {
    setCategoriaSeleccionada(tarea);
    setSubTareaSeleccionada(null);
    setModeloSeleccionado(null);
    setBusqueda('');
  };

  const abrirModelo = (id) => {
    setModeloSeleccionado(id);
    if (id !== 'permisos-trabajo') setPermisoCategoriaId(null);
    if (id !== 'capacitacion') setCapacitacionInicialId(null);
    setCategoriaSeleccionada(null);
    setSubTareaSeleccionada(null);
    setBusqueda('');
  };

  const abrirPermiso = (categoriaId) => {
    setPermisoCategoriaId(categoriaId);
    setModeloSeleccionado('permisos-trabajo');
    setBusqueda('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirCapacitacion = (capId) => {
    setCapacitacionInicialId(capId);
    setModeloSeleccionado('capacitacion');
    setBusqueda('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const manejarBuscarAsistente = (texto) => {
    setCategoriaSeleccionada(null);
    setSubTareaSeleccionada(null);
    setModeloSeleccionado(null);
    setBusqueda(texto);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cerrarModelo = () => {
    setModeloSeleccionado(null);
    setPermisoCategoriaId(null);
    setCapacitacionInicialId(null);
  };

  const renderModelo = () => {
    switch (modeloSeleccionado) {
      case 'constancia-visita':
        return <ConstanciaVisitaForm onBack={cerrarModelo} />;
      case 'control-contratistas':
        return <ControlContratistasForm onBack={cerrarModelo} />;
      case 'permisos-trabajo':
        return (
          <PermisoTrabajoForm
            initialCategoriaId={permisoCategoriaId}
            onBack={cerrarModelo}
            onAbrirCapacitacion={abrirCapacitacion}
          />
        );
      case 'ats':
        return <ATSForm onBack={cerrarModelo} />;
      case 'apr':
        return <APRForm onBack={cerrarModelo} />;
      case 'check-herramientas':
        return <CheckHerramientas onBack={cerrarModelo} />;
      case 'capacitacion':
        return (
          <Capacitaciones
            initialCapacitacionId={capacitacionInicialId}
            onBack={cerrarModelo}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans">
      {/* 1. Encabezado estilo Turnero con botón de Historial */}
      <Header onOpenHistorial={() => setHistorialAbierto(true)} />

      {/* 2. Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6">
        {modeloSeleccionado ? (
          renderModelo()
        ) : subTareaSeleccionada && categoriaSeleccionada ? (
          /* Paso 3: Detalle de la sub-tarea dentro de la categoría */
          <DetalleTarea
            tarea={categoriaSeleccionada}
            subTarea={subTareaSeleccionada}
            onBack={volverACategoria}
          />
        ) : categoriaSeleccionada ? (
          /* Paso 2: Vista de la Categoría con sus Sub-tareas y planillas específicas */
          <CategoriaView
            categoria={categoriaSeleccionada}
            onSelectSubTarea={abrirSubTarea}
            onBack={volverAMenuPrincipal}
            onAbrirPermiso={abrirPermiso}
            onAbrirCapacitacion={abrirCapacitacion}
            onAbrirModelo={abrirModelo}
          />
        ) : (
          /* Paso 1: Pantalla Principal con las 6 Categorías críticas */
          <div className="space-y-6">
            {/* Buscador global */}
            <Buscador
              busqueda={busqueda}
              onChange={setBusqueda}
              resultados={resultados}
              onSelect={abrirTareaDesdeBuscador}
            />

            {/* Sin búsqueda activa: bienvenida + 6 tarjetas de categorías + modelos */}
            {!hayBusqueda && (
              <>
                <div className="bg-white p-5 md:p-6 rounded-2xl shadow-xs border border-slate-200 text-center">
                  <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 text-xs font-black rounded-full mb-2 uppercase tracking-wider">
                    Paso 1: Seleccione la Categoría de Riesgo
                  </span>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                    ¿Qué trabajo se va a realizar en obra?
                  </h2>
                  <p className="text-xs md:text-sm text-slate-600 max-w-xl mx-auto mt-1.5 leading-relaxed">
                    Toque una categoría para ver sus <strong>sub-tareas específicas</strong>, marco normativo reglamentario y planillas de control.
                  </p>
                </div>

                {/* Grilla de las 6 categorías de riesgo crítico */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {TAREAS_CRITICAS.map((tarea) => (
                    <TurneroCard
                      key={tarea.id}
                      tarea={tarea}
                      onSelect={abrirCategoria}
                    />
                  ))}
                </div>

                {/* Documentos y modelos de gestión */}
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <FolderOpen className="w-5 h-5 text-slate-500" />
                    <h2 className="text-sm md:text-base font-black text-slate-700 uppercase tracking-wide">
                      Documentos y Modelos de Gestión
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {MODELOS.map((modelo) => {
                      const Icono = MODELO_ICONOS[modelo.icono] || Wrench;
                      return (
                        <button
                          key={modelo.id}
                          onClick={() => abrirModelo(modelo.id)}
                          className={`${modelo.colorBg} text-white text-left p-5 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-[0.98] flex items-center gap-4 border-2 border-white/20 cursor-pointer group`}
                        >
                          <div className="p-3 bg-black/25 rounded-xl group-hover:scale-105 transition-transform shrink-0">
                            <Icono className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base md:text-lg font-black leading-tight">{modelo.titulo}</h3>
                            <p className="text-xs text-white/85 mt-0.5 leading-relaxed">{modelo.subtitulo}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </main>

      {/* 3. Modal de Historial de Permisos (Persistencia Offline) */}
      <HistorialModal
        isOpen={historialAbierto}
        onClose={() => setHistorialAbierto(false)}
      />

      {/* 4. Pie de página */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-6 text-center text-xs text-slate-500 mt-auto">
        Sistema Ágil de Seguridad e Higiene Laboral &middot; Desarrollado en React 19 + Tailwind CSS &middot; Modo Tótem Táctil
      </footer>

      {/* 5. Asistente virtual de guiado (offline, sin API key) */}
      <Asistente
        onAbrirTarea={abrirCategoria}
        onAbrirModelo={abrirModelo}
        onBuscar={manejarBuscarAsistente}
      />
    </div>
  );
}
