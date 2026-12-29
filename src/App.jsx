// src/App.jsx
// Shell principal estilo Safety Panel (menú lateral azul marino + barra superior Online/Offline)
// Integrando Dashboard Inicio, Legajo Digital (Obras + Felipe René), Turnero 2 pasos,
// Planillas/Permisos (Visita, Contratistas, Altura Res. 61/23), Riesgos (ATS/APR),
// Capacitaciones (Ley 19.587), Sincronización offline y Asistente virtual.

import React, { useState, useEffect } from 'react';
import {
  Menu,
  FolderArchive,
  Wifi,
  WifiOff,
  Wrench,
  ClipboardList,
  Gauge,
  GraduationCap,
  ClipboardCheck,
  Users,
  ShieldAlert
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardInicio from './components/DashboardInicio';
import LegajoDigitalView from './components/LegajoDigitalView';
import EquiposView from './components/EquiposView';
import DesviosView from './components/DesviosView';
import TrazabilidadView from './components/TrazabilidadView';
import EntregaEppView from './components/EntregaEppView';
import CloudSyncManager from './components/CloudSyncManager';
import { pedirAlmacenamientoPersistente } from './utils/persistencia';
import SincronizacionView from './components/SincronizacionView';
import TurneroCard from './components/TurneroCard';
import CategoriaView from './components/CategoriaView';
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
import { TAREAS_CRITICAS } from './data/tareas';
import { MODELOS } from './data/modelos';
import { buscarEnTareas } from './utils/busqueda';
import { getPerfilProfesional } from './utils/perfilProfesional';

const MODELO_ICONOS = {
  Wrench,
  ClipboardList,
  Gauge,
  GraduationCap,
  ClipboardCheck,
  Users,
  ShieldAlert
};

const TITULO_TAB = {
  inicio: 'Panel General',
  legajo: 'Legajo Digital',
  equipos: 'Equipos e Inspecciones QR',
  turnero: 'Inspecciones y Turnero',
  planillas: 'Planillas y Permisos',
  desvios: 'Desvíos',
  riesgos: 'Riesgos (ATS / APR)',
  capacitaciones: 'Capacitaciones',
  epp: 'Entrega de EPP',
  trazabilidad: 'Trazabilidad',
  sincronizacion: 'Sincronización Offline'
};

const leerEquipoDeUrl = () => {
  try {
    return new URLSearchParams(window.location.search).get('equipo');
  } catch {
    return null;
  }
};

export default function App() {
  const [equipoInicial, setEquipoInicial] = useState(() => leerEquipoDeUrl());
  const [activeTab, setActiveTab] = useState(() => (leerEquipoDeUrl() ? 'equipos' : 'inicio'));
  const [menuMovil, setMenuMovil] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [refreshKey, setRefreshKey] = useState(0);

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);
  const [subTareaSeleccionada, setSubTareaSeleccionada] = useState(null);
  const [historialAbierto, setHistorialAbierto] = useState(false);
  const [modeloSeleccionado, setModeloSeleccionado] = useState(null);
  const [permisoCategoriaId, setPermisoCategoriaId] = useState(null);
  const [capacitacionInicialId, setCapacitacionInicialId] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  const perfil = getPerfilProfesional();
  const iniciales = (perfil.nombre || 'FR')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Pedirle al navegador que no borre los datos locales por falta de espacio.
  useEffect(() => {
    pedirAlmacenamientoPersistente();
  }, []);

  const resultados = buscarEnTareas(busqueda);
  const hayBusqueda = busqueda.trim().length > 0;

  const irTab = (tabId) => {
    setActiveTab(tabId);
    setEquipoInicial(null);
    setModeloSeleccionado(null);
    setPermisoCategoriaId(null);
    setCapacitacionInicialId(null);
    if (tabId !== 'turnero') {
      setCategoriaSeleccionada(null);
      setSubTareaSeleccionada(null);
    }
    setBusqueda('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirCategoria = (categoria) => {
    setActiveTab('turnero');
    setCategoriaSeleccionada(categoria);
    setSubTareaSeleccionada(null);
    setModeloSeleccionado(null);
    setBusqueda('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirModelo = (id) => {
    setModeloSeleccionado(id);
    if (id !== 'permisos-trabajo') setPermisoCategoriaId(null);
    if (id !== 'capacitacion') setCapacitacionInicialId(null);
    setCategoriaSeleccionada(null);
    setSubTareaSeleccionada(null);
    setBusqueda('');
    if (id === 'capacitacion') setActiveTab('capacitaciones');
    else if (id === 'ats' || id === 'apr') setActiveTab('riesgos');
    else setActiveTab('planillas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirPermiso = (categoriaId) => {
    setPermisoCategoriaId(categoriaId);
    setModeloSeleccionado('permisos-trabajo');
    setActiveTab('planillas');
    setBusqueda('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirCapacitacion = (capId) => {
    setCapacitacionInicialId(capId);
    setModeloSeleccionado('capacitacion');
    setActiveTab('capacitaciones');
    setBusqueda('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const manejarBuscarAsistente = (texto) => {
    setActiveTab('turnero');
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

  // Se llama cuando EquiposView ya tomó el código del QR: limpia el estado y la URL.
  const consumirEquipoInicial = () => {
    setEquipoInicial(null);
    try {
      if (window.location.search) window.history.replaceState({}, '', window.location.pathname);
    } catch {
      /* noop */
    }
  };

  const renderModeloActivo = () => {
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
            onBack={() => irTab('inicio')}
          />
        );
      default:
        return null;
    }
  };

  const renderGrillaModelos = (ids, titulo, subtitulo) => {
    const items = MODELOS.filter((m) => ids.includes(m.id));
    return (
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
          <h2 className="text-xl md:text-2xl font-black text-slate-900">{titulo}</h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1">{subtitulo}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((modelo) => {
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
      </div>
    );
  };

  const renderContenido = () => {
    if (modeloSeleccionado) {
      return renderModeloActivo();
    }

    switch (activeTab) {
      case 'inicio':
        return (
          <DashboardInicio
            key={`dash-${refreshKey}`}
            onIrTab={irTab}
            onAbrirModelo={abrirModelo}
            onAbrirPermiso={abrirPermiso}
          />
        );
      case 'legajo':
        return <LegajoDigitalView key={`leg-${refreshKey}`} />;
      case 'equipos':
        return (
          <EquiposView
            initialCodigo={equipoInicial}
            onConsumirCodigoInicial={consumirEquipoInicial}
            onIrDesvios={() => irTab('desvios')}
          />
        );
      case 'desvios':
        return <DesviosView />;
      case 'trazabilidad':
        return <TrazabilidadView />;
      case 'epp':
        return <EntregaEppView />;
      case 'capacitaciones':
        return (
          <Capacitaciones
            initialCapacitacionId={capacitacionInicialId}
            onBack={() => irTab('inicio')}
          />
        );
      case 'planillas':
        return renderGrillaModelos(
          ['constancia-visita', 'control-contratistas', 'permisos-trabajo', 'check-herramientas'],
          'Planillas y Permisos de Trabajo',
          'Formularios oficiales listos para completar en campo y exportar en PDF con encabezado de Felipe René.'
        );
      case 'riesgos':
        return renderGrillaModelos(
          ['ats', 'apr'],
          'Evaluación de Riesgos (ATS / APR)',
          'Desglose paso a paso de la tarea y matriz de probabilidad por consecuencia.'
        );
      case 'sincronizacion':
        return <SincronizacionView onDataRestored={() => setRefreshKey((k) => k + 1)} />;
      case 'turnero':
      default:
        if (subTareaSeleccionada && categoriaSeleccionada) {
          return (
            <DetalleTarea
              tarea={categoriaSeleccionada}
              subTarea={subTareaSeleccionada}
              onBack={() => setSubTareaSeleccionada(null)}
            />
          );
        }
        if (categoriaSeleccionada) {
          return (
            <CategoriaView
              categoria={categoriaSeleccionada}
              onSelectSubTarea={(st) => setSubTareaSeleccionada(st)}
              onBack={() => setCategoriaSeleccionada(null)}
              onAbrirPermiso={abrirPermiso}
              onAbrirCapacitacion={abrirCapacitacion}
              onAbrirModelo={abrirModelo}
            />
          );
        }
        return (
          <div className="space-y-6">
            <Buscador
              busqueda={busqueda}
              onChange={setBusqueda}
              resultados={resultados}
              onSelect={abrirCategoria}
            />
            {!hayBusqueda && (
              <>
                <div className="bg-white p-5 md:p-6 rounded-2xl shadow-xs border border-slate-200 text-center">
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-black rounded-full mb-2 uppercase tracking-wider">
                    Paso 1: Seleccione la Categoría de Riesgo
                  </span>
                  <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                    ¿Qué trabajo se va a realizar en obra?
                  </h2>
                  <p className="text-xs md:text-sm text-slate-600 max-w-xl mx-auto mt-1.5 leading-relaxed">
                    Toque una categoría para ver sus <strong>sub-tareas</strong>, <strong>permisos diarios</strong>, capacitaciones y normativa SRT vigente.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {TAREAS_CRITICAS.map((tarea) => (
                    <TurneroCard
                      key={tarea.id}
                      tarea={tarea}
                      onSelect={abrirCategoria}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-800 flex font-sans">
      {/* Menú lateral azul marino */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={irTab}
        abiertoMovil={menuMovil}
        onCerrarMovil={() => setMenuMovil(false)}
        perfilNombre={perfil.nombre}
      />

      {/* Columna principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Barra superior compacta */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMenuMovil(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base md:text-lg font-black text-slate-900 truncate">
              {TITULO_TAB[activeTab] || 'HyS Panel'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Indicador Online / Offline (inspirado en iWeb) */}
            <button
              onClick={() => irTab('sincronizacion')}
              className={`flex items-center gap-1.5 text-[11px] font-black px-2.5 py-1.5 rounded-full border cursor-pointer transition ${
                online
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
              title="Ver estado de sincronización y respaldo"
            >
              {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{online ? 'Online' : 'Offline'}</span>
            </button>

            <button
              onClick={() => setHistorialAbierto(true)}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3 py-2 rounded-xl cursor-pointer transition"
            >
              <FolderArchive className="w-4 h-4" />
              <span className="hidden sm:inline">Historial PTS</span>
            </button>

            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-black text-xs flex items-center justify-center border border-blue-200">
              {iniciales || 'FR'}
            </div>
          </div>
        </header>

        {/* Contenido */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6">
          {renderContenido()}
        </main>

        {/* Pie */}
        <footer className="bg-white border-t border-slate-200 py-3 px-6 text-center text-[11px] text-slate-400">
          HyS Panel &middot; Gestión de Seguridad e Higiene Laboral &middot; PWA Offline
        </footer>
      </div>

      {/* Modal Historial PTS */}
      <HistorialModal
        isOpen={historialAbierto}
        onClose={() => setHistorialAbierto(false)}
      />

      {/* Respaldo automático en la nube (invisible) */}
      <CloudSyncManager />

      {/* Asistente virtual */}
      <Asistente
        onAbrirTarea={abrirCategoria}
        onAbrirModelo={abrirModelo}
        onBuscar={manejarBuscarAsistente}
      />
    </div>
  );
}
