// src/components/ConstanciaVisitaForm.jsx
// Constancia de Visita en Higiene y Seguridad — Formato propio para Felipe René.
// 26 ítems divididos en Documentación (1–13) y Condiciones de HyS (14–26) con doble firma y PDF.

import React, { useState } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  FileDown,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import PerfilProfesionalBar from './PerfilProfesionalBar';
import {
  ITEMS_VISITA_DOCUMENTACION,
  ITEMS_VISITA_CONDICIONES
} from '../data/planillas';
import { generarConstanciaVisitaPDF } from '../utils/generatePlanillasPdf';
import { guardarDocumento } from '../utils/storageModelos';

const ESTADOS = [
  { id: 'CUMPLE', label: 'Cumple', activo: 'bg-emerald-600 text-white border-emerald-700' },
  { id: 'NO CUMPLE', label: 'No cumple', activo: 'bg-rose-600 text-white border-rose-700' },
  { id: 'N/A', label: 'N/A', activo: 'bg-slate-600 text-white border-slate-700' }
];

function BloqueItems({ titulo, offset, items, valores, onSet }) {
  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
      <div className="bg-slate-900 text-white px-4 py-3 text-xs font-black uppercase tracking-wider">
        {titulo}
      </div>
      <div className="divide-y divide-slate-100">
        {items.map((texto, idx) => (
          <div
            key={idx}
            className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50"
          >
            <div className="flex items-start gap-2.5 text-xs font-semibold text-slate-800">
              <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 font-black text-[11px] flex items-center justify-center shrink-0">
                {idx + offset}
              </span>
              <span className="leading-snug pt-0.5">{texto}</span>
            </div>
            <div className="flex gap-1.5 shrink-0 pl-8 sm:pl-0">
              {ESTADOS.map((est) => {
                const seleccionado = valores[idx] === est.id;
                return (
                  <button
                    key={est.id}
                    type="button"
                    onClick={() => onSet(idx, est.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      seleccionado
                        ? est.activo
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {est.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ConstanciaVisitaForm({ onBack }) {
  const hoyISO = new Date().toISOString().slice(0, 10);
  const [empresa, setEmpresa] = useState('');
  const [domicilio, setDomicilio] = useState('');
  const [fecha, setFecha] = useState(hoyISO);
  const [resultadosDoc, setResultadosDoc] = useState(
    ITEMS_VISITA_DOCUMENTACION.map(() => 'CUMPLE')
  );
  const [resultadosCond, setResultadosCond] = useState(
    ITEMS_VISITA_CONDICIONES.map(() => 'CUMPLE')
  );
  const [recomendaciones, setRecomendaciones] = useState('');
  const [firmaEmpresa, setFirmaEmpresa] = useState(null);
  const [firmaHys, setFirmaHys] = useState(null);
  const [codigoEmitido, setCodigoEmitido] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const setDoc = (i, val) =>
    setResultadosDoc((prev) => prev.map((v, idx) => (idx === i ? val : v)));
  const setCond = (i, val) =>
    setResultadosCond((prev) => prev.map((v, idx) => (idx === i ? val : v)));

  const totalCumple = [...resultadosDoc, ...resultadosCond].filter((v) => v === 'CUMPLE').length;
  const totalNoCumple = [...resultadosDoc, ...resultadosCond].filter((v) => v === 'NO CUMPLE').length;
  const totalNA = [...resultadosDoc, ...resultadosCond].filter((v) => v === 'N/A').length;

  const formatearFecha = (iso) => {
    if (!iso) return new Date().toLocaleDateString('es-AR');
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  };

  const handleEmitir = () => {
    if (!empresa.trim()) {
      setErrorMsg('Ingrese el nombre de la empresa o razón social visitada.');
      return;
    }
    if (!firmaHys) {
      setErrorMsg('Se requiere la firma del profesional de HyS.');
      return;
    }
    try {
      const fechaTexto = formatearFecha(fecha);
      const codigo = generarConstanciaVisitaPDF({
        empresa,
        domicilio,
        fecha: fechaTexto,
        itemsDoc: ITEMS_VISITA_DOCUMENTACION,
        resultadosDoc,
        itemsCond: ITEMS_VISITA_CONDICIONES,
        resultadosCond,
        recomendaciones,
        firmaEmpresa,
        firmaHys
      });
      guardarDocumento({
        id: codigo,
        tipo: 'constancia-visita',
        empresa,
        domicilio,
        fecha: fechaTexto,
        resumen: { cumple: totalCumple, noCumple: totalNoCumple, na: totalNA },
        recomendaciones
      });
      setCodigoEmitido(codigo);
      setErrorMsg('');
    } catch (err) {
      console.error(err);
      setErrorMsg('Ocurrió un error al generar el PDF de la constancia.');
    }
  };

  const reiniciar = () => {
    setCodigoEmitido(null);
    setEmpresa('');
    setDomicilio('');
    setFecha(hoyISO);
    setResultadosDoc(ITEMS_VISITA_DOCUMENTACION.map(() => 'CUMPLE'));
    setResultadosCond(ITEMS_VISITA_CONDICIONES.map(() => 'CUMPLE'));
    setRecomendaciones('');
    setFirmaEmpresa(null);
    setFirmaHys(null);
    setErrorMsg('');
  };

  return (
    <div className="space-y-5">
      <button
        onClick={onBack}
        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al Menú Principal</span>
      </button>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 md:p-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-700 text-white rounded-xl">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wider">
              Registro Oficial de Visita
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              Constancia de Visita en Higiene y Seguridad
            </h2>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Verificación de 26 puntos (13 documentales y 13 de condiciones en obra/planta), recomendaciones y doble firma con encabezado de <strong>Felipe René</strong>.
        </p>
      </div>

      <PerfilProfesionalBar />

      {codigoEmitido ? (
        <div className="bg-emerald-50 border-2 border-emerald-300 p-6 rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h4 className="text-emerald-950 font-black text-lg">
            CONSTANCIA DE VISITA EMITIDA
          </h4>
          <p className="text-xs text-emerald-800 font-semibold">
            Código: <span className="font-mono font-bold">{codigoEmitido}</span> · Cumple: {totalCumple} · No cumple: {totalNoCumple} · N/A: {totalNA}
          </p>
          <button
            onClick={reiniciar}
            className="text-xs font-bold text-slate-700 hover:text-slate-900 underline cursor-pointer"
          >
            Emitir una nueva constancia de visita
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-300 text-rose-800 p-3 rounded-xl text-xs font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Datos generales */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              1. Datos del Establecimiento Visitado
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1 text-xs">Empresa / Razón social *</label>
                <input
                  type="text"
                  value={empresa}
                  onChange={(e) => setEmpresa(e.target.value)}
                  placeholder="Ej: Constructora Norte S.A."
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1 text-xs">Domicilio / Obra</label>
                <input
                  type="text"
                  value={domicilio}
                  onChange={(e) => setDomicilio(e.target.value)}
                  placeholder="Calle, número, localidad"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1 text-xs">Fecha de visita</label>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Resumen rápido */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
              <div className="text-xl font-black text-emerald-700">{totalCumple}</div>
              <div className="text-[11px] font-bold text-emerald-800 uppercase">Cumple</div>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-center">
              <div className="text-xl font-black text-rose-700">{totalNoCumple}</div>
              <div className="text-[11px] font-bold text-rose-800 uppercase">No cumple</div>
            </div>
            <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 text-center">
              <div className="text-xl font-black text-slate-700">{totalNA}</div>
              <div className="text-[11px] font-bold text-slate-600 uppercase">No aplica</div>
            </div>
          </div>

          {/* 26 ítems en 2 bloques */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <BloqueItems
              titulo="Documentación (Puntos 1 al 13)"
              offset={1}
              items={ITEMS_VISITA_DOCUMENTACION}
              valores={resultadosDoc}
              onSet={setDoc}
            />
            <BloqueItems
              titulo="Condiciones de HyS (Puntos 14 al 26)"
              offset={14}
              items={ITEMS_VISITA_CONDICIONES}
              valores={resultadosCond}
              onSet={setCond}
            />
          </div>

          {/* Recomendaciones */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              2. Recomendaciones y Plazos
            </h3>
            <textarea
              rows={4}
              value={recomendaciones}
              onChange={(e) => setRecomendaciones(e.target.value)}
              placeholder="Describa hallazgos, medidas correctivas solicitadas y fechas límite..."
              className="w-full border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Doble firma */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Firma de la Empresa (opcional)
              </h3>
              <SignaturePad onSignatureChange={setFirmaEmpresa} />
            </div>
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Firma Profesional HyS *
              </h3>
              <SignaturePad onSignatureChange={setFirmaHys} />
            </div>
          </div>

          <button
            onClick={handleEmitir}
            className="w-full py-4 px-4 rounded-xl font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md bg-blue-700 hover:bg-blue-800 text-white active:scale-[0.98] transition-all cursor-pointer"
          >
            <FileDown className="w-5 h-5" />
            <span>Emitir Constancia de Visita (PDF)</span>
          </button>
        </div>
      )}
    </div>
  );
}
