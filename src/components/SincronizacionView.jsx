// src/components/SincronizacionView.jsx
// Pantalla de estado Offline / Online y Respaldo (inspirada en el flujo de sincronización de iWeb).

import React, { useState, useEffect, useRef } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Download,
  Upload,
  CheckCircle2,
  Database,
  Cloud,
  FileSpreadsheet
} from 'lucide-react';
import { getHistorialPermisos } from '../utils/storage';
import { getDocumentos } from '../utils/storageModelos';
import { getLegajoState } from '../utils/storageLegajo';
import { exportarRespaldoJSON, importarRespaldoJSON } from '../utils/backupLocal';
import { exportarTodoExcel } from '../utils/exportarDatos';

export default function SincronizacionView({ onDataRestored }) {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [mensaje, setMensaje] = useState('');
  const [resumen, setResumen] = useState({ pts: 0, docs: 0, legajos: 0, obras: 0 });
  const fileRef = useRef(null);

  const cargarResumen = () => {
    const legajo = getLegajoState();
    setResumen({
      pts: getHistorialPermisos().length,
      docs: getDocumentos().length,
      legajos: legajo.documentos.length,
      obras: legajo.obras.length
    });
  };

  useEffect(() => {
    cargarResumen();
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const handleImportar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const n = await importarRespaldoJSON(file);
      cargarResumen();
      setMensaje(`Respaldo restaurado correctamente (${n} módulos actualizados).`);
      if (onDataRestored) onDataRestored();
    } catch (err) {
      setMensaje(`Error al importar: ${err.message}`);
    }
    e.target.value = '';
  };

  // Solo cuentan los documentos realmente emitidos; los ítems del legajo son una checklist
  // (la mayoría son "faltante" al inicio) y se muestran aparte.
  const totalRegistros = resumen.pts + resumen.docs;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${online ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
            {online ? <Wifi className="w-6 h-6" /> : <WifiOff className="w-6 h-6" />}
          </div>
          <div>
            <span className={`text-[11px] font-black uppercase tracking-widest ${online ? 'text-emerald-700' : 'text-rose-700'}`}>
              {online ? 'Conectado · Online' : 'Sin señal · Modo Offline'}
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              Sincronización y Respaldo
            </h2>
          </div>
        </div>
        <button
          onClick={cargarResumen}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Actualizar estado</span>
        </button>
      </div>

      {mensaje && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      {/* Registros guardados localmente */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Registros emitidos</div>
          <div className="text-3xl font-black text-slate-900 mt-1">{totalRegistros}</div>
          <div className="text-[11px] text-slate-400">planillas, constancias, ATS/APR y checks</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Legajo Digital</div>
          <div className="text-3xl font-black text-blue-700 mt-1">{resumen.legajos}</div>
          <div className="text-[11px] text-slate-400">ítems de checklist en {resumen.obras} legajo{resumen.obras === 1 ? '' : 's'} (incluye faltantes)</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Planillas y Capacit.</div>
          <div className="text-3xl font-black text-emerald-700 mt-1">{resumen.docs}</div>
          <div className="text-[11px] text-slate-400">visitas, permisos, cursos, ATS/APR</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">PTS del Turnero</div>
          <div className="text-3xl font-black text-slate-800 mt-1">{resumen.pts}</div>
          <div className="text-[11px] text-slate-400">permisos emitidos</div>
        </div>
      </div>

      {/* Respaldo manual JSON */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-black text-slate-900">Respaldo portátil entre dispositivos</h3>
            <p className="text-xs text-slate-500">
              Mientras no conectemos la base en la nube, descargá un archivo de respaldo para no perder nunca tus legajos ni cambiar de celular fácilmente.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              exportarRespaldoJSON();
              setMensaje('Respaldo descargado en formato JSON.');
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
          >
            <Download className="w-4 h-4" />
            <span>Exportar respaldo completo (.json)</span>
          </button>
          <button
            onClick={() => {
              exportarTodoExcel();
              setMensaje('Libro Excel generado con equipos, inspecciones, desvíos, EPP, trazabilidad, planillas y legajo.');
            }}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Exportar todo a Excel (.xlsx)</span>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 border-2 border-slate-300 text-slate-800 text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
          >
            <Upload className="w-4 h-4" />
            <span>Importar respaldo (.json)</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportar}
            className="hidden"
          />
        </div>
      </div>

      {/* Preparado para Supabase */}
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-5 flex items-start gap-3">
        <Cloud className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="text-sm font-black">Sincronización en la nube (próxima etapa: Supabase)</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            La app ya trabaja 100% offline guardando todo en el celular. Cuando conectemos Supabase, esta misma pantalla enviará la cola de registros pendientes a la nube, con usuarios, roles y archivos sin límite de tamaño.
          </p>
        </div>
      </div>
    </div>
  );
}
