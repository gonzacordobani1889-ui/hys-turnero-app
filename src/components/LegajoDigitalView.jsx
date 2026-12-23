// src/components/LegajoDigitalView.jsx
// Módulo estrella: Legajo Digital (Obras/Clientes + Mi Legajo Técnico Felipe René)
// Incluye Gap Analysis (faltantes), control de vigencias con alertas, adjuntos (PDF/foto),
// registros emitidos vinculados y exportación a PDF oficial.

import React, { useState, useMemo, useEffect } from 'react';
import {
  FolderOpen,
  Plus,
  FileDown,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileWarning,
  Paperclip,
  Trash2,
  Pencil,
  X,
  Building2,
  UserCheck,
  Archive,
  Camera,
  FileSpreadsheet
} from 'lucide-react';
import {
  getLegajoState,
  crearObraConPlantilla,
  actualizarObra,
  eliminarObra,
  agregarDocumentoLegajo,
  actualizarDocumentoLegajo,
  eliminarDocumentoLegajo,
  calcularEstadoVigencia,
  calcularDiasRestantes,
  calcularResumenCumplimiento,
  MAX_ADJUNTO_BYTES
} from '../utils/storageLegajo';
import { RUBROS_LEGAJO } from '../data/legajoTemplates';
import { generarResumenLegajoPDF } from '../utils/generateLegajoPdf';
import { getDocumentos } from '../utils/storageModelos';
import { getHistorialPermisos } from '../utils/storage';
import { generarPermisoPDF } from '../utils/generatePdf';
import { exportarLegajoExcel } from '../utils/exportarDatos';

