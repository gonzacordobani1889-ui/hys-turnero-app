// src/components/ControlContratistasForm.jsx
// Control de Contratistas en Obra — Res. SRT 35/98, 51/97, 319/99 y 61/23.
// Permite evaluar hasta 4 contratistas (A, B, C, D) sobre los 18 ítems oficiales y emitir PDF.

import React, { useState } from 'react';
import {
  ArrowLeft,
  Users,
  FileDown,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import PerfilProfesionalBar from './PerfilProfesionalBar';
import { ITEMS_CONTROL_CONTRATISTAS } from '../data/planillas';
import { generarControlContratistasPDF } from '../utils/generatePlanillasPdf';
import { guardarDocumento } from '../utils/storageModelos';

const LETRAS = ['A', 'B', 'C', 'D'];
const contratistaVacio = () => ({ nombre: '', cantPersonal: '', rubro: '', artSeguro: '' });

// Ciclo táctil al tocar la celda: Cumple (OK) -> Incumple (X) -> N/A (---)
const SIGUIENTE_ESTADO = {
  CUMPLE: 'INCUMPLE',
  INCUMPLE: 'N/A',
  'N/A': 'CUMPLE'
};

const ESTILO_CELDA = {
  CUMPLE: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  INCUMPLE: 'bg-rose-100 text-rose-800 border-rose-300',
  'N/A': 'bg-slate-100 text-slate-500 border-slate-200'
};

const TEXTO_CELDA = {
  CUMPLE: 'OK',
  INCUMPLE: 'X',
  'N/A': '---'
};

export default function ControlContratistasForm({ onBack }) {
  const hoyISO = new Date().toISOString().slice(0, 10);
  const [obra, setObra] = useState({
    razonSocial: '',
    cuit: '',
    domicilio: '',
    localidad: '',
    telefono: '',
    fecha: hoyISO
  });
  const [contratistas, setContratistas] = useState([
    contratistaVacio(),
    contratistaVacio(),
    contratistaVacio(),
    contratistaVacio()
  ]);
  const [evaluaciones, setEvaluaciones] = useState(
    ITEMS_CONTROL_CONTRATISTAS.map(() => ['CUMPLE', 'N/A', 'N/A', 'N/A'])
  );
  const [observaciones, setObservaciones] = useState('');
  const [firmaAsesor, setFirmaAsesor] = useState(null);
  const [firmaResponsable, setFirmaResponsable] = useState(null);
  const [codigoEmitido, setCodigoEmitido] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const actualizarObra = (campo, valor) =>
    setObra((prev) => ({ ...prev, [campo]: valor }));

  const actualizarContratista = (idx, campo, valor) =>
    setContratistas((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [campo]: valor } : c))
    );

  const rotarEstado = (itemIdx, contIdx) => {
    setEvaluaciones((prev) =>
      prev.map((fila, i) =>
        i === itemIdx
          ? fila.map((val, j) => (j === contIdx ? SIGUIENTE_ESTADO[val] : val))
          : fila
      )
    );
  };

  const formatearFecha = (iso) => {
    if (!iso) return new Date().toLocaleDateString('es-AR');
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  };

  const handleEmitir = () => {
    if (!obra.razonSocial.trim()) {
      setErrorMsg('Ingrese la razón social de la obra principal.');
      return;
    }
    if (!contratistas.some((c) => c.nombre.trim())) {
      setErrorMsg('Cargue al menos un contratista (columna A).');
      return;
    }
    if (!firmaAsesor) {
      setErrorMsg('Se requiere la firma del asesor / técnico de HyS.');
      return;
    }
    try {
      const codigo = generarControlContratistasPDF({
        obra: { ...obra, fecha: formatearFecha(obra.fecha) },
        contratistas,
        items: ITEMS_CONTROL_CONTRATISTAS,
        evaluaciones,
        observaciones,
        firmaAsesor,
        firmaResponsable
      });
      guardarDocumento({
        id: codigo,
        tipo: 'control-contratistas',
        obra: obra.razonSocial,
        fecha: formatearFecha(obra.fecha),
        contratistasActivos: contratistas.filter((c) => c.nombre.trim()).map((c) => c.nombre)
      });
      setCodigoEmitido(codigo);
      setErrorMsg('');
    } catch (err) {
      console.error(err);
      setErrorMsg('No se pudo generar el PDF de control de contratistas.');
    }
  };

  const reiniciar = () => {
    setCodigoEmitido(null);
    setObra({ razonSocial: '', cuit: '', domicilio: '', localidad: '', telefono: '', fecha: hoyISO });
    setContratistas([contratistaVacio(), contratistaVacio(), contratistaVacio(), contratistaVacio()]);
    setEvaluaciones(ITEMS_CONTROL_CONTRATISTAS.map(() => ['CUMPLE', 'N/A', 'N/A', 'N/A']));
    setObservaciones('');
    setFirmaAsesor(null);
    setFirmaResponsable(null);
    setErrorMsg('');
  };

  const totalIncumplimientos = evaluaciones.flat().filter((v) => v === 'INCUMPLE').length;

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
          <div className="p-2.5 bg-slate-900 text-white rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
              Res. SRT 35/98 · 51/97 · 319/99 · 61/23
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              Control de Contratistas en Obra
            </h2>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Constancia de visita y auditoría simultánea para hasta <strong>4 contratistas (A, B, C, D)</strong> sobre 18 puntos obligatorios, incluyendo <strong>Res. SRT 61/23</strong>.
        </p>
      </div>

      <PerfilProfesionalBar />

      {codigoEmitido ? (
        <div className="bg-emerald-50 border-2 border-emerald-300 p-6 rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h4 className="text-emerald-950 font-black text-lg">
            PLANILLA DE CONTRATISTAS EMITIDA
          </h4>
          <p className="text-xs text-emerald-800 font-semibold">
            Código: <span className="font-mono font-bold">{codigoEmitido}</span> · Incumplimientos registrados: {totalIncumplimientos}
          </p>
          <button
            onClick={reiniciar}
            className="text-xs font-bold text-slate-700 hover:text-slate-900 underline cursor-pointer"
          >
            Emitir una nueva planilla de contratistas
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

          {/* Datos de obra */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              1. Datos de la Obra Principal
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                type="text"
                value={obra.razonSocial}
                onChange={(e) => actualizarObra('razonSocial', e.target.value)}
                placeholder="Razón social *"
                className="border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={obra.cuit}
                onChange={(e) => actualizarObra('cuit', e.target.value)}
                placeholder="CUIT"
                className="border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="date"
                value={obra.fecha}
                onChange={(e) => actualizarObra('fecha', e.target.value)}
                className="border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={obra.domicilio}
                onChange={(e) => actualizarObra('domicilio', e.target.value)}
                placeholder="Domicilio de obra"
                className="border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={obra.localidad}
                onChange={(e) => actualizarObra('localidad', e.target.value)}
                placeholder="Localidad"
                className="border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={obra.telefono}
                onChange={(e) => actualizarObra('telefono', e.target.value)}
                placeholder="Teléfono"
                className="border border-slate-300 rounded-xl p-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Contratistas A-D */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              2. Contratistas a Evaluar (A, B, C, D)
            </h3>
            <div className="space-y-2.5">
              {LETRAS.map((letra, idx) => (
                <div key={letra} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <div className="sm:col-span-1 w-7 h-7 rounded-lg bg-slate-900 text-white font-black text-xs flex items-center justify-center">
                    {letra}
                  </div>
                  <input
                    type="text"
                    value={contratistas[idx].nombre}
                    onChange={(e) => actualizarContratista(idx, 'nombre', e.target.value)}
                    placeholder={`Contratista ${letra}${idx === 0 ? ' *' : ''}`}
                    className="sm:col-span-4 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={contratistas[idx].cantPersonal}
                    onChange={(e) => actualizarContratista(idx, 'cantPersonal', e.target.value)}
                    placeholder="Cant. pers."
                    className="sm:col-span-1 bg-white border border-slate-300 rounded-lg px-2 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={contratistas[idx].rubro}
                    onChange={(e) => actualizarContratista(idx, 'rubro', e.target.value)}
                    placeholder="Rubro"
                    className="sm:col-span-3 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={contratistas[idx].artSeguro}
                    onChange={(e) => actualizarContratista(idx, 'artSeguro', e.target.value)}
                    placeholder="ART / N° Cto. / Seguro AP"
                    className="sm:col-span-3 bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Matriz de 18 ítems */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider">
                  3. Lista de Verificación (18 puntos)
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Toque cada casilla para alternar: <strong>OK</strong> (Cumple) · <strong>X</strong> (Incumplimiento) · <strong>---</strong> (No aplica)
                </p>
              </div>
              {totalIncumplimientos > 0 && (
                <span className="bg-rose-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full">
                  {totalIncumplimientos} incumplimiento{totalIncumplimientos > 1 ? 's' : ''}
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="p-2.5 text-center font-black text-slate-600 w-9">#</th>
                    <th className="p-2.5 text-left font-black text-slate-700">Punto a verificar</th>
                    {LETRAS.map((l) => (
                      <th key={l} className="p-2.5 text-center font-black text-slate-700 w-14">{l}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ITEMS_CONTROL_CONTRATISTAS.map((texto, itemIdx) => (
                    <tr key={itemIdx} className="hover:bg-slate-50">
                      <td className="p-2 text-center font-bold text-slate-500">{itemIdx + 1}</td>
                      <td className="p-2 font-semibold text-slate-800">{texto}</td>
                      {LETRAS.map((l, contIdx) => {
                        const estado = evaluaciones[itemIdx][contIdx];
                        return (
                          <td key={l} className="p-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => rotarEstado(itemIdx, contIdx)}
                              className={`w-11 py-1.5 rounded-lg font-black text-[11px] border cursor-pointer transition ${ESTILO_CELDA[estado]}`}
                            >
                              {TEXTO_CELDA[estado]}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Observaciones */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide">
              4. Observaciones y Recomendaciones
            </h3>
            <textarea
              rows={4}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="El contratista deberá implementar las recomendaciones en forma inmediata..."
              className="w-full border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Firmas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Firma Asesor / Técnico HyS *
              </h3>
              <SignaturePad onSignatureChange={setFirmaAsesor} />
            </div>
            <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 space-y-2">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                Firma Responsable de Obra / Contratista
              </h3>
              <SignaturePad onSignatureChange={setFirmaResponsable} />
            </div>
          </div>

          <button
            onClick={handleEmitir}
            className="w-full py-4 px-4 rounded-xl font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-md bg-blue-700 hover:bg-blue-800 text-white active:scale-[0.98] transition-all cursor-pointer"
          >
            <FileDown className="w-5 h-5" />
            <span>Emitir Control de Contratistas (PDF)</span>
          </button>
        </div>
      )}
    </div>
  );
}
