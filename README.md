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
- **Planillas (Fase A):** biblioteca de planillas oficiales y modelos con su base legal + **biblioteca normativa embebida** (19 normas con buscador, fichas, puntos clave y enlaces oficiales, sin necesidad de internet para consultar).
  - **Constancia de Visita HyS unificada** (26 ítems: 13 documentales + 13 de condiciones, cabecera completa y doble firma).
  - **Permiso de Trabajo Seguro Res. SRT 61/23** (modelo: verificaciones, EPP, actividades, riesgos, medidas, personal y firma).
  - **Listas de verificación oficiales del Anexo III Res. SRT 61/23:** Silletas (24 ítems), Andamios colgantes (32), Andamios fijos/móviles (27), PEMP (26), Trabajos en postes (20) y **Sistemas de arresto de caídas personales** (matriz de arnés anticaídas y cabo de vida × hasta 5 equipos, con MB/B/R/NC); con resultado Apto / Apto con observaciones / No apto / N/A y firmas. Con esto queda cubierto todo el Anexo III.
  - **Mediciones y excavaciones (modelos):** iluminación (Res. 84/12), ruido (85/12), evaluación ergonómica (886/15), puesta a tierra (900/15) y checklist de excavaciones (503/14); cada uno con su base legal, tablas de medición, conclusiones y firmas.
  - **Control de Contratistas** (18 ítems × hasta 4 contratistas A–D; Res. SRT 35/98, 51/97, 319/99 y 61/23), **permisos diarios** por categoría (Altura Res. 61/23 desde 6 m), **ATS/APR**, **check de herramientas** y **capacitación** siguen disponibles y se abren desde la biblioteca.
  - **Encabezado del emisor:** personal (nombre, título, matrícula con colegio y número, localidad) o empresa emisora (razón social, CUIT, logo/datos + profesional); **email y teléfono ocultos por defecto** (opt-in por planilla y por perfil).
- **Riesgos:** ATS (Análisis de Trabajo Seguro) y APR (Análisis de Riesgos con matriz probabilidad × consecuencia).
- **Capacitaciones:** 8 módulos (incluida Charla Operativa 5 min, Res. SRT 61/23) con temario, datos editables, lista de asistentes y constancia PDF conforme al Art. 10°, Inc. D, Ley 19.587.
- **Entrega de EPP:** catálogo de EPP, selección por trabajador, firma del trabajador, constancia PDF (Res. SRT 299/11), historial y Excel.
- **Exportaciones:** Excel (.xlsx) y PDF en Desvíos, Trazabilidad, Equipos/Inspecciones, Legajo y EPP; exportación completa a Excel desde Sincronización; respaldo JSON importable.
- **Sincronización:** estado online/offline, resumen de datos locales, **respaldo automático en la nube (Supabase)** con login por Google o email, restauración en dispositivo nuevo y respaldo manual JSON/Excel.
- **Asistente de campo:** guía por reglas, 100 % offline.
- **Perfil profesional:** nombre, título, matrícula (colegio/entidad + número), localidad, email y teléfono; opcionalmente empresa emisora (razón social, CUIT, domicilio). Se guarda en el dispositivo. **Email y teléfono no se imprimen en los PDF por defecto**: se activan con “Mostrar mi email y teléfono en los PDFs” o por planilla.

## Tecnologías

- React 19 + Vite 8
- Tailwind CSS v4
- Lucide React
- jsPDF + jsPDF-AutoTable (PDF 100 % en el cliente)
- qrcode (generación de etiquetas QR) + qr-scanner (lectura por cámara/foto)
- @supabase/supabase-js + Supabase Auth/Storage (respaldo automático en la nube)
- fflate (generación de archivos .xlsx en el cliente)
- PWA (service worker Network-First, manifest e instalación móvil)
- Persistencia local en `localStorage` + respaldo opcional en la nube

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
| `hys_epp_entregas_v1` | Constancias de entrega de EPP con firma |
| `hys_planilla_registros_v1` | Planillas completadas y firmadas (snapshot del esquema, respuestas, firmas y encabezado) |

Las fotos de los desvíos se comprimen a JPEG (~900 px) para caber en `localStorage`; si el dispositivo se queda sin espacio, la app avisa y pide una foto más liviana o liberar espacio.

## Módulo Planillas — estado

