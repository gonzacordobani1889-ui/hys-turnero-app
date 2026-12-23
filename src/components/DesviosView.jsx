// src/components/DesviosView.jsx
// Bandeja de desvíos generados por las inspecciones QR.
// Ciclo: abierto (asignado con fecha límite) -> mantenimiento registra solución
// -> HyS verifica y cierra (o rechaza y vuelve a abrir). Todo queda en la trazabilidad.

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Wrench,
  ShieldCheck,
  Clock,
  Camera,
  X,
  History,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import {
  getDesvios,
  getResumenDesvios,
  resolverDesvio,
  verificarCerrarDesvio,
  rechazarSolucion,
  crearDesvioManual
} from '../utils/storageEquipos';
import { getEventosPorRef } from '../utils/trazabilidad';
import { getPerfilProfesional } from '../utils/perfilProfesional';
import { comprimirImagen } from '../utils/imagenes';
import { exportarDesviosExcel, exportarDesviosPDF } from '../utils/exportarDatos';

const ESTADO_INFO = {
  abierto: { label: 'Abierto', badge: 'bg-amber-100 text-amber-800 border-amber-200', bar: 'bg-amber-500' },
  resuelto: { label: 'En verificación', badge: 'bg-blue-100 text-blue-800 border-blue-200', bar: 'bg-blue-500' },
  cerrado: { label: 'Cerrado', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', bar: 'bg-emerald-500' }
};

const RIESGO_BADGE = {
  Alto: 'bg-rose-100 text-rose-700',
  Medio: 'bg-amber-100 text-amber-800',
  Bajo: 'bg-slate-100 text-slate-600'
};

const ACCION_BADGE = {
  Creación: 'bg-emerald-100 text-emerald-800',
  Inspección: 'bg-indigo-100 text-indigo-800',
  Resolución: 'bg-blue-100 text-blue-800',
  Cierre: 'bg-emerald-100 text-emerald-800',
  Rechazo: 'bg-rose-100 text-rose-800',
  Modificación: 'bg-amber-100 text-amber-800',
  Eliminación: 'bg-slate-200 text-slate-700'
};

const formatearFecha = (iso) => {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
};

const diasRestantes = (fechaLimite) => {
  if (!fechaLimite) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const vence = new Date(`${fechaLimite}T00:00:00`);
  return Math.round((vence - hoy) / (1000 * 60 * 60 * 24));
};

const fechaLocalEnDias = (dias = 7) => {
  const hoy = new Date();
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const FILTROS = [
  { id: 'todos', label: 'Todos' },
  { id: 'abierto', label: 'Abiertos' },
  { id: 'resuelto', label: 'En verificación' },
  { id: 'cerrado', label: 'Cerrados' }
];

export default function DesviosView() {
  const [desvios, setDesvios] = useState(() => getDesvios());
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  const [modal, setModal] = useState(null); // { desvio, modo: 'resolver' | 'verificar' | 'historial' }
  const [solucionTexto, setSolucionTexto] = useState('');
  const [solucionFoto, setSolucionFoto] = useState(null);
  const [solucionQuien, setSolucionQuien] = useState('');
  const [verificacionNota, setVerificacionNota] = useState('');
  const [verificarQuien, setVerificarQuien] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [fotoAmpliada, setFotoAmpliada] = useState(null);

  // Reporte manual de desvío / observación (sin inspección QR)
  const [modalManual, setModalManual] = useState(false);
  const [manualTitulo, setManualTitulo] = useState('');
  const [manualDescripcion, setManualDescripcion] = useState('');
  const [manualUbicacion, setManualUbicacion] = useState('');
  const [manualRiesgo, setManualRiesgo] = useState('Medio');
  const [manualResponsable, setManualResponsable] = useState('');
  const [manualFechaLimite, setManualFechaLimite] = useState(() => fechaLocalEnDias(7));
  const [manualQuien, setManualQuien] = useState(() => getPerfilProfesional().nombre || '');
  const [manualFoto, setManualFoto] = useState(null);
  const [errorManual, setErrorManual] = useState('');

  const resumen = useMemo(() => getResumenDesvios(), [desvios]);

  const desviosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return desvios
      .filter((d) => (filtro === 'todos' ? true : d.estado === filtro))
      .filter((d) =>
        !q
          ? true
          : `${d.id} ${d.equipoNombre} ${d.equipoCodigo} ${d.itemTexto} ${d.observacion} ${d.responsable}`
              .toLowerCase()
              .includes(q)
      )
      .sort((a, b) => {
        const orden = { abierto: 0, resuelto: 1, cerrado: 2 };
        const porEstado = (orden[a.estado] ?? 9) - (orden[b.estado] ?? 9);
        if (porEstado !== 0) return porEstado;
        return String(a.fechaLimite || '9999').localeCompare(String(b.fechaLimite || '9999'));
      });
  }, [desvios, filtro, busqueda]);

  const abrirResolver = (desvio) => {
    setErrorMsg('');
    setSolucionTexto('');
    setSolucionFoto(null);
    setSolucionQuien(desvio.responsable || '');
    setModal({ desvio, modo: 'resolver' });
  };

  const abrirVerificar = (desvio) => {
    setErrorMsg('');
    setVerificacionNota('');
    setVerificarQuien(getPerfilProfesional().nombre || '');
    setModal({ desvio, modo: 'verificar' });
  };

  const abrirHistorial = (desvio) => {
    setErrorMsg('');
    setModal({ desvio, modo: 'historial' });
  };

  const cerrarModal = () => {
    setModal(null);
    setErrorMsg('');
  };

  const actualizarLista = (res) => {
    if (res.desvios) setDesvios(res.desvios);
    else setDesvios(getDesvios());
  };

  const handleFotoSolucion = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await comprimirImagen(file);
      if (dataUrl) setSolucionFoto(dataUrl);
    } catch {
      setErrorMsg('No se pudo procesar la foto de la solución.');
    }
  };

  const guardarSolucion = () => {
    if (!modal?.desvio) return;
    setProcesando(true);
    const res = resolverDesvio(modal.desvio.id, {
      solucion: solucionTexto,
      foto: solucionFoto,
      quien: solucionQuien
    });
    setProcesando(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'No se pudo guardar la solución.');
      return;
    }
    actualizarLista(res);
    cerrarModal();
  };

  const cerrarDesvio = () => {
    if (!modal?.desvio) return;
    setProcesando(true);
    const res = verificarCerrarDesvio(modal.desvio.id, { nota: verificacionNota, quien: verificarQuien });
    setProcesando(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'No se pudo cerrar el desvío.');
      return;
    }
    actualizarLista(res);
    cerrarModal();
  };

  const rechazar = () => {
    if (!modal?.desvio) return;
    if (!verificacionNota.trim()) {
      setErrorMsg('Para rechazar la solución indicá el motivo en la nota de verificación.');
      return;
    }
    setProcesando(true);
    const res = rechazarSolucion(modal.desvio.id, { motivo: verificacionNota, quien: verificarQuien });
    setProcesando(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'No se pudo rechazar la solución.');
      return;
    }
    actualizarLista(res);
    cerrarModal();
  };

  const abrirManual = () => {
    setErrorManual('');
    setManualTitulo('');
    setManualDescripcion('');
    setManualUbicacion('');
    setManualRiesgo('Medio');
    setManualResponsable('');
    setManualFechaLimite(fechaLocalEnDias(7));
    setManualQuien(getPerfilProfesional().nombre || '');
    setManualFoto(null);
    setModalManual(true);
  };

  const cerrarManual = () => {
    setModalManual(false);
    setErrorManual('');
  };

  const handleFotoManual = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await comprimirImagen(file);
      if (dataUrl) setManualFoto(dataUrl);
    } catch {
      setErrorManual('No se pudo procesar la foto.');
    }
  };

  const guardarManual = () => {
    setProcesando(true);
    const res = crearDesvioManual({
      titulo: manualTitulo,
      descripcion: manualDescripcion,
      ubicacion: manualUbicacion,
      riesgo: manualRiesgo,
      responsable: manualResponsable,
      fechaLimite: manualFechaLimite,
      foto: manualFoto,
      quien: manualQuien
    });
    setProcesando(false);
    if (!res.ok) {
      setErrorManual(res.error || 'No se pudo crear el desvío.');
      return;
    }
    actualizarLista(res);
    cerrarManual();
    setFiltro('todos');
  };

  const eventosModal = modal?.desvio ? getEventosPorRef(modal.desvio.id) : [];
  const desvioModal = modal?.desvio;

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-xs">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-700">
              Inspecciones · Acciones correctivas
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">Desvíos</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              El desvío nace en la inspección con responsable y fecha límite; mantenimiento registra la solución y
              HyS verifica y cierra. Todo queda trazado. También podés reportar una observación manual.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={abrirManual}
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            <span>Reportar desvío</span>
          </button>
          <button
            onClick={() => exportarDesviosExcel(desviosFiltrados)}
            className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
            title="Exportar los desvíos filtrados a Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => exportarDesviosPDF(desviosFiltrados)}
            className="flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
            title="Exportar los desvíos filtrados a PDF"
          >
            <FileText className="w-4 h-4 text-rose-700" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Abiertos', val: resumen.abiertos, cls: 'text-amber-700', sub: `${resumen.altoRiesgo} de riesgo alto` },
          { label: 'En verificación', val: resumen.enVerificacion, cls: 'text-blue-700', sub: 'solución cargada' },
          { label: 'Cerrados', val: resumen.cerrados, cls: 'text-emerald-700', sub: 'verificados por HyS' },
          { label: 'Vencidos', val: resumen.vencidos, cls: resumen.vencidos > 0 ? 'text-rose-700' : 'text-slate-700', sub: 'fuera de plazo' }
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className={`text-3xl font-black ${k.cls}`}>{k.val}</div>
            <div className="text-[11px] font-black uppercase tracking-wide text-slate-600 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-400">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Filtros + búsqueda */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTROS.map((f) => {
          const activo = filtro === f.id;
          const cant =
            f.id === 'todos'
              ? desvios.length
              : desvios.filter((d) => d.estado === f.id).length;
          return (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                activo
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.label} ({cant})
            </button>
          );
        })}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por código, equipo, ítem, responsable…"
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Listado */}
      {desviosFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h3 className="text-base font-black text-slate-900">
            {desvios.length === 0 ? 'No hay desvíos registrados' : 'No hay desvíos con ese filtro'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {desvios.length === 0
              ? 'Cuando en una inspección de equipo marques un ítem como "No conforme", el desvío aparece acá automáticamente.'
              : 'Probá con otro filtro o limpiá la búsqueda.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {desviosFiltrados.map((d) => {
            const info = ESTADO_INFO[d.estado] || ESTADO_INFO.abierto;
            const dias = diasRestantes(d.fechaLimite);
            const vencido = d.estado !== 'cerrado' && dias !== null && dias < 0;
            return (
              <div key={d.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex">
                <div className={`w-1.5 shrink-0 ${info.bar}`} />
                <div className="flex-1 p-4 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-black text-[11px] bg-slate-900 text-white px-2 py-0.5 rounded-md">
                          {d.id}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${info.badge}`}>
                          {info.label}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${RIESGO_BADGE[d.riesgo] || RIESGO_BADGE.Medio}`}>
                          Riesgo {d.riesgo || 'Medio'}
                        </span>
                      </div>
                      <div className="text-xs font-black text-slate-900 mt-1.5">
                        {d.equipoNombre}
                        {d.equipoCodigo && d.equipoCodigo !== '—' ? (
                          <span className="font-mono text-[10px] text-slate-500"> ({d.equipoCodigo})</span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-700"> · {d.inspeccionId ? 'Inspección' : 'Reporte manual'}</span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-700 mt-0.5">{d.itemTexto}</div>
                      {d.observacion && <div className="text-[11px] text-slate-600 mt-1 leading-relaxed">{d.observacion}</div>}
                    </div>
                    {d.foto && (
                      <button
                        onClick={() => setFotoAmpliada(d.foto)}
                        className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shrink-0 cursor-pointer hover:border-blue-400 transition"
                        title="Ver foto del hallazgo"
                      >
                        <img src={d.foto} alt={`Evidencia ${d.id}`} className="w-full h-full object-cover" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                    <span>
                      Responsable: <strong>{d.responsable || 'Sin asignar'}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Límite: <strong>{formatearFecha(d.fechaLimite)}</strong>
                      {d.estado !== 'cerrado' && dias !== null && (
                        <span className={vencido ? 'text-rose-600 font-bold' : dias <= 3 ? 'text-amber-700 font-bold' : 'text-slate-500'}>
                          {vencido
                            ? `(venció hace ${Math.abs(dias)} d)`
                            : dias === 0
                              ? '(vence hoy)'
                              : `(en ${dias} d)`}
                        </span>
                      )}
                    </span>
                    <span>
                      Creado por <strong>{d.creadoPor || 'Inspección'}</strong>
                    </span>
                  </div>

                  {d.solucion && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[11px] space-y-1.5">
                      <div className="font-black text-blue-800 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5" /> Solución registrada
                      </div>
                      <div className="text-slate-700 leading-relaxed">{d.solucion.texto}</div>
                      <div className="text-slate-500">
                        {d.solucion.quien} · {d.solucion.fecha}
                      </div>
                      {d.solucion.foto && (
                        <button
                          onClick={() => setFotoAmpliada(d.solucion.foto)}
                          className="w-20 h-20 rounded-lg overflow-hidden border border-blue-200 cursor-pointer block"
                          title="Ver foto de la solución"
                        >
                          <img src={d.solucion.foto} alt="Evidencia de solución" className="w-full h-full object-cover" />
                        </button>
                      )}
                    </div>
                  )}

                  {d.estado === 'cerrado' && d.verificacion && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-[11px]">
                      <div className="font-black text-emerald-800 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verificación y cierre de HyS
                      </div>
                      <div className="text-slate-700 leading-relaxed mt-1">
                        {d.verificacion.nota || 'Verificado conforme. Desvío cerrado.'}
                      </div>
                      <div className="text-slate-500 mt-1">
                        {d.verificacion.quien} · {d.verificacion.fecha}
                      </div>
                    </div>
                  )}

                  {d.estado === 'abierto' && d.verificacion?.resultado === 'rechazado' && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-[11px] text-rose-800">
                      <strong>Solución rechazada:</strong> {d.verificacion.nota} · {d.verificacion.quien} ({d.verificacion.fecha})
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {d.estado === 'abierto' && (
                      <button
                        onClick={() => abrirResolver(d)}
                        className="flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Registrar solución</span>
                      </button>
                    )}
                    {d.estado === 'resuelto' && (
                      <button
                        onClick={() => abrirVerificar(d)}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Verificar y cerrar</span>
                      </button>
                    )}
                    <button
                      onClick={() => abrirHistorial(d)}
                      className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                    >
                      <History className="w-4 h-4" />
                      <span>Historial</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de gestión / historial */}
      {modal && desvioModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 bg-amber-500 rounded-xl shrink-0">
                  {modal.modo === 'resolver' ? (
                    <Wrench className="w-5 h-5" />
                  ) : modal.modo === 'verificar' ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <History className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-sm uppercase tracking-wide truncate">
                    {modal.modo === 'resolver'
                      ? 'Registrar solución (Mantenimiento)'
                      : modal.modo === 'verificar'
                        ? 'Verificar y cerrar (HyS)'
                        : 'Historial del desvío'}
                  </h3>
                  <p className="text-[11px] text-slate-300 truncate">
                    {desvioModal.id} · {desvioModal.equipoNombre} ({desvioModal.equipoCodigo})
                  </p>
                </div>
              </div>
              <button onClick={cerrarModal} className="p-1.5 text-slate-300 hover:text-white cursor-pointer shrink-0" aria-label="Cerrar">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              {errorMsg && (
                <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Resumen */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${ESTADO_INFO[desvioModal.estado]?.badge}`}>
                    {ESTADO_INFO[desvioModal.estado]?.label}
                  </span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${RIESGO_BADGE[desvioModal.riesgo] || RIESGO_BADGE.Medio}`}>
                    Riesgo {desvioModal.riesgo || 'Medio'}
                  </span>
                </div>
                <div className="font-black text-slate-900">{desvioModal.itemTexto}</div>
                <div className="text-slate-600">{desvioModal.observacion}</div>
                <div className="text-[11px] text-slate-500">
                  Responsable: <strong>{desvioModal.responsable}</strong> · Límite:{' '}
                  <strong>{formatearFecha(desvioModal.fechaLimite)}</strong> · Creado por {desvioModal.creadoPor}
                </div>
                {desvioModal.foto && (
                  <button onClick={() => setFotoAmpliada(desvioModal.foto)} className="mt-1 cursor-pointer" title="Ampliar foto">
                    <img src={desvioModal.foto} alt={`Evidencia ${desvioModal.id}`} className="w-36 h-36 object-cover rounded-xl border border-slate-300" />
                  </button>
                )}
              </div>

              {/* Solución ya cargada (para verificación / historial) */}
              {(modal.modo !== 'resolver') && desvioModal.solucion && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs space-y-1.5">
                  <div className="font-black text-blue-800 uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" /> Solución de mantenimiento
                  </div>
                  <div className="text-slate-700 leading-relaxed">{desvioModal.solucion.texto}</div>
                  <div className="text-[11px] text-slate-500">
                    {desvioModal.solucion.quien} · {desvioModal.solucion.fecha}
                  </div>
                  {desvioModal.solucion.foto && (
                    <button onClick={() => setFotoAmpliada(desvioModal.solucion.foto)} className="cursor-pointer" title="Ampliar foto">
                      <img src={desvioModal.solucion.foto} alt="Evidencia de solución" className="w-36 h-36 object-cover rounded-xl border border-blue-200" />
                    </button>
                  )}
                </div>
              )}

              {/* Formulario resolver */}
              {modal.modo === 'resolver' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Solución aplicada *</label>
                    <textarea
                      rows={3}
                      value={solucionTexto}
                      onChange={(e) => {
                        setSolucionTexto(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Ej: Se recargó el matafuego y se repuso el precinto; se verificó presión en zona verde."
                      className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Quién resuelve (Mantenimiento) *</label>
                    <input
                      type="text"
                      value={solucionQuien}
                      onChange={(e) => {
                        setSolucionQuien(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Nombre y apellido / empresa"
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-[11px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl px-3 py-2 cursor-pointer transition">
                      <Camera className="w-4 h-4 text-slate-600" />
                      <span>{solucionFoto ? 'Cambiar foto de solución' : 'Adjuntar foto de solución (opcional)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        aria-label="Foto de la solución"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          handleFotoSolucion(f);
                        }}
                      />
                    </label>
                    {solucionFoto && (
                      <div className="flex items-center gap-2">
                        <img src={solucionFoto} alt="Foto de solución" className="w-16 h-16 object-cover rounded-lg border border-slate-300" />
                        <button
                          type="button"
                          onClick={() => setSolucionFoto(null)}
                          className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button onClick={cerrarModal} className="px-4 py-2.5 text-xs font-bold text-slate-600 cursor-pointer">
                      Cancelar
                    </button>
                    <button
                      onClick={guardarSolucion}
                      disabled={procesando}
                      className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white text-xs font-black rounded-xl cursor-pointer transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Guardar solución</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Formulario verificar */}
              {modal.modo === 'verificar' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nota de verificación (para rechazar es obligatoria)
                    </label>
                    <textarea
                      rows={2}
                      value={verificacionNota}
                      onChange={(e) => {
                        setVerificacionNota(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Ej: Verificado en sitio, presión correcta y precinto nuevo. / Motivo de rechazo: la foto no muestra la recarga."
                      className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Quién verifica (HyS) *</label>
                    <input
                      type="text"
                      value={verificarQuien}
                      onChange={(e) => {
                        setVerificarQuien(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Nombre y apellido"
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 pt-1">
                    <button onClick={cerrarModal} className="px-4 py-2.5 text-xs font-bold text-slate-600 cursor-pointer">
                      Cancelar
                    </button>
                    <button
                      onClick={rechazar}
                      disabled={procesando}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-xs font-black rounded-xl cursor-pointer transition"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Rechazar y reabrir</span>
                    </button>
                    <button
                      onClick={cerrarDesvio}
                      disabled={procesando}
                      className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-xs font-black rounded-xl cursor-pointer transition"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verificar y cerrar</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Historial */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wide text-slate-500 mb-2">
                  <History className="w-4 h-4" />
                  Historial: quién hizo qué y cuándo
                </div>
                {eventosModal.length === 0 ? (
                  <p className="text-xs text-slate-500">Sin eventos registrados para este desvío.</p>
                ) : (
                  <ol className="space-y-2.5">
                    {eventosModal.map((ev) => (
                      <li key={ev.id} className="flex items-start gap-2.5 text-xs">
                        <span className="mt-1 w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${ACCION_BADGE[ev.accion] || 'bg-slate-100 text-slate-700'}`}>
                              {ev.accion}
                            </span>
                            <span className="text-[11px] text-slate-500">{ev.fecha}</span>
                          </div>
                          <div className="text-slate-800 font-semibold mt-0.5">{ev.detalle}</div>
                          <div className="text-[11px] text-slate-500">
                            {ev.quien} · {ev.origen || 'Web'}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Reportar desvío / observación manual */}
      {modalManual && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500 rounded-xl">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-wide">Reportar desvío / observación</h3>
                  <p className="text-[11px] text-slate-300">Acto o condición insegura detectada en recorrida</p>
                </div>
              </div>
              <button onClick={cerrarManual} className="p-1.5 text-slate-300 hover:text-white cursor-pointer" aria-label="Cerrar reporte manual">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 overflow-y-auto">
              {errorManual && (
                <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold">
                  {errorManual}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Título del hallazgo *</label>
                <input
                  type="text"
                  value={manualTitulo}
                  onChange={(e) => {
                    setManualTitulo(e.target.value);
                    setErrorManual('');
                  }}
                  placeholder="Ej: Escalera sin baranda en sector de carga"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ubicación / sector / equipo</label>
                  <input
                    type="text"
                    value={manualUbicacion}
                    onChange={(e) => setManualUbicacion(e.target.value)}
                    placeholder="Ej: Planta Norte · Sector Carga"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Riesgo</label>
                  <select
                    value={manualRiesgo}
                    onChange={(e) => setManualRiesgo(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm bg-white focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  >
                    {['Alto', 'Medio', 'Bajo'].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Descripción de la observación *</label>
                <textarea
                  rows={3}
                  value={manualDescripcion}
                  onChange={(e) => {
                    setManualDescripcion(e.target.value);
                    setErrorManual('');
                  }}
                  placeholder="Qué se observó, por qué es un riesgo y qué acción se requiere…"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Responsable asignado *</label>
                  <input
                    type="text"
                    value={manualResponsable}
                    onChange={(e) => {
                      setManualResponsable(e.target.value);
                      setErrorManual('');
                    }}
                    placeholder="Quién debe resolverlo"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fecha límite *</label>
                  <input
                    type="date"
                    value={manualFechaLimite}
                    onChange={(e) => setManualFechaLimite(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quién reporta</label>
                <input
                  type="text"
                  value={manualQuien}
                  onChange={(e) => setManualQuien(e.target.value)}
                  placeholder="Nombre y apellido"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-[11px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl px-3 py-2 cursor-pointer transition">
                  <Camera className="w-4 h-4 text-slate-600" />
                  <span>{manualFoto ? 'Cambiar foto' : 'Adjuntar foto (opcional)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    aria-label="Foto del reporte manual"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      handleFotoManual(f);
                    }}
                  />
                </label>
                {manualFoto && (
                  <div className="flex items-center gap-2">
                    <img src={manualFoto} alt="Evidencia del reporte" className="w-16 h-16 object-cover rounded-lg border border-slate-300" />
                    <button
                      type="button"
                      onClick={() => setManualFoto(null)}
                      className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-500">
                El desvío entra a la bandeja como <strong>Abierto</strong>, asignado al responsable con la fecha límite
                indicada. Sigue el mismo ciclo de solución y verificación que los desvíos de inspección.
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button onClick={cerrarManual} className="px-4 py-2.5 text-xs font-bold text-slate-600 cursor-pointer">
                  Cancelar
                </button>
                <button
                  onClick={guardarManual}
                  disabled={procesando}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-400 text-white text-xs font-black rounded-xl cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear desvío</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Foto ampliada */}
      {fotoAmpliada && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setFotoAmpliada(null)}
          role="dialog"
          aria-label="Foto ampliada"
        >
          <img src={fotoAmpliada} alt="Evidencia ampliada" className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl" />
          <button className="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 cursor-pointer" aria-label="Cerrar foto">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
