// src/components/EquiposView.jsx
// Inventario de equipos con etiqueta QR + punto de entrada a la inspección en campo.
// Escanear el QR de un equipo abre directamente su checklist (también desde link ?equipo=CODIGO).

import React, { useEffect, useMemo, useState } from 'react';
import {
  QrCode,
  ScanLine,
  Plus,
  Pencil,
  Trash2,
  Search,
  ClipboardCheck,
  AlertTriangle,
  X,
  ShieldCheck,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import InspeccionEquipoForm from './InspeccionEquipoForm';
import QrScannerModal from './QrScannerModal';
import QrLabelModal from './QrLabelModal';
import { TIPOS_EQUIPO, nombreTipoEquipo } from '../data/equipos';
import {
  getEquipos,
  getInspecciones,
  getDesvios,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo,
  generarCodigoEquipo,
  buscarEquipoPorCodigo
} from '../utils/storageEquipos';
import { extraerCodigoEquipo } from '../utils/qrEquipos';
import { generarInformeInspeccionPDF } from '../utils/generateInspeccionPdf';
import {
  exportarEquiposExcel,
  exportarInspeccionesExcel,
  exportarInventarioEquiposPDF
} from '../utils/exportarDatos';

const ESTADO_DESVIO_BADGE = {
  abierto: 'bg-amber-100 text-amber-800',
  resuelto: 'bg-blue-100 text-blue-800',
  cerrado: 'bg-emerald-100 text-emerald-800'
};
const ESTADO_DESVIO_LABEL = { abierto: 'Abierto', resuelto: 'En verificación', cerrado: 'Cerrado' };

const formatearFecha = (iso) => {
  if (!iso) return '—';
  const [a, m, d] = String(iso).split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
};

const formVacio = (codigo = '') => ({
  nombre: '',
  tipo: 'matafuego',
  ubicacion: '',
  obra: '',
  responsable: '',
  codigo
});

export default function EquiposView({ initialCodigo = null, onConsumirCodigoInicial, onIrDesvios }) {
  const [vista, setVista] = useState('equipos'); // 'equipos' | 'inspecciones'
  const [equipos, setEquipos] = useState(() => getEquipos());
  const [inspecciones, setInspecciones] = useState(() => getInspecciones());
  const [desvios, setDesvios] = useState(() => getDesvios());
  const [equipoInspeccion, setEquipoInspeccion] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [scannerAbierto, setScannerAbierto] = useState(false);
  const [qrEquipo, setQrEquipo] = useState(null);

  const [modalEquipo, setModalEquipo] = useState(false);
  const [equipoEditando, setEquipoEditando] = useState(null);
  const [formEquipo, setFormEquipo] = useState(formVacio());
  const [errorForm, setErrorForm] = useState('');

  const [avisoCodigo, setAvisoCodigo] = useState('');
  const [codigoNoRegistrado, setCodigoNoRegistrado] = useState('');

  const recargar = () => {
    setEquipos(getEquipos());
    setInspecciones(getInspecciones());
    setDesvios(getDesvios());
  };

  const abrirPorCodigo = (codigoCrudo) => {
    const codigo = extraerCodigoEquipo(codigoCrudo);
    const encontrado = buscarEquipoPorCodigo(codigo);
    if (encontrado) {
      setAvisoCodigo('');
      setCodigoNoRegistrado('');
      setVista('equipos');
      setEquipoInspeccion(encontrado);
    } else {
      setVista('equipos');
      setCodigoNoRegistrado(codigo);
      setAvisoCodigo(`No hay ningún equipo registrado con el código ${codigo}.`);
    }
  };

  useEffect(() => {
    if (!initialCodigo) return;
    abrirPorCodigo(initialCodigo);
    if (onConsumirCodigoInicial) onConsumirCodigoInicial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCodigo]);

  const ultimaInspeccion = useMemo(() => {
    const mapa = {};
    inspecciones.forEach((i) => {
      if (!mapa[i.equipoId]) mapa[i.equipoId] = i;
    });
    return mapa;
  }, [inspecciones]);

  const equiposFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return equipos;
    return equipos.filter((e) =>
      `${e.codigo} ${e.nombre} ${e.ubicacion} ${e.obra} ${e.responsable} ${nombreTipoEquipo(e.tipo)}`
        .toLowerCase()
        .includes(q)
    );
  }, [equipos, busqueda]);

  const abrirNuevoEquipo = (codigoInicial = '') => {
    setEquipoEditando(null);
    setErrorForm('');
    setFormEquipo(formVacio(codigoInicial || generarCodigoEquipo()));
    setModalEquipo(true);
  };

  const abrirEditarEquipo = (equipo) => {
    setEquipoEditando(equipo.id);
    setErrorForm('');
    setFormEquipo({
      nombre: equipo.nombre,
      tipo: equipo.tipo,
      ubicacion: equipo.ubicacion || '',
      obra: equipo.obra || '',
      responsable: equipo.responsable || '',
      codigo: equipo.codigo
    });
    setModalEquipo(true);
  };

  const cerrarModalEquipo = () => {
    setModalEquipo(false);
    setEquipoEditando(null);
    setErrorForm('');
  };

  const guardarEquipo = () => {
    if (equipoEditando) {
      const res = actualizarEquipo(equipoEditando, formEquipo);
      if (!res.ok) {
        setErrorForm(res.error || 'No se pudo guardar.');
        return;
      }
      setEquipos(res.equipos);
      cerrarModalEquipo();
      return;
    }
    const res = crearEquipo(formEquipo);
    if (!res.ok) {
      setErrorForm(res.error || 'No se pudo guardar.');
      return;
    }
    setEquipos(res.equipos);
    cerrarModalEquipo();
    setAvisoCodigo('');
    setCodigoNoRegistrado('');
  };

  const borrarEquipo = (equipo) => {
    if (
      !window.confirm(
        `¿Eliminar el equipo "${equipo.nombre}" (${equipo.codigo})? Las inspecciones y desvíos ya registrados se conservan.`
      )
    )
      return;
    const res = eliminarEquipo(equipo.id);
    if (res.ok) {
      setEquipos(res.equipos);
      setInspecciones(getInspecciones());
    }
  };

  const inspeccionesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return inspecciones;
    return inspecciones.filter((i) =>
      `${i.id} ${i.equipoNombre} ${i.equipoCodigo} ${i.inspector} ${i.resultado} ${i.observaciones || ''} ${(i.desviosIds || []).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [inspecciones, busqueda]);

  const descargarPdfInspeccion = (inspeccion) => {
    try {
      const desviosInsp = (inspeccion.desviosIds || [])
        .map((id) => desvios.find((d) => d.id === id))
        .filter(Boolean);
      generarInformeInspeccionPDF({ inspeccion, desvios: desviosInsp });
    } catch (err) {
      console.error('Error al generar informe de inspección:', err);
      window.alert('No se pudo generar el PDF de la inspección.');
    }
  };

  const iniciarInspeccion = (equipo) => {
    setEquipoInspeccion(equipo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (equipoInspeccion) {
    return (
      <InspeccionEquipoForm
        key={equipoInspeccion.id}
        equipo={equipoInspeccion}
        onBack={() => {
          setEquipoInspeccion(null);
          recargar();
        }}
        onIrDesvios={onIrDesvios}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-xs">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-blue-600">
              Activos · Inspección en campo
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">Equipos e Inspecciones</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Escaneá el QR del equipo, completá el checklist y firmá en el lugar: los desvíos se generan solos.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setScannerAbierto(true)}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            <ScanLine className="w-4 h-4" />
            <span>Escanear QR</span>
          </button>
          <button
            onClick={() => abrirNuevoEquipo()}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo equipo</span>
          </button>
        </div>
      </div>

      {/* Pestañas Equipos / Inspecciones + exportaciones */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
          <button
            onClick={() => {
              setVista('equipos');
              setBusqueda('');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${
              vista === 'equipos' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Equipos ({equipos.length})
          </button>
          <button
            onClick={() => {
              setVista('inspecciones');
              setBusqueda('');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black cursor-pointer transition ${
              vista === 'inspecciones' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Inspecciones ({inspecciones.length})
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {vista === 'equipos' ? (
            <>
              <button
                onClick={() => exportarEquiposExcel({ equipos, inspecciones, desvios })}
                className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                title="Exportar equipos, inspecciones y desvíos a Excel"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                <span>Excel</span>
              </button>
              <button
                onClick={() => exportarInventarioEquiposPDF({ equipos, inspecciones })}
                className="flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
                title="Exportar el inventario de equipos a PDF"
              >
                <FileText className="w-4 h-4 text-rose-700" />
                <span>PDF inventario</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => exportarInspeccionesExcel(inspeccionesFiltradas)}
              className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
              title="Exportar las inspecciones a Excel"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Excel inspecciones</span>
            </button>
          )}
        </div>
      </div>

      {/* Aviso de código no registrado */}
      {avisoCodigo && (
        <div className="bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-black">{avisoCodigo}</div>
              <div className="text-[11px] text-amber-800 mt-0.5">
                Si es un equipo nuevo, registralo con ese mismo código para que la etiqueta quede vinculada.
              </div>
            </div>
          </div>
          <button
            onClick={() => abrirNuevoEquipo(codigoNoRegistrado)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-black px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            Registrar equipo {codigoNoRegistrado}
          </button>
        </div>
      )}

      {/* Cómo funciona */}
      {vista === 'equipos' && (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 md:p-5">
        <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-slate-500 mb-3">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          Cómo funciona
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[11px]">
          {[
            ['1', 'Escaneá el QR', 'El QR de la etiqueta abre el checklist del equipo.'],
            ['2', 'Completá ítem por ítem', 'Conforme / No conforme / N/A en el lugar.'],
            ['3', 'Hallazgo con evidencia', 'Foto, observación, responsable y fecha límite.'],
            ['4', 'Firmá y se genera el desvío', 'Mantenimiento lo resuelve y HyS lo verifica y cierra.']
          ].map(([n, titulo, texto]) => (
            <div key={n} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex gap-2.5">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                {n}
              </span>
              <div>
                <div className="font-black text-slate-800">{titulo}</div>
                <div className="text-slate-500 leading-snug mt-0.5">{texto}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {/* Buscador */}
      {((vista === 'equipos' && equipos.length > 0) || (vista === 'inspecciones' && inspecciones.length > 0)) && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder={
              vista === 'equipos'
                ? 'Buscar por código, nombre, ubicación, obra o responsable…'
                : 'Buscar inspección por ID, equipo, inspector, resultado o desvío…'
            }
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      )}

      {/* Listado: equipos */}
      {vista === 'equipos' ? (
        equipos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
            <QrCode className="w-7 h-7" />
          </div>
          <h3 className="text-base font-black text-slate-900">Todavía no hay equipos registrados</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Cargá un equipo (matafuego, tablero, autoelevador, amoladora, eslinga, andamio…) y generá su etiqueta QR
            para inspeccionarlo desde el celular en la recorrida.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              onClick={() => setScannerAbierto(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <ScanLine className="w-4 h-4" /> Escanear QR
            </button>
            <button
              onClick={() => abrirNuevoEquipo()}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nuevo equipo
            </button>
          </div>
        </div>
      ) : equiposFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No hay equipos que coincidan con la búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {equiposFiltrados.map((e) => {
            const ultima = ultimaInspeccion[e.id];
            const cant = inspecciones.filter((i) => i.equipoId === e.id).length;
            return (
              <div key={e.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col gap-3 hover:border-blue-300 transition">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-black text-[11px] bg-slate-900 text-white px-2 py-0.5 rounded-md">
                        {e.codigo}
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wide text-blue-700">
                        {nombreTipoEquipo(e.tipo)}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-slate-900 mt-1.5 leading-snug">{e.nombre}</h3>
                    <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                      {e.ubicacion || 'Sin ubicación'}
                      {e.obra ? ` · ${e.obra}` : ''}
                      {e.responsable ? ` · Resp.: ${e.responsable}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      onClick={() => setQrEquipo(e)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer transition"
                      title="Etiqueta QR imprimible"
                      aria-label={`Etiqueta QR de ${e.codigo}`}
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => abrirEditarEquipo(e)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer transition"
                      title="Editar equipo"
                      aria-label={`Editar ${e.codigo}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => borrarEquipo(e)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition"
                      title="Eliminar equipo"
                      aria-label={`Eliminar ${e.codigo}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                  {ultima ? (
                    <>
                      Última inspección: <strong>{ultima.fecha}</strong> {ultima.hora} ·{' '}
                      <span className={ultima.resultado === 'CONFORME' ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                        {ultima.resultado}
                      </span>{' '}
                      · {cant} en total
                    </>
                  ) : (
                    <>Sin inspecciones registradas · checklist de {nombreTipoEquipo(e.tipo)}</>
                  )}
                </div>

                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => iniciarInspeccion(e)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-black px-3 py-2.5 rounded-xl cursor-pointer transition"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Inspeccionar</span>
                  </button>
                  <button
                    onClick={() => setQrEquipo(e)}
                    className="flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold px-3 py-2.5 rounded-xl cursor-pointer transition"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Etiqueta QR</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )
      ) : (
        <div className="space-y-3">
          {inspeccionesFiltradas.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                <ClipboardCheck className="w-7 h-7" />
              </div>
              <h3 className="text-base font-black text-slate-900">
                {inspecciones.length === 0
                  ? 'Todavía no hay inspecciones registradas'
                  : 'No hay inspecciones con esa búsqueda'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {inspecciones.length === 0
                  ? 'Escaneá el QR de un equipo o tocá "Inspeccionar" para completar su checklist; acá queda el historial con su informe PDF.'
                  : 'Probá con otro código, equipo o inspector.'}
              </p>
            </div>
          ) : (
            inspeccionesFiltradas.map((insp) => {
              const noConformes = (insp.items || []).filter((i) => i.estado === 'NO CONFORME');
              const desviosInsp = (insp.desviosIds || [])
                .map((id) => desvios.find((d) => d.id === id))
                .filter(Boolean);
              return (
                <div key={insp.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-black text-[11px] bg-slate-900 text-white px-2 py-0.5 rounded-md">
                          {insp.id}
                        </span>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                            insp.resultado === 'CONFORME'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {insp.resultado}
                        </span>
                      </div>
                      <div className="text-sm font-black text-slate-900 mt-1.5">
                        {insp.equipoNombre}{' '}
                        <span className="font-mono text-[10px] text-slate-500">({insp.equipoCodigo})</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {insp.fecha} {insp.hora} · Inspector: <strong>{insp.inspector}</strong> ·{' '}
                        {(insp.items || []).length} ítems · {noConformes.length} no conforme
                        {noConformes.length === 1 ? '' : 's'}
                      </div>
                    </div>
                    <button
                      onClick={() => descargarPdfInspeccion(insp)}
                      className="flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-slate-300 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer transition shrink-0"
                      title="Descargar informe PDF de la inspección"
                    >
                      <FileText className="w-4 h-4 text-rose-700" />
                      <span>Informe PDF</span>
                    </button>
                  </div>

                  {desviosInsp.length > 0 && (
                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wide text-amber-800">
                        Desvíos generados ({desviosInsp.length})
                      </div>
                      {desviosInsp.map((d) => (
                        <div key={d.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                          <span className="font-mono font-black text-amber-800">{d.id}</span>
                          <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${ESTADO_DESVIO_BADGE[d.estado] || ''}`}>
                            {ESTADO_DESVIO_LABEL[d.estado] || d.estado}
                          </span>
                          <span className="font-semibold text-slate-800">{d.itemTexto}</span>
                          <span className="text-slate-500">
                            Resp.: {d.responsable || '—'} · Límite: {formatearFecha(d.fechaLimite)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {insp.observaciones && (
                    <div className="text-[11px] text-slate-600">
                      <strong>Observaciones:</strong> {insp.observaciones}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal Nuevo / Editar equipo */}
      {modalEquipo && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between shrink-0">
              <h3 className="font-black text-sm uppercase tracking-wide">
                {equipoEditando ? 'Editar equipo' : 'Nuevo equipo'}
              </h3>
              <button onClick={cerrarModalEquipo} className="text-slate-300 hover:text-white cursor-pointer" aria-label="Cerrar">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 overflow-y-auto">
              {errorForm && (
                <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold">
                  {errorForm}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre del equipo *</label>
                <input
                  type="text"
                  value={formEquipo.nombre}
                  onChange={(e) => setFormEquipo((p) => ({ ...p, nombre: e.target.value }))}
                  placeholder="Ej: Matafuego ABC 10 kg — Sector Soldadura"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de equipo (define el checklist)</label>
                <select
                  value={formEquipo.tipo}
                  onChange={(e) => setFormEquipo((p) => ({ ...p, tipo: e.target.value }))}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {TIPOS_EQUIPO.map((t) => (
                    <option key={t.id} value={t.id}>{t.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Código (etiqueta QR)</label>
                  <input
                    type="text"
                    value={formEquipo.codigo}
                    onChange={(e) => setFormEquipo((p) => ({ ...p, codigo: e.target.value.toUpperCase() }))}
                    readOnly={Boolean(equipoEditando)}
                    placeholder="EQ-001"
                    className={`w-full border border-slate-300 rounded-xl p-2.5 text-sm font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                      equipoEditando ? 'bg-slate-100 text-slate-500' : ''
                    }`}
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    {equipoEditando
                      ? 'El código queda fijo para no invalidar la etiqueta impresa.'
                      : 'Se usa en el QR. Podés dejarlo o cambiarlo antes de imprimir la etiqueta.'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ubicación / sector</label>
                  <input
                    type="text"
                    value={formEquipo.ubicacion}
                    onChange={(e) => setFormEquipo((p) => ({ ...p, ubicacion: e.target.value }))}
                    placeholder="Ej: Planta Norte · Soldadura"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Obra / cliente</label>
                  <input
                    type="text"
                    value={formEquipo.obra}
                    onChange={(e) => setFormEquipo((p) => ({ ...p, obra: e.target.value }))}
                    placeholder="Opcional"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Responsable de mantenimiento</label>
                  <input
                    type="text"
                    value={formEquipo.responsable}
                    onChange={(e) => setFormEquipo((p) => ({ ...p, responsable: e.target.value }))}
                    placeholder="Se propone al asignar desvíos"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={cerrarModalEquipo} className="px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer">
                  Cancelar
                </button>
                <button
                  onClick={guardarEquipo}
                  disabled={!formEquipo.nombre.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl cursor-pointer"
                >
                  {equipoEditando ? 'Guardar cambios' : 'Crear equipo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {qrEquipo && <QrLabelModal equipo={qrEquipo} onClose={() => setQrEquipo(null)} />}
      {scannerAbierto && (
        <QrScannerModal
          onClose={() => setScannerAbierto(false)}
          onDetected={(texto) => {
            setScannerAbierto(false);
            abrirPorCodigo(texto);
          }}
        />
      )}
    </div>
  );
}
