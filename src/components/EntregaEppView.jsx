// src/components/EntregaEppView.jsx
// Constancias de entrega de EPP con firma del trabajador (Res. SRT 299/11).
// Se registra cada entrega, se emite el PDF y se puede volver a descargar/historial.

import React, { useState } from 'react';
import {
  ClipboardCheck,
  FileDown,
  FileSpreadsheet,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Plus
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { EPP_ITEMS, CATEGORIAS_EPP } from '../data/epp';
import {
  getEntregasEpp,
  guardarEntregaEpp,
  eliminarEntregaEpp
} from '../utils/storageEpp';
import { generarEntregaEppPDF } from '../utils/generateEppPdf';
import { exportarEppExcel } from '../utils/exportarDatos';
import { getPerfilProfesional } from '../utils/perfilProfesional';

const fechaLocalHoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatearFecha = (iso) => {
  if (!iso) return '—';
  const [a, m, d] = String(iso).split('-');
  return a && m && d ? `${d}/${m}/${a}` : iso;
};

export default function EntregaEppView() {
  const [entregas, setEntregas] = useState(() => getEntregasEpp());
  const [empresa, setEmpresa] = useState('');
  const [direccion, setDireccion] = useState('');
  const [fecha, setFecha] = useState(() => fechaLocalHoy());
  const [trabajadorNombre, setTrabajadorNombre] = useState('');
  const [trabajadorDni, setTrabajadorDni] = useState('');
  const [trabajadorPuesto, setTrabajadorPuesto] = useState('');
  const [seleccion, setSeleccion] = useState({});
  const [observaciones, setObservaciones] = useState('');
  const [entregadoPor, setEntregadoPor] = useState(() => getPerfilProfesional().nombre || '');
  const [firma, setFirma] = useState(null);
  const [firmaKey, setFirmaKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [ultima, setUltima] = useState(null);

  const seleccionados = EPP_ITEMS.filter((e) => seleccion[e.id]).length;

  const toggleItem = (id) => {
    setSeleccion((prev) => ({ ...prev, [id]: !prev[id] }));
    setErrorMsg('');
  };

  const seleccionarPorCategoria = (categoria) => {
    setSeleccion((prev) => {
      const next = { ...prev };
      EPP_ITEMS.filter((e) => e.categoria === categoria).forEach((e) => {
        next[e.id] = true;
      });
      return next;
    });
  };

  const limpiarFormulario = () => {
    setEmpresa('');
    setDireccion('');
    setFecha(fechaLocalHoy());
    setTrabajadorNombre('');
    setTrabajadorDni('');
    setTrabajadorPuesto('');
    setSeleccion({});
    setObservaciones('');
    setEntregadoPor(getPerfilProfesional().nombre || '');
    setFirma(null);
    setFirmaKey((k) => k + 1);
    setErrorMsg('');
    setUltima(null);
  };

  const emitir = () => {
    setErrorMsg('');
    const res = guardarEntregaEpp({
      trabajador: { nombre: trabajadorNombre, dni: trabajadorDni, puesto: trabajadorPuesto },
      empresa,
      direccion,
      fecha: formatearFecha(fecha),
      items: EPP_ITEMS.map((e) => ({ id: e.id, entregado: Boolean(seleccion[e.id]) })),
      observaciones,
      entregadoPor,
      firma
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'No se pudo guardar la entrega.');
      return;
    }
    setEntregas(res.entregas);
    setUltima(res.entrega);
    try {
      generarEntregaEppPDF(res.entrega);
    } catch (err) {
      console.error('Error al generar PDF de EPP:', err);
      setErrorMsg('La entrega se guardó, pero no se pudo generar el PDF. Reintentá desde la lista.');
    }
  };

  const descargarPdf = (entrega) => {
    try {
      generarEntregaEppPDF(entrega);
    } catch (err) {
      console.error('Error al regenerar PDF de EPP:', err);
      window.alert('No se pudo regenerar el PDF de la entrega.');
    }
  };

  const borrar = (entrega) => {
    if (!window.confirm(`¿Eliminar la constancia ${entrega.id} de ${entrega.trabajador?.nombre || 'trabajador'}?`)) return;
    const res = eliminarEntregaEpp(entrega.id);
    if (res.ok) setEntregas(res.entregas);
  };

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-xs">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-emerald-700">
              Res. SRT 299/11 · Entrega y registro
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">Entrega de EPP</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Constancia de entrega de Elementos de Protección Personal firmada por cada trabajador, con PDF y registro
              en la trazabilidad.
            </p>
          </div>
        </div>
        <button
          onClick={() => exportarEppExcel(entregas)}
          className="flex items-center gap-1.5 bg-white hover:bg-emerald-50 border border-slate-300 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition"
          title="Exportar las entregas de EPP a Excel"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
          <span>Excel</span>
        </button>
      </div>

      {ultima ? (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-6 text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h3 className="text-emerald-950 font-black text-lg">CONSTANCIA DE ENTREGA DE EPP EMITIDA</h3>
          <p className="text-xs text-emerald-800 font-semibold">
            {ultima.id} · {ultima.trabajador?.nombre} (DNI {ultima.trabajador?.dni}) · {ultima.items?.length} EPP
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              onClick={() => descargarPdf(ultima)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Descargar constancia PDF</span>
            </button>
            <button
              onClick={limpiarFormulario}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-black rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Emitir otra entrega</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Datos de la entrega */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">1. Datos de la entrega</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Razón social / empresa</label>
                <input
                  type="text"
                  value={empresa}
                  onChange={(e) => setEmpresa(e.target.value)}
                  placeholder="Ej: Constructora Norte S.A."
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Dirección / obra</label>
                <input
                  type="text"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Domicilio o frente de trabajo"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Fecha de entrega</label>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Entregado por *</label>
                <input
                  type="text"
                  value={entregadoPor}
                  onChange={(e) => {
                    setEntregadoPor(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Responsable de la entrega"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Trabajador */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">2. Trabajador que recibe</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nombre y apellido *</label>
                <input
                  type="text"
                  value={trabajadorNombre}
                  onChange={(e) => {
                    setTrabajadorNombre(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Ej: Juan Pérez"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">DNI *</label>
                <input
                  type="text"
                  value={trabajadorDni}
                  onChange={(e) => {
                    setTrabajadorDni(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Ej: 30123456"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Puesto / tarea</label>
                <input
                  type="text"
                  value={trabajadorPuesto}
                  onChange={(e) => setTrabajadorPuesto(e.target.value)}
                  placeholder="Ej: Oficial albañil"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* EPP entregados */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                3. EPP entregados ({seleccionados} seleccionado{seleccionados === 1 ? '' : 's'})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIAS_EPP.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => seleccionarPorCategoria(cat)}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer transition"
                  >
                    + {cat}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSeleccion({});
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer transition"
                >
                  Limpiar
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EPP_ITEMS.map((item) => {
                const activo = Boolean(seleccion[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    className={`text-left flex items-start gap-2.5 border rounded-xl p-3 transition cursor-pointer ${
                      activo
                        ? 'bg-emerald-50 border-emerald-400'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                    aria-pressed={activo}
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        activo ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {activo ? '✓' : ''}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-slate-800 leading-snug">{item.nombre}</span>
                      <span className="block text-[10px] text-slate-500 mt-0.5">
                        {item.categoria} · {item.norma}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Observaciones (opcional)</label>
              <textarea
                rows={2}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Ej: Se entrega talla L; se informa sobre uso y conservación."
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Firma */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">4. Firma del trabajador *</h3>
            <p className="text-[11px] text-slate-500">
              El trabajador firma en pantalla que recibió los EPP, la instrucción de uso y se compromete a cuidarlos.
            </p>
            <SignaturePad key={`firma-epp-${firmaKey}`} onSignatureChange={setFirma} />
          </div>

          <button
            onClick={emitir}
            className="w-full py-4 px-4 rounded-xl font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md bg-emerald-700 hover:bg-emerald-800 text-white active:scale-[0.98] transition-all cursor-pointer"
          >
            <FileDown className="w-5 h-5" />
            <span>Validar y emitir constancia de EPP (PDF)</span>
          </button>
        </div>
      )}

      {/* Entregas registradas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-black text-slate-900">
            Entregas registradas ({entregas.length})
          </h3>
        </div>
        {entregas.length === 0 ? (
          <p className="text-xs text-slate-500">
            Todavía no registraste entregas de EPP en este dispositivo.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {entregas.map((en) => (
              <div key={en.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                      {en.id}
                    </span>
                    <span className="font-bold text-slate-900">{en.trabajador?.nombre}</span>
                    <span className="text-slate-500">DNI {en.trabajador?.dni}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {(en.items || []).length} EPP · {en.empresa || 'Sin empresa'} · {en.fecha} · Entregó: {en.entregadoPor}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => descargarPdf(en)}
                    className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer transition"
                    title="Volver a descargar la constancia PDF"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={() => borrar(en)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl cursor-pointer transition"
                    title="Eliminar constancia"
                    aria-label={`Eliminar ${en.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