- **Fase A (implementada):** biblioteca legal + planillas oficiales/modelos + encabezado personal/empresa + PDFs con firmas. Funciona offline.
- **Guardado de planillas completadas (implementado):** al tocar “Generar PDF”, la planilla se guarda en `hys_planilla_registros_v1` (local) y **se incluye en el respaldo automático de la nube** (`respaldo.json`). Se puede volver a descargar desde **Planillas → Mis planillas**.
  - Si se corrió [`supabase/planillas.sql`](supabase/planillas.sql), además se guarda en la tabla `planilla_registros` y el PDF en el bucket `planillas-archivos`; “Mis planillas” mezcla lo local con lo que viene de la nube.
  - Si la tabla/bucket no existen todavía, el guardado en la nube se hace igual a través del respaldo automático (no se pierde la planilla).
- **Fase B (próxima):** constructor de planillas propias, duplicar oficiales y subir planillas en PDF/imagen a `planillas` + bucket.
- **Fase C (parcial):** el registro en `planilla_registros` y la reimpresión ya funcionan; faltan borradores, edición/enmienda y cola offline explícita.
- **Pendiente de la biblioteca:** completar textos completos/anexos de las normas que hoy tienen ficha + enlace oficial (Ley 19.587, Dec. 351/79, Dec. 911/96, etc.).
- **Planillas próximas:** RGRL (Res. 463/09), RAR (Res. 37/10) y Programa de Seguridad (Res. 51/97), que ya figuran como “próximamente” en la biblioteca.
- **Pendiente de alineación:** constancia de EPP al formulario obligatorio de la Res. SRT 299/11; mejoras de firma/temario en Capacitación y de firmas en Control de Contratistas.

## Respaldo en la nube (Supabase)

Objetivo: que no se pierdan los datos si se borra el navegador, se cambia de teléfono o se pierde el dispositivo. La app sigue funcionando **100 % offline**; la nube es el seguro.

1. **Configurar Supabase** (una vez): en **Storage → New bucket** crear el bucket privado `respaldos` (Public bucket desactivado) y luego correr [`supabase/setup.sql`](supabase/setup.sql) en el SQL Editor, que crea la política para que cada usuario solo acceda a su propia carpeta.
2. **Usuarios:** Authentication → Users → Add user (email + contraseña, con *Auto Confirm User*). Para Google: Authentication → Providers → Google (Client ID/Secret de Google Cloud) y agregar `https://<proyecto>.supabase.co/auth/v1/callback` como redirect URI en Google Cloud. Configurar Site URL y Redirect URLs en Authentication → URL Configuration.
3. **App:** en **Sincronización** iniciar sesión. El primer ingreso crea el respaldo inicial; después, cada cambio se sube automáticamente (debounce ~2,5 s, cola offline y reintento al volver la señal). En un dispositivo nuevo se inicia sesión y se elige **Restaurar desde la nube**.
4. **Seguridad:** la app usa la **publishable key** (`sb_publishable_...`), que es pública por diseño; la clave **secreta** (`sb_secret_...` / `service_role`) nunca va en el cliente. La privacidad la garantizan las políticas RLS del bucket.
5. **Variables opcionales:** `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (ver `.env.example`). Si no se definen, se usa la configuración pública por defecto del proyecto.

Si un dispositivo tiene datos propios y en la nube hay un respaldo de otro dispositivo, la app **no pisa nada**: pregunta si restaurar la nube o subir los datos locales. El respaldo manual (JSON/Excel) sigue disponible en Sincronización.

## Documentación y cumplimiento

La aplicación digitaliza formatos de trabajo y cita normativa (Ley 19.587, Dec. 911/96, Dec. 351/79, Res. SRT 61/23, 35/98, 51/97, 319/99, 503/14, 299/11, etc.). No cuenta con aval ni certificación de la SRT: la firma es electrónica con trazabilidad del dispositivo y el valor legal del documento depende de los procedimientos y la aceptación de cada cliente/ART.

## Estructura

```
src/
  App.jsx              Shell, navegación y modales
  components/          Vistas y formularios
  data/                Normativa, plantillas, capacitaciones y herramientas
  utils/               Almacenamiento local, backup, nube (Supabase) y generadores de PDF/Excel
public/                Manifest, service worker e íconos
supabase/              SQL de configuración (respaldo y tablas/bucket de Planillas)
docs/                  Diseño del módulo Planillas y fotos de referencia locales (ignoradas por git)
```

## Despliegue

Proyecto conectado a Vercel desde la rama `main` (build: `npm run build`, salida: `dist/`).
