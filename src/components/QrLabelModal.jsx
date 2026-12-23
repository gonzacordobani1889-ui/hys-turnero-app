// src/components/QrLabelModal.jsx
// Etiqueta QR imprimible para pegar en el equipo. El QR abre la app con el
// checklist del equipo (?equipo=CODIGO) y también se lee desde el escáner interno.

import React, { useEffect, useState } from 'react';
import { X, Printer, Download, QrCode, AlertTriangle } from 'lucide-react';
import { construirUrlEquipo, generarQrDataUrl } from '../utils/qrEquipos';
import { nombreTipoEquipo } from '../data/equipos';

const escaparHtml = (texto) =>
  String(texto || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export default function QrLabelModal({ equipo, onClose }) {
  const [qr, setQr] = useState('');
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    let activo = true;
    const urlEquipo = construirUrlEquipo(equipo.codigo);
    setUrl(urlEquipo);
    generarQrDataUrl(urlEquipo)
      .then((dataUrl) => {
        if (activo) setQr(dataUrl);
      })
      .catch(() => {
        if (activo) setError('No se pudo generar el QR. Reintentá.');
      });
    return () => {
      activo = false;
    };
  }, [equipo]);

  const imprimir = () => {
    if (!qr) return;
    const tipo = nombreTipoEquipo(equipo.tipo);
    const w = window.open('', '_blank', 'width=520,height=420');
    if (!w) {
      window.alert('Permití las ventanas emergentes para imprimir la etiqueta, o descargá el PNG.');
      return;
    }
    w.document.write(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>QR ${escaparHtml(equipo.codigo)}</title>
<style>
  @page { size: 70mm 50mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; }
  body { width: 70mm; height: 50mm; padding: 3mm; }
  .etiqueta { width: 100%; height: 100%; border: 0.6mm solid #0B1F3A; border-radius: 2mm; padding: 2.5mm; display: flex; gap: 2.5mm; align-items: center; background: #fff; }
  .qr { width: 31mm; height: 31mm; flex: 0 0 31mm; }
  .qr img { width: 31mm; height: 31mm; display: block; }
  .texto { flex: 1; min-width: 0; color: #0B1F3A; }
  .marca { font-size: 7pt; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: #2563EB; }
  .codigo { font-size: 13pt; font-weight: 900; line-height: 1.1; margin-top: .6mm; }
  .nombre { font-size: 8pt; font-weight: 700; line-height: 1.15; margin-top: 1mm; }
  .tipo { font-size: 6.6pt; color: #475569; margin-top: .8mm; line-height: 1.2; }
  .pie { font-size: 6pt; color: #64748B; margin-top: 1.2mm; }
</style>
</head>
<body>
  <div class="etiqueta">
    <div class="qr"><img src="${qr}" alt="QR ${escaparHtml(equipo.codigo)}" /></div>
    <div class="texto">
      <div class="marca">HyS Panel · Inspección</div>
      <div class="codigo">${escaparHtml(equipo.codigo)}</div>
      <div class="nombre">${escaparHtml(equipo.nombre)}</div>
      <div class="tipo">${escaparHtml(tipo)}${equipo.ubicacion ? ` · ${escaparHtml(equipo.ubicacion)}` : ''}</div>
      <div class="pie">Escaneá para abrir el checklist</div>
    </div>
  </div>
</body>
</html>`);
    w.document.close();
    w.focus();
    setTimeout(() => {
      try {
        w.print();
      } catch {
        /* noop */
      }
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-xl">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm uppercase tracking-wide">Etiqueta QR del equipo</h3>
              <p className="text-[11px] text-slate-300">{equipo.codigo} · {equipo.nombre}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-300 hover:text-white cursor-pointer" aria-label="Cerrar etiqueta QR">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-col items-center gap-3 bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-5">
            {error ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                <AlertTriangle className="w-4 h-4" /> {error}
              </div>
            ) : qr ? (
              <img src={qr} alt={`QR ${equipo.codigo}`} className="w-52 h-52 rounded-xl bg-white border border-slate-200 p-2" />
            ) : (
              <div className="w-52 h-52 rounded-xl bg-slate-100 animate-pulse" />
            )}
            <div className="text-center">
              <div className="font-mono font-black text-slate-900">{equipo.codigo}</div>
              <div className="text-xs font-bold text-slate-700">{equipo.nombre}</div>
              <div className="text-[11px] text-slate-500">
                {nombreTipoEquipo(equipo.tipo)}{equipo.ubicacion ? ` · ${equipo.ubicacion}` : ''}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Pegá esta etiqueta en el equipo. Al escanearla con la cámara del celular se abre la app en el checklist
            del equipo; también funciona desde el botón <strong>Escanear QR</strong> dentro de la app.
          </p>
          {url && (
            <div className="text-[10px] font-mono text-slate-400 break-all bg-slate-50 rounded-lg px-2.5 py-2 border border-slate-200">
              {url}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={imprimir}
              disabled={!qr}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-xs font-black px-4 py-3 rounded-xl cursor-pointer transition"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir etiqueta</span>
            </button>
            {qr && (
              <a
                href={qr}
                download={`QR_${equipo.codigo}.png`}
                className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold px-4 py-3 rounded-xl cursor-pointer transition"
              >
                <Download className="w-4 h-4" />
                <span>Descargar PNG</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
