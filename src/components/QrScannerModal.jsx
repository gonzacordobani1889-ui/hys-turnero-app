// src/components/QrScannerModal.jsx
// Escaneo de QR de equipos: cámara en vivo (qr-scanner) + código manual + foto.
// Devuelve el texto crudo escaneado; el padre lo normaliza con extraerCodigoEquipo.

import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { X, Camera, ImagePlus, Keyboard, ScanLine, AlertTriangle } from 'lucide-react';

export default function QrScannerModal({ onClose, onDetected }) {
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const fileRef = useRef(null);
  const detectadoRef = useRef(false);
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const [estadoCamara, setEstadoCamara] = useState('iniciando'); // iniciando | activa | error
  const [errorCamara, setErrorCamara] = useState('');
  const [codigoManual, setCodigoManual] = useState('');
  const [errorFoto, setErrorFoto] = useState('');
  const [leyendoFoto, setLeyendoFoto] = useState(false);

  const entregar = (texto) => {
    if (!texto || detectadoRef.current) return;
    detectadoRef.current = true;
    try {
      scannerRef.current?.stop();
    } catch {
      /* noop */
    }
    onDetectedRef.current?.(String(texto));
  };

  useEffect(() => {
    let activo = true;
    const iniciar = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Este navegador no permite usar la cámara.');
        }
        const hayCamara = await QrScanner.hasCamera();
        if (!hayCamara) throw new Error('No se detectó una cámara en este dispositivo.');
        if (!videoRef.current || !activo) return;
        const scanner = new QrScanner(
          videoRef.current,
          (result) => {
            const texto = typeof result === 'string' ? result : result?.data;
            if (texto) entregar(texto);
          },
          {
            preferredCamera: 'environment',
            highlightScanRegion: true,
            highlightCodeOutline: true,
            maxScansPerSecond: 8,
            returnDetailedScanResult: true,
            onDecodeError: () => {}
          }
        );
        scannerRef.current = scanner;
        await scanner.start();
        if (activo) setEstadoCamara('activa');
      } catch (err) {
        if (!activo) return;
        setEstadoCamara('error');
        setErrorCamara(
          err?.name === 'NotAllowedError'
            ? 'Permiso de cámara denegado. Habilitalo en el navegador o cargá el código manual.'
            : err?.message || 'No se pudo iniciar la cámara. Cargá el código manual.'
        );
      }
    };
    iniciar();
    return () => {
      activo = false;
      try {
        scannerRef.current?.stop();
        scannerRef.current?.destroy();
      } catch {
        /* noop */
      }
      scannerRef.current = null;
    };
  }, []);

  const handleFoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorFoto('');
    setLeyendoFoto(true);
    try {
      const resultado = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
      const texto = typeof resultado === 'string' ? resultado : resultado?.data;
      if (!texto) throw new Error('sin datos');
      entregar(texto);
    } catch {
      setErrorFoto('No se encontró un QR legible en la imagen. Probá con una foto más nítida y completa.');
    } finally {
      setLeyendoFoto(false);
    }
  };

  const manejarManual = (e) => {
    e.preventDefault();
    const valor = codigoManual.trim();
    if (!valor) return;
    entregar(valor);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-xl">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm uppercase tracking-wide">Escanear QR del equipo</h3>
              <p className="text-[11px] text-slate-300">Se abre el checklist del equipo al instante</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-300 hover:text-white cursor-pointer" aria-label="Cerrar escáner">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Cámara en vivo */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
            {estadoCamara !== 'activa' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 gap-2 bg-slate-950/80">
                {estadoCamara === 'iniciando' ? (
                  <>
                    <Camera className="w-7 h-7 text-slate-300 animate-pulse" />
                    <p className="text-xs font-semibold text-slate-300">Iniciando cámara…</p>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-7 h-7 text-amber-400" />
                    <p className="text-xs font-semibold text-slate-200 max-w-[260px] leading-relaxed">{errorCamara}</p>
                  </>
                )}
              </div>
            )}
            {estadoCamara === 'activa' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-44 h-44 border-2 border-white/80 rounded-2xl shadow-[0_0_0_9999px_rgba(2,6,23,0.35)]" />
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Apuntá la cámara al QR de la etiqueta del equipo. También podés <strong>escanear una foto</strong> del QR o
            escribir el <strong>código</strong> (ej: EQ-001).
          </p>

          {/* Código manual */}
          <form onSubmit={manejarManual} className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5 text-slate-500" />
              Código del equipo
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={codigoManual}
                onChange={(e) => setCodigoManual(e.target.value)}
                placeholder="Ej: EQ-001"
                autoCapitalize="characters"
                autoComplete="off"
                className="flex-1 border border-slate-300 rounded-xl px-3 py-2.5 text-sm uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!codigoManual.trim()}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl cursor-pointer transition"
              >
                Abrir checklist
              </button>
            </div>
          </form>

          {/* QR desde foto */}
          <div className="border-t border-slate-100 pt-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFoto}
              className="hidden"
              aria-label="Escanear QR desde una foto"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={leyendoFoto}
              className="w-full flex items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-2.5 rounded-xl cursor-pointer transition"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{leyendoFoto ? 'Leyendo la imagen…' : 'Escanear QR desde una foto'}</span>
            </button>
            {errorFoto && <p className="text-[11px] text-rose-600 font-semibold mt-2">{errorFoto}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