const BADGE_ESTADO = {
  vigente: { label: 'Vigente', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', bar: 'bg-emerald-500' },
  por_vencer: { label: 'Por vencer', cls: 'bg-amber-100 text-amber-800 border-amber-200', bar: 'bg-amber-500' },
  vencido: { label: 'Vencido', cls: 'bg-rose-100 text-rose-800 border-rose-200', bar: 'bg-rose-500' },
  pendiente: { label: 'En revisión', cls: 'bg-blue-100 text-blue-800 border-blue-200', bar: 'bg-blue-500' },
  faltante: { label: 'Faltante', cls: 'bg-slate-200 text-slate-700 border-slate-300', bar: 'bg-slate-400' }
};

const LABEL_TIPO_REGISTRO = {
  'constancia-visita': 'Constancia de Visita',
  'control-contratistas': 'Control de Contratistas',
  'permiso-trabajo': 'Permiso Diario',
  capacitacion: 'Capacitación',
  ats: 'ATS',
  apr: 'APR',
  'check-herramientas': 'Check Herramientas'
};

const formatearFecha = (iso) => {
  if (!iso) return 'Sin fecha';
  const [a, m, d] = iso.split('-');
  if (!a || !m || !d) return iso;
  return `${d}/${m}/${a}`;
};

export default function LegajoDigitalView() {
  const [state, setState] = useState(() => getLegajoState());
  const [obraActivaId, setObraActivaId] = useState(() => getLegajoState().obras[0]?.id || 'obra-principal');
  const [pestana, setPestana] = useState('documentos'); // 'documentos' | 'emitidos'
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  // Modales
  const [modalObra, setModalObra] = useState(false);
  const [obraEditandoId, setObraEditandoId] = useState(null); // null = nueva obra | id = edición
  const [nuevaObra, setNuevaObra] = useState({ nombre: '', rubro: 'construccion', direccion: '', cuit: '' });
  const [docEditando, setDocEditando] = useState(null); // null = cerrado | { esNuevo, ...campos }
  const [errorAdjunto, setErrorAdjunto] = useState('');

  const [emitidosModelos, setEmitidosModelos] = useState([]);
  const [emitidosPts, setEmitidosPts] = useState([]);

  useEffect(() => {
    setEmitidosModelos(getDocumentos());
    setEmitidosPts(getHistorialPermisos());
  }, [pestana]);

  const obraActiva = state.obras.find((o) => o.id === obraActivaId) || state.obras[0];
  const editandoLegajoTecnico = Boolean(obraEditandoId && obraActiva?.esPersonal);
  const docsObra = useMemo(
    () => state.documentos.filter((d) => d.obraId === obraActiva?.id),
    [state.documentos, obraActiva]
  );
  const resumen = useMemo(() => calcularResumenCumplimiento(docsObra), [docsObra]);

  const docsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return docsObra
      .filter((d) => {
        const est = calcularEstadoVigencia(d);
        if (filtroEstado !== 'todos' && est !== filtroEstado) return false;
        if (!q) return true;
        return `${d.nombre} ${d.categoria} ${d.norma} ${d.responsable}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const orden = { vencido: 0, por_vencer: 1, faltante: 2, pendiente: 3, vigente: 4 };
        return orden[calcularEstadoVigencia(a)] - orden[calcularEstadoVigencia(b)];
      });
  }, [docsObra, filtroEstado, busqueda]);

  const abrirNuevaObra = () => {
    setObraEditandoId(null);
    setNuevaObra({ nombre: '', rubro: 'construccion', direccion: '', cuit: '' });
    setModalObra(true);
  };

  const abrirEditarObra = () => {
    if (!obraActiva) return;
    setObraEditandoId(obraActiva.id);
    setNuevaObra({
      nombre: obraActiva.nombre,
      rubro: obraActiva.rubro,
      direccion: obraActiva.direccion || '',
      cuit: obraActiva.cuit || ''
    });
    setModalObra(true);
  };

  const cerrarModalObra = () => {
    setModalObra(false);
    setObraEditandoId(null);
  };

  const handleGuardarObra = () => {
    if (!nuevaObra.nombre.trim()) return;
    if (obraEditandoId) {
      const next = actualizarObra(obraEditandoId, nuevaObra);
      setState(next);
      cerrarModalObra();
      return;
    }
    const { state: next, nuevaObra: creada } = crearObraConPlantilla(nuevaObra);
    setState(next);
    setObraActivaId(creada.id);
    setNuevaObra({ nombre: '', rubro: 'construccion', direccion: '', cuit: '' });
    setModalObra(false);
    setFiltroEstado('todos');
  };

  const handleRedescargarPts = (permiso) => {
    try {
      generarPermisoPDF({
        tarea: permiso.tarea,
        datosObra: permiso.datosObra,
        checklistItems: permiso.checkedIndices,
        signatureDataUrl: permiso.signatureDataUrl
      });
    } catch (err) {
      console.error('Error al regenerar PDF PTS:', err);
      window.alert('No se pudo regenerar el PDF del PTS.');
    }
  };

  const handleEliminarObra = () => {
    if (!obraActiva || obraActiva.esPersonal || state.obras.length <= 1) return;
    if (!window.confirm(`¿Eliminar el legajo "${obraActiva.nombre}" y todos sus documentos?`)) return;
    const next = eliminarObra(obraActiva.id);
    setState(next);
    setObraActivaId(next.obras[0]?.id || '');
  };

  const abrirNuevoDoc = () => {
    setErrorAdjunto('');
    setDocEditando({
      esNuevo: true,
      obraId: obraActiva.id,
      categoria: obraActiva.esPersonal ? 'Credenciales' : 'General',
      nombre: '',
      norma: '',
      obligatorio: true,
      vence: true,
      estadoRevision: 'aprobado',
      fechaEmision: new Date().toISOString().slice(0, 10),
      fechaVencimiento: '',
      responsable: '',
      proximaAccion: '',
      notas: '',
      adjuntoNombre: '',
      adjuntoTipo: '',
      adjuntoData: null
    });
  };

  const abrirEditarDoc = (doc) => {
    setErrorAdjunto('');
    setDocEditando({
      ...doc,
      esNuevo: false,
      estadoRevision: doc.estadoRevision === 'faltante' ? 'aprobado' : doc.estadoRevision,
      fechaEmision: doc.fechaEmision || new Date().toISOString().slice(0, 10)
    });
  };

  const handleAdjunto = (file) => {
    setErrorAdjunto('');
    if (!file) return;
    if (file.size > MAX_ADJUNTO_BYTES) {
      setErrorAdjunto('El archivo supera 1,2 MB (límite offline). Comprimilo o cargá una foto más liviana.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocEditando((prev) => ({
        ...prev,
        adjuntoNombre: file.name,
        adjuntoTipo: file.type || 'application/octet-stream',
        adjuntoData: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleGuardarDoc = () => {
    if (!docEditando || !docEditando.nombre.trim()) return;
    const { esNuevo, id, ...campos } = docEditando;
    const res = esNuevo
      ? agregarDocumentoLegajo(campos)
      : actualizarDocumentoLegajo(id, campos);
    if (!res.ok) {
      setErrorAdjunto('No hay suficiente espacio en el dispositivo para guardar este adjunto. Probá quitar el archivo o eliminar adjuntos viejos.');
      return;
    }
    setState(res.state);
    setDocEditando(null);
  };

  const handleEliminarDoc = (docId) => {
    if (!window.confirm('¿Eliminar este documento del legajo?')) return;
    setState(eliminarDocumentoLegajo(docId));
  };

  const descargarAdjunto = (doc) => {
    if (!doc.adjuntoData) return;
    const a = document.createElement('a');
    a.href = doc.adjuntoData;
    a.download = doc.adjuntoNombre || 'documento';
    a.click();
  };

  return (
    <div className="space-y-5">
      {/* Encabezado principal */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-xs">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-blue-600">
              Documentación Obligatoria y Vigencias
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              Legajo Digital
            </h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={abrirNuevaObra}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva obra / cliente</span>
          </button>
          <button
            onClick={() => obraActiva && exportarLegajoExcel(obraActiva, docsObra)}
            className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
            title="Exportar el checklist y vigencias del legajo a Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Exportar Excel</span>
          </button>
          <button
            onClick={() => obraActiva && generarResumenLegajoPDF({ obra: obraActiva, documentos: docsObra })}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          >
            <FileDown className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Selector de Legajos (Obras/Clientes + Legajo Personal del Técnico) */}
      <div className="flex flex-wrap items-center gap-2">
        {state.obras.map((o) => {
          const activa = o.id === obraActiva?.id;
          const Icono = o.esPersonal ? UserCheck : Building2;
          return (
            <button
              key={o.id}
              onClick={() => {
                setObraActivaId(o.id);
                setFiltroEstado('todos');
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                activa
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
              }`}
            >
              <Icono className="w-3.5 h-3.5" />
              <span>{o.nombre}</span>
            </button>
          );
        })}
        {obraActiva && (
          <button
            onClick={abrirEditarObra}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl cursor-pointer transition"
            title="Editar nombre, rubro, dirección o CUIT"
            aria-label="Editar obra seleccionada"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
        {obraActiva && !obraActiva.esPersonal && state.obras.length > 1 && (
          <button
            onClick={handleEliminarObra}
            className="p-2 text-slate-400 hover:text-rose-600 rounded-xl cursor-pointer"
            title="Eliminar obra seleccionada"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Sub-pestañas: Documentos del Legajo vs Registros emitidos */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setPestana('documentos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
            pestana === 'documentos' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>Checklist y Vigencias ({docsObra.length})</span>
        </button>
        <button
          onClick={() => setPestana('emitidos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
            pestana === 'emitidos' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'
          }`}
        >
          <Archive className="w-4 h-4" />
          <span>Registros Emitidos ({emitidosModelos.length + emitidosPts.length})</span>
        </button>
      </div>

      {pestana === 'documentos' ? (
        <>
          {/* Barra de cumplimiento (Gap Analysis) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Cumplimiento obligatorio (Gap Analysis) · {obraActiva?.nombre}
                </div>
                <div className="text-3xl font-black text-slate-900 mt-0.5">
                  {resumen.porcentaje}%{' '}
                  <span className="text-xs font-semibold text-slate-500">
                    ({resumen.obligatorios} ítems obligatorios)
                  </span>
                </div>
              </div>
              <button
                onClick={abrirNuevoDoc}
                className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-black px-3.5 py-2 rounded-xl cursor-pointer transition"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar documento</span>
              </button>
            </div>

            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  resumen.porcentaje >= 80
                    ? 'bg-emerald-500'
                    : resumen.porcentaje >= 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${resumen.porcentaje}%` }}
              />
            </div>

            {/* Filtros por estado (KPIs clicables) */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {[
                { id: 'todos', label: 'Todos', val: resumen.total, color: 'text-slate-800' },
                { id: 'vigente', label: 'Vigentes', val: resumen.vigentes, color: 'text-emerald-700' },
                { id: 'por_vencer', label: 'Por vencer', val: resumen.porVencer, color: 'text-amber-700' },
                { id: 'vencido', label: 'Vencidos', val: resumen.vencidos, color: 'text-rose-700' },
                { id: 'pendiente', label: 'En revisión', val: resumen.pendientes, color: 'text-blue-700' },
                { id: 'faltante', label: 'Faltantes', val: resumen.faltantes, color: 'text-slate-600' }
              ].map((kpi) => (
                <button
                  key={kpi.id}
                  onClick={() => setFiltroEstado(kpi.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    filtroEstado === kpi.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 bg-slate-50 hover:bg-white'
                  }`}
                >
                  <div className={`text-lg font-black ${kpi.color}`}>{kpi.val}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">{kpi.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Buscador */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar documento, categoría, norma o responsable..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Lista de documentos */}
          <div className="space-y-2.5">
            {docsFiltrados.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No hay documentos que coincidan con el filtro seleccionado.
              </div>
            ) : (
              docsFiltrados.map((d) => {
                const estado = calcularEstadoVigencia(d);
                const badge = BADGE_ESTADO[estado];
                const dias = calcularDiasRestantes(d.fechaVencimiento);
                return (
                  <div
                    key={d.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex hover:border-blue-300 transition"
                  >
                    <div className={`w-1.5 shrink-0 ${badge.bar}`} />
                    <div className="flex-1 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {d.categoria}
                          </span>
                          {d.obligatorio && (
                            <span className="text-[10px] font-bold text-blue-700">Obligatorio</span>
                          )}
                          {d.norma && (
                            <span className="text-[11px] font-semibold text-slate-400">{d.norma}</span>
                          )}
                        </div>
                        <h4 className="text-sm font-black text-slate-900">{d.nombre}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                          {d.fechaVencimiento ? (
                            <span className="flex items-center gap-1">
                              {estado === 'vencido' ? (
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                              ) : estado === 'por_vencer' ? (
                                <Clock className="w-3.5 h-3.5 text-amber-500" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              )}
                              Vence: <strong>{formatearFecha(d.fechaVencimiento)}</strong>
                              {dias !== null && (
                                <span className={dias < 0 ? 'text-rose-600 font-bold' : dias <= 30 ? 'text-amber-700 font-bold' : ''}>
                                  ({dias < 0 ? `hace ${Math.abs(dias)} d` : `en ${dias} d`})
                                </span>
                              )}
                            </span>
                          ) : estado !== 'faltante' ? (
                            <span>Sin vencimiento</span>
                          ) : (
                            <span className="flex items-center gap-1 text-slate-500">
                              <FileWarning className="w-3.5 h-3.5" /> Pendiente de carga
                            </span>
                          )}
                          {d.responsable && <span>Resp.: <strong>{d.responsable}</strong></span>}
                          {d.adjuntoNombre && (
                            <span className="flex items-center gap-1 text-blue-600 font-semibold">
                              <Paperclip className="w-3.5 h-3.5" />
                              {d.adjuntoNombre}
                            </span>
                          )}
                        </div>
                        {d.proximaAccion && (
                          <div className="text-[11px] text-amber-800 bg-amber-50 inline-block px-2 py-0.5 rounded-md mt-1">
                            Próxima acción: {d.proximaAccion}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {d.adjuntoData && (
                          <button
                            onClick={() => descargarAdjunto(d)}
                            className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl cursor-pointer transition"
                            title="Descargar adjunto"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => abrirEditarDoc(d)}
                          className="flex items-center gap-1.5 bg-slate-900 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{estado === 'faltante' ? 'Cargar' : 'Editar'}</span>
                        </button>
                        <button
                          onClick={() => handleEliminarDoc(d.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer transition"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* Sub-pestaña: Registros emitidos desde la app */
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
              Planillas, Visitas, Contratistas, Permisos y Capacitaciones ({emitidosModelos.length})
            </h3>
            {emitidosModelos.length === 0 ? (
              <p className="text-xs text-slate-500">Todavía no emitiste planillas o capacitaciones en este dispositivo.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {emitidosModelos.map((m) => (
                  <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {m.id}
                        </span>
                        <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                          {LABEL_TIPO_REGISTRO[m.tipo] || m.tipo}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-800">
                        {m.titulo || m.capacitacion?.titulo || m.empresa || m.obra || 'Registro'}
                        {m.empresa && m.titulo ? ` — ${m.empresa}` : ''}
                      </div>
                    </div>
                    <span className="text-slate-500">{m.fecha}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
              Permisos PTS del Turnero ({emitidosPts.length})
            </h3>
            {emitidosPts.length === 0 ? (
              <p className="text-xs text-slate-500">Todavía no emitiste PTS desde el Turnero.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {emitidosPts.map((p) => (
                  <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-mono font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md mr-2">
                        {p.id}
                      </span>
                      <span className="font-bold text-slate-900">{p.tarea?.titulo}</span>
                      <span className="text-slate-500"> — {p.datosObra?.obra || 'Sin obra'}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-500">{p.fecha}</span>
                      <button
                        type="button"
                        onClick={() => handleRedescargarPts(p)}
                        className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg px-2.5 py-1.5 font-bold cursor-pointer transition"
                        title="Volver a descargar el PDF del PTS"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Nueva Obra / Cliente (alta y edición) */}
      {modalObra && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-wide">
                {obraEditandoId ? (editandoLegajoTecnico ? 'Editar Legajo Técnico' : 'Editar Obra / Cliente') : 'Nueva Obra / Cliente'}
              </h3>
              <button onClick={cerrarModalObra} className="text-slate-300 hover:text-white cursor-pointer" aria-label="Cerrar">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre de la obra o cliente *</label>
                <input
                  type="text"
                  value={nuevaObra.nombre}
                  onChange={(e) => setNuevaObra((p) => ({ ...p, nombre: e.target.value }))}
                  placeholder="Ej: Edificio Centro / Planta Norte"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              {!editandoLegajoTecnico && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Plantilla normativa (Gap Analysis)</label>
                  <select
                    value={nuevaObra.rubro}
                    onChange={(e) => setNuevaObra((p) => ({ ...p, rubro: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    {RUBROS_LEGAJO.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                  {obraEditandoId && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      Cambiar la plantilla no modifica los documentos que ya cargaste en este legajo.
                    </p>
                  )}
                </div>
              )}
              <input
                type="text"
                value={nuevaObra.cuit}
                onChange={(e) => setNuevaObra((p) => ({ ...p, cuit: e.target.value }))}
                placeholder="CUIT (opcional)"
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={nuevaObra.direccion}
                onChange={(e) => setNuevaObra((p) => ({ ...p, direccion: e.target.value }))}
                placeholder="Dirección / localidad (opcional)"
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={cerrarModalObra}
                  className="px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleGuardarObra}
                  disabled={!nuevaObra.nombre.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl cursor-pointer"
                >
                  {obraEditandoId ? 'Guardar cambios' : 'Crear con plantilla'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Cargar / Editar Documento del Legajo */}
      {docEditando && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
            <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between shrink-0">
              <h3 className="font-black text-sm uppercase tracking-wide">
                {docEditando.esNuevo ? 'Nuevo Documento en Legajo' : 'Actualizar Documento'}
              </h3>
              <button onClick={() => setDocEditando(null)} className="text-slate-300 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 overflow-y-auto">
              {errorAdjunto && (
                <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold">
                  {errorAdjunto}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre del documento *</label>
                <input
                  type="text"
                  value={docEditando.nombre}
                  onChange={(e) => setDocEditando((p) => ({ ...p, nombre: e.target.value }))}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Categoría</label>
                  <input
                    type="text"
                    value={docEditando.categoria}
                    onChange={(e) => setDocEditando((p) => ({ ...p, categoria: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Norma / Resolución</label>
                  <input
                    type="text"
                    value={docEditando.norma}
                    onChange={(e) => setDocEditando((p) => ({ ...p, norma: e.target.value }))}
                    placeholder="Ej: Res. SRT 900/15"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Estado</label>
                  <select
                    value={docEditando.estadoRevision}
                    onChange={(e) => setDocEditando((p) => ({ ...p, estadoRevision: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="aprobado">Cargado / Vigente</option>
                    <option value="pendiente">En revisión</option>
                    <option value="faltante">Faltante</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Responsable</label>
                  <input
                    type="text"
                    value={docEditando.responsable}
                    onChange={(e) => setDocEditando((p) => ({ ...p, responsable: e.target.value }))}
                    placeholder="Ej: Felipe René"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fecha de emisión</label>
                  <input
                    type="date"
                    value={docEditando.fechaEmision}
                    onChange={(e) => setDocEditando((p) => ({ ...p, fechaEmision: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fecha de vencimiento</label>
                  <input
                    type="date"
                    value={docEditando.fechaVencimiento}
                    onChange={(e) => setDocEditando((p) => ({ ...p, fechaVencimiento: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Próxima acción</label>
                <input
                  type="text"
                  value={docEditando.proximaAccion}
                  onChange={(e) => setDocEditando((p) => ({ ...p, proximaAccion: e.target.value }))}
                  placeholder="Ej: Renovar medición con matriculado"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-3 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <span>Adjuntar PDF o sacar foto (máx. 1,2 MB offline)</span>
                </label>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(e) => handleAdjunto(e.target.files?.[0])}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                />
                {docEditando.adjuntoNombre && (
                  <div className="flex items-center justify-between text-xs text-blue-700 font-semibold">
                    <span className="truncate">{docEditando.adjuntoNombre}</span>
                    <button
                      type="button"
                      onClick={() => setDocEditando((p) => ({ ...p, adjuntoNombre: '', adjuntoTipo: '', adjuntoData: null }))}
                      className="text-rose-600 hover:underline ml-2 cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                )}
              </div>
              <textarea
                rows={2}
                value={docEditando.notas}
                onChange={(e) => setDocEditando((p) => ({ ...p, notas: e.target.value }))}
                placeholder="Notas adicionales..."
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={docEditando.obligatorio}
                  onChange={(e) => setDocEditando((p) => ({ ...p, obligatorio: e.target.checked }))}
                />
                Contabilizar como obligatorio en el porcentaje de cumplimiento
              </label>
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50 shrink-0">
              <button
                onClick={() => setDocEditando(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleGuardarDoc}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl cursor-pointer"
              >
                Guardar documento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
