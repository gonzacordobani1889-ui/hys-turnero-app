// src/data/epp.js
// Catálogo de Elementos de Protección Personal para la constancia de entrega
// (Res. SRT 299/11 — entrega y registro de EPP con firma del trabajador).

export const EPP_ITEMS = [
  { id: 'casco', categoria: 'Cabeza', nombre: 'Casco de seguridad', norma: 'IRAM 3620 · Res. SRT 299/11' },
  { id: 'anteojos', categoria: 'Ojos y cara', nombre: 'Anteojos / antiparras de seguridad', norma: 'IRAM 3630' },
  { id: 'careta', categoria: 'Ojos y cara', nombre: 'Careta facial / máscara de soldar', norma: 'IRAM 3630 · IRAM 3698' },
  { id: 'auditiva', categoria: 'Auditiva', nombre: 'Protección auditiva (tapones u orejeras)', norma: 'IRAM 4060 · IRAM 4120' },
  { id: 'respiratoria', categoria: 'Respiratoria', nombre: 'Protección respiratoria (según contaminante)', norma: 'Res. SRT 299/11' },
  { id: 'guantes', categoria: 'Manos', nombre: 'Guantes de seguridad para la tarea', norma: 'Res. SRT 299/11' },
  { id: 'calzado', categoria: 'Pies', nombre: 'Calzado de seguridad', norma: 'IRAM 3610' },
  { id: 'chaleco', categoria: 'Cuerpo', nombre: 'Chaleco / ropa de alta visibilidad', norma: 'IRAM 3865' },
  { id: 'arnes', categoria: 'Altura', nombre: 'Arnés integral con cabo doble en Y', norma: 'IRAM 3622-1 · Res. SRT 61/23' },
  { id: 'polainas', categoria: 'Cuerpo', nombre: 'Delantal, polainas o guantes de descarne', norma: 'Res. SRT 299/11' }
];

export const CATEGORIAS_EPP = [...new Set(EPP_ITEMS.map((i) => i.categoria))];
