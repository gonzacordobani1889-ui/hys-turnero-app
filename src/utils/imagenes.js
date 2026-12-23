// src/utils/imagenes.js
// Compresión de fotos de evidencia para guardarlas offline dentro de LocalStorage.
// Se redimensiona a un lado máximo y se exporta en JPEG para no agotar el espacio.

export async function comprimirImagen(file, { maxLado = 900, calidad = 0.65 } = {}) {
  if (!file) return null;
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error('No se pudo procesar la imagen.'));
    i.src = dataUrl;
  });

  const escala = Math.min(1, maxLado / Math.max(img.width || 1, img.height || 1));
  const ancho = Math.max(1, Math.round((img.width || 1) * escala));
  const alto = Math.max(1, Math.round((img.height || 1) * escala));

  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, ancho, alto);
  ctx.drawImage(img, 0, 0, ancho, alto);
  return canvas.toDataURL('image/jpeg', calidad);
}
