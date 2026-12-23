# HyS Panel 🦺📋

> Panel de gestión para técnicos en Seguridad e Higiene Laboral · PWA offline para obra y planta

Aplicación web (PWA instalable) para relevar, documentar y respaldar las tareas de un profesional de Higiene y Seguridad en Argentina: legajo digital con vencimientos, planillas SRT, permisos diarios de trabajo, capacitaciones y análisis de riesgos, con generación de PDF y funcionamiento sin conexión.

---

## Secciones del panel

- **Inicio (Panel General):** 5 KPIs (documentación vigente, capacitaciones, desvíos abiertos, registros emitidos y vencimientos); gráfico de capacitaciones de los últimos 8 meses (con vista por tipo); próximos vencimientos; accesos rápidos.
- **Legajo digital:** obras/clientes con plantilla normativa por rubro (construcción, industria, minería) + legajo técnico personal; Gap Analysis de cumplimiento, estados de vigencia, alertas, adjuntos (PDF/foto) y resumen en PDF. Los registros emitidos se listan y los PTS se pueden volver a descargar.
- **Equipos QR:** inventario de equipos/activos por tipo (matafuego, tablero eléctrico, autoelevador, amoladora, eslinga, andamio y genérico) con etiqueta QR imprimible/descargable. El QR abre la app en el checklist del equipo (`?equipo=CODIGO`), y el escáner interno admite cámara en vivo, foto del QR o código manual.
- **Inspección en campo:** checklist ítem por ítem (Conforme / No conforme / N/A). Cada "No conforme" exige observación, foto del hallazgo (comprimida offline), responsable asignado, fecha límite y riesgo; al emitir se firma en pantalla y se genera automáticamente el desvío por cada hallazgo. Incluye historial y PDF de cada inspección.
- **Desvíos:** bandeja con estados (abierto → en verificación → cerrado), solución de mantenimiento con foto, verificación y cierre de HyS (o rechazo con motivo que reabre el desvío), reporte manual de observaciones y línea de tiempo por desvío.
- **Trazabilidad:** registro de auditoría con fecha, acción, tipo de registro, quién, origen y detalle expandible; incluye inspecciones, desvíos, equipos, PTS, planillas, capacitaciones, ATS y APR.
- **Inspecciones / Turnero:** 6 categorías críticas (altura, excavación, eléctrico/LOTO, espacios confinados, trabajo en caliente, izaje) con sub-tareas, marco normativo desplegable, guía técnica, checklist y PTS firmado en pantalla con PDF e historial.
- **Planillas y Permisos:**
  - Constancia de Visita HyS (26 ítems: 13 documentales + 13 de condiciones) con recomendaciones y doble firma.
  - Control de Contratistas (18 ítems × hasta 4 contratistas A–D; Res. SRT 35/98, 51/97, 319/99 y 61/23).
  - Permisos diarios de trabajo por categoría; en Altura activa la alerta de Res. SRT 61/23 desde 6 m.
  - Check pre-uso de herramientas.
- **Riesgos:** ATS (Análisis de Trabajo Seguro) y APR (Análisis de Riesgos con matriz probabilidad × consecuencia).
- **Capacitaciones:** 8 módulos (incluida Charla Operativa 5 min, Res. SRT 61/23) con temario, datos editables, lista de asistentes y constancia PDF conforme al Art. 10°, Inc. D, Ley 19.587.
- **Sincronización:** estado online/offline, resumen de datos locales y respaldo/restauración completa en JSON.
- **Asistente de campo:** guía por reglas, 100 % offline.
- **Perfil profesional:** nombre, título, matrícula, localidad, email y teléfono; se guarda en el dispositivo y se imprime en los encabezados de los PDF que lo usan.

## Tecnologías

- React 19 + Vite 8
- Tailwind CSS v4
- Lucide React
- jsPDF + jsPDF-AutoTable (PDF 100 % en el cliente)
- qrcode (generación de etiquetas QR) + qr-scanner (lectura por cámara/foto)
- PWA (service worker Network-First, manifest e instalación móvil)
- Persistencia en `localStorage` (sin backend)

## Instalación y uso

```bash
npm install
npm run dev        # desarrollo
npm run build      # build de producción en dist/
npm run preview    # previsualizar el build
npm run lint       # oxlint
```

## Datos y respaldo

Los datos quedan **en el navegador del dispositivo**:

| Clave en localStorage | Contenido |
|---|---|
| `hys_permisos_emitidos_v1` | PTS emitidos desde el Turnero |
| `hys_documentos_v1` | Visitas, contratistas, permisos diarios, capacitaciones, ATS, APR y checks |
| `hys_legajo_digital_v1` | Obras/clientes, legajo técnico y sus documentos |
| `hys_perfil_profesional_v1` | Perfil del profesional |
| `hys_equipos_v1` | Inventario de equipos y su código QR |
| `hys_inspecciones_v1` | Inspecciones de equipos (ítems, firma, resultado) |
| `hys_desvios_v1` | Desvíos y su ciclo (solución, verificación, cierre) con fotos |
| `hys_trazabilidad_v1` | Registro de auditoría (eventos) |

Desde **Sincronización** se puede exportar/importar un respaldo JSON de todo. No hay nube todavía: si se borran los datos del navegador, se pierde la información local. Las fotos de los desvíos se comprimen a JPEG (~900 px) para caber en `localStorage`; si el dispositivo se queda sin espacio, la app avisa y pide una foto más liviana o liberar espacio.

## Documentación y cumplimiento

La aplicación digitaliza formatos de trabajo y cita normativa (Ley 19.587, Dec. 911/96, Dec. 351/79, Res. SRT 61/23, 35/98, 51/97, 319/99, 503/14, 299/11, etc.). No cuenta con aval ni certificación de la SRT: la firma es electrónica con trazabilidad del dispositivo y el valor legal del documento depende de los procedimientos y la aceptación de cada cliente/ART.

## Estructura

```
src/
  App.jsx              Shell, navegación y modales
  components/          Vistas y formularios
  data/                Normativa, plantillas, capacitaciones y herramientas
  utils/               Almacenamiento local, backup y generadores de PDF
public/                Manifest, service worker e íconos
```

## Despliegue

Proyecto conectado a Vercel desde la rama `main` (build: `npm run build`, salida: `dist/`).
