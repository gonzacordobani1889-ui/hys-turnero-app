// src/components/Sidebar.jsx
// Menú lateral estilo Safety Panel (azul marino #0B1F3A + acento azul vibrante).
// En escritorio queda fijo a la izquierda; en celular se abre como drawer deslizable.

import React from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  HardHat,
  FileSpreadsheet,
  Gauge,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  X,
  QrCode,
  AlertTriangle,
  History,
  ClipboardCheck
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio', icono: LayoutDashboard },
  { id: 'legajo', label: 'Legajo digital', icono: FolderOpen, badge: '★' },
  { id: 'equipos', label: 'Equipos QR', icono: QrCode },
  { id: 'turnero', label: 'Inspecciones / Turnero', icono: HardHat },
  { id: 'planillas', label: 'Planillas y Permisos', icono: FileSpreadsheet },
  { id: 'desvios', label: 'Desvíos', icono: AlertTriangle },
  { id: 'riesgos', label: 'Riesgos (ATS / APR)', icono: Gauge },
  { id: 'capacitaciones', label: 'Capacitaciones', icono: GraduationCap },
  { id: 'epp', label: 'Entrega de EPP', icono: ClipboardCheck },
  { id: 'trazabilidad', label: 'Trazabilidad', icono: History },
  { id: 'sincronizacion', label: 'Sincronización', icono: RefreshCw }
];

export default function Sidebar({ activeTab, onSelectTab, abiertoMovil, onCerrarMovil, perfilNombre }) {
  const contenido = (
    <div className="flex flex-col h-full bg-[#0B1F3A] text-white w-64 select-none">
      {/* Marca */}
      <div className="p-5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/40 shrink-0">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-black text-base leading-tight tracking-tight">HyS Panel</div>
            <div className="text-[11px] text-blue-200/80 font-medium truncate max-w-[130px]">
              {perfilNombre || 'Felipe René'}
            </div>
          </div>
        </div>
        <button
          onClick={onCerrarMovil}
          className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-lg cursor-pointer"
          aria-label="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icono = item.icono;
          const activo = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onCerrarMovil();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activo
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icono className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left truncate">{item.label}</span>
              {item.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-black ${activo ? 'bg-white/20 text-white' : 'bg-blue-500/20 text-blue-300'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Pie del sidebar */}
      <div className="p-4 border-t border-white/10 text-[11px] text-slate-400">
        <div className="font-bold text-slate-300">Modo Obra · PWA Offline</div>
        <div>Ley 19.587 · Dec. 911/96 · Res. 61/23</div>
      </div>
    </div>
  );

  return (
    <>
      {/* Escritorio: fijo */}
      <aside className="hidden lg:flex lg:shrink-0 sticky top-0 h-screen z-30">
        {contenido}
      </aside>

      {/* Celular: drawer */}
      {abiertoMovil && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onCerrarMovil} />
          <div className="relative z-10 h-full shadow-2xl">{contenido}</div>
        </div>
      )}
    </>
  );
}
