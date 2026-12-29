// src/utils/persistencia.js
// Pide al navegador almacenamiento persistente para reducir el riesgo de que
// borre los datos locales por falta de espacio (no reemplaza al respaldo en la nube).

export async function pedirAlmacenamientoPersistente() {
  try {
    if (!navigator.storage?.persist) return false;
    const yaPersistente = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    if (yaPersistente) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
