// src/components/DashboardInicio.jsx
// Panel General (estilo Safety Panel) alimentado 100% con los datos reales en LocalStorage.

import React, { useMemo, useState } from 'react';
import {
  FolderOpen,
  GraduationCap,
  ShieldAlert,
  CalendarClock,
  ClipboardCheck,
  Users,
  HardHat,
  ArrowRight,
  AlertTriangle,
  QrCode
} from 'lucide-react';
import { getPerfilProfesional } from '../utils/perfilProfesional';
import { getHistorialPermisos } from '../utils/storage';
import { getDocumentos } from '../utils/storageModelos';
import {
  getLegajoState,
  calcularEstadoVigencia,
  obtenerProximosVencimientos
} from '../utils/storageLegajo';
import { getResumenDesvios } from '../utils/storageEquipos';

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Extrae mes (0-11) y año de las fechas que guarda la app: "dd/mm/aaaa" o "aaaa-mm-dd".
const parsearMesAnio = (fecha) => {
  const texto = String(fecha || '');
  const dmy = texto.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmy) return { mes: Number(dmy[2]) - 1, anio: Number(dmy[3]) };
  const iso = texto.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return { mes: Number(iso[2]) - 1, anio: Number(iso[1]) };
  return null;
};

export default function DashboardInicio({ onIrTab, onAbrirModelo, onAbrirPermiso }) {
  const [vistaGrafico, setVistaGrafico] = useState('capacitaciones');
  const perfil = useMemo(() => getPerfilProfesional(), []);
  const pts = useMemo(() => getHistorialPermisos(), []);
  const docs = useMemo(() => getDocumentos(), []);
  const legajo = useMemo(() => getLegajoState(), []);
  const proximos = useMemo(() => obtenerProximosVencimientos(6), []);
  const resumenDesvios = useMemo(() => getResumenDesvios(), []);

  const stats = useMemo(() => {
    const capacitaciones = docs.filter((d) => d.tipo === 'capacitacion').length;
    const visitas = docs.filter((d) => d.tipo === 'constancia-visita').length;
    const contratistas = docs.filter((d) => d.tipo === 'control-contratistas').length;
    const permisosDiarios = docs.filter((d) => d.tipo === 'permiso-trabajo').length;
    const atsApr = docs.filter((d) => d.tipo === 'ats' || d.tipo === 'apr').length;
    const checks = docs.filter((d) => d.tipo === 'check-herramientas').length;

    let porVencer = 0;
    let vencidos = 0;
    let faltantes = 0;
    let vigentes = 0;
    legajo.documentos.forEach((d) => {
      const est = calcularEstadoVigencia(d);
      if (est === 'por_vencer') porVencer += 1;
      else if (est === 'vencido') vencidos += 1;
      else if (est === 'faltante') faltantes += 1;
      else if (est === 'vigente') vigentes += 1;
    });

    const totalRegistros = pts.length + docs.length;
    return {
      totalRegistros,
      capacitaciones,
      visitas,
      contratistas,
      permisosDiarios,
      atsApr,
      checks,
      porVencer,
      vencidos,
      faltantes,
      vigentes,
      obrasCliente: legajo.obras.filter((o) => !o.esPersonal).length,
      legajoTecnico: legajo.obras.some((o) => o.esPersonal) ? 1 : 0
    };
  }, [pts, docs, legajo]);

  const barras = [
    { label: 'PTS', val: pts.length },
    { label: 'Permisos', val: stats.permisosDiarios },
    { label: 'Visitas', val: stats.visitas },
    { label: 'Contrat.', val: stats.contratistas },
    { label: 'Capacit.', val: stats.capacitaciones },
    { label: 'ATS/APR', val: stats.atsApr },
    { label: 'Check', val: stats.checks }
  ];
  const maxBarra = Math.max(1, ...barras.map((b) => b.val));

  // Serie de capacitaciones de los últimos 8 meses (incluye el mes en curso).
  const serieCapacitaciones = useMemo(() => {
    const hoy = new Date();
    const meses = [];
    for (let i = 7; i >= 0; i -= 1) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      meses.push({ clave: `${d.getFullYear()}-${d.getMonth()}`, label: MESES_CORTOS[d.getMonth()], val: 0 });
    }
    const indice = new Map(meses.map((m, i) => [m.clave, i]));
    docs
      .filter((d) => d.tipo === 'capacitacion')
      .forEach((d) => {
        const ref = parsearMesAnio(d.fecha || d.fechaCap);
        if (!ref) return;
        const clave = `${ref.anio}-${ref.mes}`;
        if (indice.has(clave)) meses[indice.get(clave)].val += 1;
      });
    return meses;
  }, [docs]);

  const enVistaCapacitaciones = vistaGrafico === 'capacitaciones';
  const seriesGrafico = enVistaCapacitaciones ? serieCapacitaciones : barras;
  const maxSerie = Math.max(1, ...seriesGrafico.map((b) => b.val));

  const colorPunto = (estado) => {
    if (estado === 'vencido') return 'bg-rose-500';
    if (estado === 'por_vencer') return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      {/* Saludo superior */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            Panel General · {stats.obrasCliente} obra{stats.obrasCliente === 1 ? '' : 's'} / cliente{stats.obrasCliente === 1 ? '' : 's'} activa{stats.obrasCliente === 1 ? '' : 's'}
            {stats.legajoTecnico ? ' · legajo técnico' : ''}
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900">
            Hola, {perfil.nombre || 'Felipe René'}
          </h2>
        </div>
        <button
          onClick={() => onIrTab('legajo')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-xs cursor-pointer transition"
        >
          <FolderOpen className="w-4 h-4" />
          <span>Ir a mi Legajo Digital</span>
        </button>
      </div>

      {/* 5 KPIs principales */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 md:gap-4">
        <button
          onClick={() => onIrTab('legajo')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs hover:border-blue-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <FolderOpen className="w-4 h-4 text-blue-600" />
            <span>Docs vigentes</span>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">{stats.vigentes}</div>
          <div className="text-[11px] font-bold text-slate-400 mt-1">
            {stats.faltantes} faltante{stats.faltantes === 1 ? '' : 's'} por cargar
          </div>
        </button>

        <button
          onClick={() => onIrTab('capacitaciones')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs hover:border-emerald-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Capacitaciones</span>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">{stats.capacitaciones}</div>
          <div className="text-[11px] font-bold text-emerald-700 mt-1">Ley 19.587 · Art. 10°</div>
        </button>

        <button
          onClick={() => onIrTab('desvios')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs hover:border-rose-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Desvíos abiertos</span>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">{resumenDesvios.abiertos}</div>
          <div className={`text-[11px] font-bold mt-1 ${resumenDesvios.altoRiesgo > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
            {resumenDesvios.altoRiesgo} de riesgo alto · {resumenDesvios.enVerificacion} en verificación
          </div>
        </button>

        <button
          onClick={() => onIrTab('planillas')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs hover:border-indigo-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <ShieldAlert className="w-4 h-4 text-indigo-600" />
            <span>Registros emitidos</span>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">{stats.totalRegistros}</div>
          <div className="text-[11px] font-bold text-slate-400 mt-1">
            {stats.visitas} visita{stats.visitas === 1 ? '' : 's'} · {stats.permisosDiarios} permiso{stats.permisosDiarios === 1 ? '' : 's'}
          </div>
        </button>

        <button
          onClick={() => onIrTab('legajo')}
          className="text-left bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-xs hover:border-amber-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <CalendarClock className="w-4 h-4 text-amber-600" />
            <span>Por vencer / Vencidos</span>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {stats.porVencer + stats.vencidos}
          </div>
          <div className={`text-[11px] font-bold mt-1 ${stats.vencidos > 0 ? 'text-rose-600' : 'text-amber-700'}`}>
            {stats.vencidos} vencido{stats.vencidos === 1 ? '' : 's'} · próx. 30 días
          </div>
        </button>
      </div>

      {/* Gráfico + Próximos vencimientos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Gráfico de barras */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                {enVistaCapacitaciones ? 'Capacitaciones realizadas' : 'Actividad registrada por tipo'}
              </h3>
              <p className="text-[11px] font-semibold text-slate-400">
                {enVistaCapacitaciones ? 'Últimos 8 meses · constancias emitidas' : 'En este dispositivo'}
              </p>
            </div>
            <div className="flex bg-slate-100 rounded-xl p-0.5" role="tablist" aria-label="Tipo de gráfico">
              <button
                type="button"
                onClick={() => setVistaGrafico('capacitaciones')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  enVistaCapacitaciones ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Capacitaciones
              </button>
              <button
                type="button"
                onClick={() => setVistaGrafico('tipos')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                  enVistaCapacitaciones ? 'text-slate-500 hover:text-slate-800' : 'bg-white text-slate-900 shadow-xs'
                }`}
              >
                Por tipo
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-end justify-between gap-2 min-h-[170px] pt-4 px-1">
            {seriesGrafico.map((b) => {
              const pct = b.val === 0 ? 6 : Math.max(14, Math.round((b.val / maxSerie) * 100));
              return (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-black text-slate-700">{b.val}</span>
                  <div className="w-full max-w-[44px] h-32 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        b.val > 0 ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-100'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 text-center">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Próximos vencimientos */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-slate-900">Próximos vencimientos</h3>
            <button
              onClick={() => onIrTab('legajo')}
              className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
            >
              Ver legajos
            </button>
          </div>
          {proximos.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-2">
              <AlertTriangle className="w-7 h-7 text-slate-300" />
              <p className="text-xs text-slate-500 max-w-xs">
                Cargá fechas de vencimiento en <strong>Legajo digital</strong> para activar alertas automáticas aquí.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {proximos.map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${colorPunto(item.estado)}`} />
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 truncate">{item.nombre}</div>
                      <div className="text-[10px] text-slate-400 truncate">{item.obraNombre}</div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-black shrink-0 ${
                      item.dias < 0 ? 'text-rose-600' : item.dias <= 30 ? 'text-amber-600' : 'text-emerald-700'
                    }`}
                  >
                    {item.dias < 0 ? `Venció ${Math.abs(item.dias)}d` : `${item.dias}d`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <button
          onClick={() => onIrTab('equipos')}
          className="text-left bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-2xl p-4 flex items-center gap-3 transition cursor-pointer group"
        >
          <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black text-slate-900">Equipos QR</div>
            <div className="text-[11px] text-slate-500 truncate">Escaneá y abrí el checklist</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition shrink-0" />
        </button>

        <button
          onClick={() => onAbrirModelo('constancia-visita')}
          className="text-left bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-2xl p-4 flex items-center gap-3 transition cursor-pointer group"
        >
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black text-slate-900">Constancia de Visita</div>
            <div className="text-[11px] text-slate-500 truncate">26 puntos · Felipe René</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition shrink-0" />
        </button>

        <button
          onClick={() => onAbrirModelo('control-contratistas')}
          className="text-left bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-400 rounded-2xl p-4 flex items-center gap-3 transition cursor-pointer group"
        >
          <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black text-slate-900">Control Contratistas</div>
            <div className="text-[11px] text-slate-500 truncate">Res. 35/98 · 51/97 · 61/23</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-700 transition shrink-0" />
        </button>

        <button
          onClick={() => onAbrirPermiso('altura')}
          className="text-left bg-white hover:bg-red-50 border border-slate-200 hover:border-red-300 rounded-2xl p-4 flex items-center gap-3 transition cursor-pointer group"
        >
          <div className="p-2.5 bg-red-100 text-red-700 rounded-xl shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black text-slate-900">Permiso en Altura</div>
            <div className="text-[11px] text-slate-500 truncate">Diario · Res. SRT 61/23</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-red-600 transition shrink-0" />
        </button>

        <button
          onClick={() => onIrTab('turnero')}
          className="text-left bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-2xl p-4 flex items-center gap-3 transition cursor-pointer group"
        >
          <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl shrink-0">
            <HardHat className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black text-slate-900">Turnero de Riesgos</div>
            <div className="text-[11px] text-slate-500 truncate">6 categorías y sub-tareas</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-700 transition shrink-0" />
        </button>
      </div>
    </div>
  );
}
