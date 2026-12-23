// src/utils/qrEquipos.js
// Utilidades de QR para equipos: URL de la etiqueta, lectura del código escaneado
// y generación de la imagen del QR para imprimir/descargar.

import QRCode from 'qrcode';

// La etiqueta apunta a la app con ?equipo=CODIGO: si se escanea con la cámara del
// celular abre la PWA y el checklist; si se escanea dentro de la app también funciona.
export function construirUrlEquipo(codigo) {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://hys-turnero-app.vercel.app';
  return `${base}/?equipo=${encodeURIComponent(codigo)}`;
}

// Acepta una URL de etiqueta, un texto "HYS-EQUIPO:CODIGO" o directamente el código.
export function extraerCodigoEquipo(texto) {
  const crudo = String(texto || '').trim();
  if (!crudo) return '';
  try {
    const url = new URL(crudo);
    const porParam = url.searchParams.get('equipo');
    if (porParam) return porParam.trim().toUpperCase();
  } catch {
    /* no es URL */
  }
  const prefijo = crudo.match(/HYS-EQUIPO[:|]([A-Za-z0-9_-]+)/i);
  if (prefijo) return prefijo[1].toUpperCase();
  return crudo.toUpperCase();
}

export async function generarQrDataUrl(texto, opciones = {}) {
  return QRCode.toDataURL(texto, {
    width: 480,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#0B1F3A', light: '#FFFFFF' },
    ...opciones
  });
}
