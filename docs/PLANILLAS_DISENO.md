# Módulo “Planillas” — diseño funcional y técnico

> Propuesta de diseño + estado de implementación.
> Fecha: diciembre 2026 · App: HyS Panel

## Estado de implementación (Fase A — diciembre 2026)

**Implementado (Fase A):**
- Sección **Planillas** en el menú, con pestañas *Biblioteca de planillas*, *Normativa (19)* y *Mis planillas* (próximamente).
- Biblioteca normativa embebida (19 normas; buscador, etiquetas, fichas, puntos clave, extractos donde ya se cargaron y enlaces oficiales). Funciona sin internet para consultar.
- Motor de plantillas (`PlanillaRunner` + `generarPlanillaPDF`): campos generales, checklists de 2–4 opciones, grupos de casillas (EPP/riesgos), textareas, tablas, firmas táctiles múltiples, PDF con paginación, encabezado personal/empresa y base legal.
- Plantillas: Constancia de Visita unificada (26 ítems), Permiso de Trabajo Seguro Res. 61/23 (modelo) y checklists oficiales del Anexo III: Silletas (24), Andamios colgantes (32), Andamios fijos/móviles (27), PEMP (26), Trabajos en postes (20) y **Sistemas de arresto de caídas personales** (matriz de puntos de control del arnés anticaídas y del cabo de vida × hasta 5 equipos, MB/B/R/NC).
- **Mediciones y excavaciones (modelos):** iluminación (84/12), ruido (85/12), evaluación ergonómica (886/15), puesta a tierra (900/15) y checklist de excavaciones (503/14).
- Privacidad: email y teléfono **ocultos por defecto** en todos los PDF; opt-in por perfil y por planilla; empresa emisora opcional; aclaración automática de firma del profesional.
- **Guardado de planillas completadas:** al emitir se guarda en `hys_planilla_registros_v1` (local), se incluye en el respaldo automático de la nube y se intenta guardar en `planilla_registros` + PDF en `planillas-archivos`. “Mis planillas” lista las guardadas (local + nube) y permite volver a descargar el PDF con el mismo código y encabezado.
- SQL de Supabase para `normas`, `planillas`, `planilla_registros` y bucket `planillas-archivos` (`supabase/planillas.sql`).
- Las planillas/permisos existentes (control de contratistas, permisos diarios, ATS/APR, check de herramientas, capacitación) siguen disponibles desde la biblioteca.

**Pendiente (próximas fases):**
- Fase B: constructor de planillas propias, duplicar oficiales, subir PDF/imagen, guardar en `planillas` + bucket.
- Fase C (parcial): registros en `planilla_registros` e historial implementados; faltan borradores, edición/enmienda y cola offline explícita.
- Textos completos/anexos de las normas que hoy tienen ficha + enlace oficial (Ley 19.587, Dec. 351/79, Dec. 911/96, etc.); tabla `normas` creada pero el seed/lectura desde Supabase queda para la Fase B.
- Planillas próximas: RGRL (463/09), RAR (37/10) y Programa de Seguridad (51/97).
- Alineación del módulo EPP al formulario obligatorio de la Res. SRT 299/11.
- Mejoras de Capacitación (temario editable, firma por participante) y Control de Contratistas (firmas de contratistas y responsable de obra).

## 1. Objetivo

Que cada técnico o licenciado en Higiene y Seguridad pueda, desde la app:

1. **Elegir una planilla base** construida sobre la normativa argentina (resoluciones, decretos, leyes), ya cargada en la app.
2. **Crear su propia planilla** con un constructor simple (secciones, campos, listas de verificación, firmas, fotos).
3. **Subir una planilla propia** que ya use (PDF/imagen) para tenerla en su biblioteca y usarla/imprimirla.
4. **Completarla en la obra/establecimiento** que le toque asistir, firmar en pantalla, generar el PDF y **guardar el registro en la base de datos**.
5. Que el encabezado de cada planilla muestre **sus datos profesionales** (nombre, título, matrícula, colegio, localidad, email, teléfono) o los de **su empresa emisora** (razón social, CUIT, logo) + el profesional responsable.

La biblioteca de **normas** también vive en la app y en la base, para no tener que salir a buscarlas en internet.

## 2. Principios de diseño

1. **Base legal primero:** toda planilla declara sobre qué norma se apoya. Si la norma fija un formulario, se replica; si no lo fija, se diseña con los mínimos legales y se marca como “modelo de gestión”.
2. **Oficial ≠ propia:** las planillas oficiales (anexos de resoluciones) son de solo lectura y no se modifican. El técnico puede **duplicarlas** para adaptarlas; la copia se marca “adaptación de…”, nunca como oficial.
3. **El profesional es el responsable:** la app no reemplaza el criterio profesional ni el aval de la ART/SRT.
4. **Offline-first:** las planillas oficiales y la normativa deben poder usarse sin señal; la nube sincroniza.
5. **Privacidad:** planillas propias y registros son privados de cada usuario (RLS); nunca se comparten registros por defecto.
6. **Trazabilidad:** cada registro guarda quién, cuándo, dónde, plantilla y versión usada, firmas y un código único.

## 3. Conceptos

| Concepto | Qué es |
|---|---|
| **Norma** | Ley, decreto o resolución (con sus anexos) en la biblioteca legal. |
| **Plantilla oficial** | Formulario definido por una norma o anexo (ej.: Res. SRT 61/23 Anexo III). Solo lectura. |
| **Planilla propia** | Plantilla creada por el técnico con el constructor. Privada. |
| **Planilla subida** | Archivo PDF/imagen de una planilla que el técnico ya usa. No editable digitalmente en v1. |
| **Registro** | Una planilla completada para una empresa/obra, en una fecha, con firmas. Es la evidencia. |
| **Emisor** | Quien emite la planilla: el profesional (personal) o su empresa/servicio (empresa). Va en el encabezado. |
| **Empresa / establecimiento** | El cliente/obra que se inspecciona. Va en el cuerpo del formulario. |

**Importante:** no confundir **emisor** (encabezado) con **empresa inspeccionada** (cuerpo). En las fotos se ve claro: el encabezado dice *María Florencia Vaché / SHYMA*, y el cuerpo dice *Empresa / Razón social* del cliente.

## 4. Fundamento legal: cómo se arman las planillas

No hay una única resolución que cree “todas las planillas”. Se arman a partir de la obligación que exige el registro:

| Norma | Qué regula | Planilla / registro que deriva |
|---|---|---|
| **Ley 19.587** + **Dec. 351/79** | Marco general de HyS; obligaciones del empleador | Capacitación (Art. 10°, Inc. D), EPP, mediciones, registros internos |
| **Dec. 911/96** + **Res. SRT 231/96** | HyS en construcción; legajo técnico de obra | Legajo técnico, constancias, registros de obra |
| **Res. SRT 51/97** | Programa de Seguridad; mecanismo de visitas | Programa de Seguridad; **constancias de visita** (contenido mínimo: identificación del establecimiento, fecha, tareas, actividades, objetivos y plazos, firma del técnico y representante del empleador) |
| **Res. SRT 35/98** | Programa de Seguridad Único en obras con varios contratistas | Coordinación documental de contratistas |
| **Res. SRT 319/99** | Servicio de HyS obligatorio para comitentes/contratistas principales; obras repetitivas o de corta duración | Programas, coordinación, gestión de obras |
| **Res. SRT 61/23** | Trabajo en altura | **Anexo I:** Medidas de Seguridad en Altura → Permiso de Trabajo Seguro. **Anexo II:** glosario. **Anexo III:** planillas oficiales de verificación de **silletas, andamios fijos/móviles, andamios colgantes, PEMP, sistemas de arresto de caídas y trabajos en postes**. Se incorporan al legajo técnico |
| **Res. SRT 299/11** | Provisión de EPP | Formulario **obligatorio** “Constancia de Entrega de Ropa de Trabajo y EPP” (uno por trabajador; campos definidos en su instructivo) |
| **Res. SRT 503/14** | Excavaciones | Planillas de control de excavación |
| **Res. SRT 84/12, 85/12, 886/15, 900/15** | Iluminación, ruido, ergonomía, puesta a tierra | Protocolos y planillas de medición |
| **Res. SRT 37/10** y **463/09** / **529/09** | RAR y RGRL | Relevamientos de riesgos |

Fuentes oficiales: [Res. 61/23](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-61-2023-394625/texto) · [Res. 51/97](https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/44588/norma.htm) · [Res. 35/98](https://servicios.infoleg.gob.ar/infolegInternet/anexos/50000-54999/50188/norma.htm) · [Res. 319/99](https://servicios.infoleg.gob.ar/infolegInternet/anexos/55000-59999/59941/norma.htm) · [Res. 299/11](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-299-2011-180669/texto) · [Res. 503/14](https://www.argentina.gob.ar/normativa/nacional/resoluci%c3%b3n-503-2014-227747/texto) · [Res. 85/12](https://www.argentina.gob.ar/normativa/nacional/norma-193617/texto) · [Res. 886/15](https://www.argentina.gob.ar/normativa/nacional/norma-246272/texto) · [Res. 900/15](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-900-2015-246348/texto) · [Res. 37/10](https://www.argentina.gob.ar/normativa/nacional/resoluci%c3%b3n-37-2010-163171/texto).

**Cómo lo hacen en la práctica:** (1) identifican la obligación/registro que pide la norma, la ART o el cliente; (2) si hay formulario oficial, lo replican; (3) si no, lo diseñan con los mínimos (quién, cuándo, dónde, qué, resultado, controles, responsable, firmas, base legal, trazabilidad); (4) suman requisitos de ART/cliente; (5) versionan y aprueban la planilla; (6) citan la norma en el pie.

## 5. Encabezado: datos del emisor

**Perfil del profesional (una vez por usuario):**
- Nombre y apellido · Título · **Matrícula: entidad/colegio + número** (ej.: CPHSSO L2-11029-9) · Localidad · Provincia · Email · Teléfono.
- Opcional: imagen de firma del profesional y logo.
- Opcional: **empresa emisora** (razón social, CUIT, domicilio, localidad, teléfono, logo) para quienes trabajan bajo una consultora/servicio.

**Modo de encabezado por planilla/registro:**
- **Personal:** nombre + título + **matrícula (colegio/entidad + número)** + localidad (y firma/logo si tiene). **Email y teléfono: NO se imprimen por defecto** (se activan opcionalmente por planilla/registro; ver §12).
- **Empresa:** razón social + CUIT + domicilio + logo, y debajo el profesional responsable (nombre, matrícula, localidad). El contacto de la empresa (email/teléfono) también es opcional.

Antes de emitir un PDF se muestra una **vista previa del encabezado** con exactamente los datos que se van a imprimir.

Al **finalizar un registro** se guarda una copia del encabezado usado (snapshot): si mañana se cambia la matrícula/empresa, los registros anteriores no se alteran.

En el **cuerpo** de la planilla van los datos del cliente: razón social, CUIT, domicilio, localidad, provincia, teléfono, obra, sector, fecha, hora, etc.

## 6. Constructor de planillas (planillas propias)

**Estructura de una plantilla:**
1. **Datos generales** (config): nombre, descripción, categoría, etiquetas, base legal (normas), modo de encabezado, orientación (vertical/horizontal), versión.
2. **Secciones** con campos. Tipos de campo:
   - Texto corto / texto largo / número / fecha / hora.
   - Selección (una opción) / opciones múltiples / casilla (sí/no).
   - **Lista de verificación:** ítems con opciones configurables (ej.: *Cumple / No cumple / N/A*; *Apto / Apto con observaciones / No apto / N/A*), observación por ítem opcional, referencia legal por ítem opcional.
   - **Tabla:** filas/columnas (ej.: personal involucrado: apellido y nombre, DNI, firma; contratistas A–D).
   - **Firmas:** 1 o varias (etiqueta, quién firma, obligatoria o no).
   - **Foto** (evidencia) y **archivo adjunto**.
   - **Texto legal / nota** fija y **observaciones**.
3. **Reglas:** campo obligatorio, valor por defecto, ancho (1/2/3 columnas), ayuda. (Condicional “si X mostrar Y” para fase 2.)
4. **Vista previa y PDF** generado por la app.
5. **Validaciones:** no se finaliza si faltan campos obligatorios, ítems sin responder o firmas requeridas.
6. **Versiones:** editar una plantilla crea una nueva versión; los registros guardan la versión y el esquema usado.
7. **Duplicar:** cualquier planilla oficial o propia se puede duplicar para adaptarla. Las copias de oficiales se marcan como *adaptación*, no oficiales.

**UX recomendada:** crear/editar en PC o tablet; completar en el celular. El constructor se organiza en pasos: *Datos → Secciones y campos → Firmas → Vista previa*.

## 7. Planillas base (biblioteca oficial de la app)

**Primera tanda:**
1. **Constancia de Visita HyS (unificada):** 26 ítems (13 documentación + 13 condiciones), cabecera completa (empresa, CUIT, domicilio, localidad, provincia, teléfono, fecha), Cumple / No cumple / N/A, recomendaciones, doble firma (empresa + HyS). Unifica las versiones de Felipe y María Vaché, que comparten los 26 ítems. *Base: modelo de gestión apoyado en Ley 19.587, Dec. 911/96 y Res. SRT 51/97 (constancias de visita).*
2. **Capacitación en HyS (Art. 10°, Inc. D, Ley 19.587):** razón social, dirección, fecha, duración, método utilizado, texto legal, temario, participantes (nombre, DNI, firma). *Mejoras: temario editable + firma por participante.*
3. **Control de Contratistas (18 ítems × A–D):** Res. SRT 35/98, 51/97, 319/99 y 61/23. *Mejoras: firmas de contratistas A–D + técnico/asesor HyS + responsable de obra; datos de revisión.*
4. **Permiso de Trabajo Seguro Res. SRT 61/23 (Anexo I):** empresa, dirección, fecha, tipo de trabajo, horario; verificaciones “Sí/No/N/A” (9); EPP (14); actividades; riesgos (16); medidas preventivas; personal involucrado (apellido/nombre, DNI, firma, hasta 9); firma responsable. *Réplica del formato oficial, sin logotipos de terceros.*
5. **Listas de verificación Anexo III Res. SRT 61/23:** **Silletes (24 ítems)**, **Andamios colgantes (32 ítems)**, **Andamios fijos/móviles**, **PEMP**, **Sistemas de arresto de caídas personales**, **Trabajos en postes**. Cabecera (razón social, CUIT, domicilio, fecha, localidad, provincia), identificación del equipo, resultado de inspección visual (Apto / Apto con observaciones / No apto), columnas Apto / Apto c/Obs / No Apto / N/A, observaciones, firmas responsable operativo del empleador + servicio de HyS. **Textos tomados de la norma, no de las fotos.**
6. **Constancia de Entrega de Ropa de Trabajo y EPP (Res. SRT 299/11):** formulario obligatorio con campos del instructivo: razón social, CUIT, domicilio, localidad, CP, provincia; trabajador (nombre, DNI, puesto/s); EPP requerido por puesto; producto, tipo/modelo, marca, certificación SÍ/NO, cantidad, fecha de entrega; firma del trabajador; observaciones. **Hay que rehacer el módulo actual de EPP para cubrir estos campos.**

**Ya existentes** (pasan a la biblioteca cuando migremos al motor): permisos diarios de las 6 categorías, ATS, APR, check de herramientas, inspecciones QR, PTS del turnero.

**Fase posterior:** protocolos de medición (iluminación 84/12, ruido 85/12, ergonomía 886/15, PAT 900/15), excavaciones 503/14, RGRL/RAR, programa de seguridad, aviso de obra, plan de evacuación, investigación de incidentes.

## 8. Subir planillas (archivos)

- Formatos: **PDF, JPG/PNG** (DOCX no se puede previsualizar bien en el navegador; se puede permitir solo como descarga, o pedir PDF).
- Límite sugerido: 10 MB por archivo; bucket privado por usuario.
- Metadata: nombre, categoría, base legal (opcional), versión, notas.
- Se puede ver, descargar e imprimir desde la app. **No se vuelve editable automáticamente.**
- Si el técnico quiere una versión editable, la crea con el constructor (o duplica una base y la adapta).
- Planillas de terceros/cliente: el técnico declara que tiene derecho a usarlas; no se publican en la biblioteca común.

## 9. Registros: usar una planilla en el trabajo

1. El técnico elige una planilla de la biblioteca o de “Mis planillas”.
2. Crea un **registro** para una empresa/obra/fecha (puede elegir una obra del legajo o escribirla).
3. Completa campos, listas, observaciones, fotos y firmas (en pantalla o marcando “firma en papel”).
4. Al **finalizar**: valida, genera **PDF** con encabezado del emisor, base legal, código único, fecha/hora y firmas; guarda el registro en la base con una **copia del esquema usado**.
5. El registro finalizado es **inmutable**; si hay que corregir, se crea una **enmienda/versión** (queda trazabilidad). Se puede reimprimir el PDF.
6. **Borrador:** se puede guardar antes de finalizar (útil si se corta la batería/señal).
7. **Offline:** los borradores y registros se guardan localmente y se sincronizan al volver la señal; las planillas oficiales y las normas están cacheables localmente. Subir archivos y compartir requiere conexión.

## 10. Biblioteca normativa

- **Contenido:** Ley 19.587; Dec. 351/79; Dec. 911/96; Res. SRT 231/96, 51/97, 35/98, 319/99, 552/01, 3.194/14, 61/23 (Anexo I, II y III), 299/11 (formulario e instructivo), 503/14, 84/12, 85/12, 886/15, 900/15, 37/10, 463/09 y 529/09.
- **Campos:** código, tipo, organismo, título, resumen, fecha, estado (vigente/modificada/derogada), etiquetas (altura, EPP, construcción, mediciones…), **texto/artículos y anexos**, URL oficial, fecha de última verificación.
- **Uso:** buscador; filtros por etiqueta; desde el constructor se elige la base legal y se muestra la referencia; el PDF imprime las normas citadas.
- **Offline:** se cachea localmente para usar sin internet.
- **Curación:** contenido de solo lectura para usuarios; lo actualiza el administrador (versionado y fecha de verificación). La app muestra: *“Fuente oficial: … · verificar vigencia · no constituye asesoramiento legal.”*
- **Límite:** incluir textos completos y anexos requiere transcripción/revisión; las normas cambian. Se marcará “vigente al [fecha]” y enlace oficial.

## 11. Arquitectura de datos (Supabase)

**Tablas (esquema tentativo):**

```sql
-- Biblioteca legal (lectura pública para usuarios autenticados; escritura solo admin)
create table public.normas (
  id text primary key,                 -- ej. 'res-srt-61-23'
  codigo text not null,                -- 'Res. SRT 61/23'
  tipo text, organismo text, titulo text, resumen text,
  anio int, estado text default 'vigente',
  etiquetas text[] default '{}',
  contenido text,                      -- texto/artículos/anexos (markdown)
  url_oficial text,
  verificado_en date,
  actualizado_en timestamptz default now()
);

-- Plantillas propias / copias / archivos subidos
create table public.planillas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  descripcion text,
  categoria text,
  origen text not null default 'propia',   -- 'propia' | 'copia' | 'archivo'
  base_oficial text,                        -- id de la plantilla oficial de origen (si es copia)
  base_legal text[] default '{}',           -- ids de normas
  schema jsonb,                             -- definición del constructor
  encabezado jsonb,                         -- modo personal/empresa + override
  archivo_path text,                        -- si es archivo subido
  archivo_nombre text, archivo_mime text, archivo_bytes bigint,
  version int not null default 1,
  creado_en timestamptz default now(),
  actualizado_en timestamptz default now()
);

-- Registros completados (evidencia)
create table public.planilla_registros (
  id uuid primary key default gen_random_uuid(),
  planilla_id uuid references public.planillas(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  planilla_nombre text not null,
  planilla_version int,
  schema_snapshot jsonb not null,    -- copia del esquema usado
  encabezado_snapshot jsonb,         -- datos del emisor al finalizar
  data jsonb not null default '{}',  -- respuestas, firmas (data URLs), fotos
  empresa text, obra text, fecha date,
  estado text not null default 'borrador',  -- 'borrador' | 'finalizado'
  codigo text unique,
  creado_en timestamptz default now(),
  finalizado_en timestamptz
);
```

**RLS:** `normas`: select para `authenticated` (sin escritura de clientes). `planillas` y `planilla_registros`: cada usuario solo sus filas (`user_id = auth.uid()`). Si luego se comparten planillas con un equipo/empresa, se agrega `organizacion_id` y políticas por membresía; no se comparten registros por defecto.

**Storage:** bucket privado `planillas-archivos` para PDFs/imágenes subidos, con carpetas por `user_id` y políticas equivalentes. Las plantillas oficiales van **en código** (versionadas con la app) para que funcionen offline y no dependan de la base.

**Local + nube:** las oficiales y la normativa se cachean localmente; “Mis planillas” y los registros se guardan localmente y se sincronizan con Supabase (la app ya tiene login y respaldo automático). Se puede reutilizar el patrón de cola offline del respaldo.

## 12. Roles, privacidad y cumplimiento

### 12.1 Datos de contacto en el encabezado (email y teléfono)

Un PDF de planilla circula: lo recibe la empresa, la ART, el contratista, los trabajadores, a veces se reenvía por mail o se imprime. Una vez que sale de la app no hay control. Criterio:

- **Por defecto el encabezado NO imprime email ni teléfono.** Imprime: nombre, título, matrícula (colegio/entidad + número) y localidad. La matrícula y el título son credenciales profesionales y habitualmente se esperan en este tipo de documento; el email/teléfono es dato de contacto personal y no lo exige la normativa de las planillas revisadas (Res. 51/97, 61/23, 299/11).
- **Contacto opt-in:** en el perfil hay un interruptor *“Mostrar email y teléfono en los PDF”* (apagado por defecto) y además, por planilla/registro, se puede activar o desactivar. Si se activa, la vista previa lo advierte: *“Este PDF incluirá tu email/teléfono”*. El usuario puede dejarlo apagado para un cliente puntual.
- **Modo empresa:** el contacto corporativo (email/teléfono de la empresa) también es opt-in; el CUIT y el domicilio sí forman parte de la identificación habitual de la empresa emisora.
- **Plantillas compartidas/comunitarias:** nunca llevan contacto personal del autor; solo los campos de identificación profesional.
- Los datos de contacto quedan guardados en el perfil privado del usuario (RLS) y en el respaldo de su cuenta; no se publican en la biblioteca.
- **Hoy en la app** el perfil imprime email/teléfono en el encabezado si están cargados. Al implementar esto se cambia a opt-in (apagado por defecto), tanto en las planillas nuevas como en los PDF existentes.

**Dato adicional:** los registros tienen DNI, firmas y fotos de trabajadores (datos personales, Ley 25.326). En algunos formularios oficiales son obligatorios (por ejemplo Res. SRT 299/11 pide DNI y firma del trabajador). Criterio: se guardan solo dentro del registro privado (RLS), nunca en la biblioteca pública; sin enlaces públicos; exportación/eliminación por el usuario; y el técnico es responsable de la base de tratamiento. El email/teléfono del profesional es el dato más fácil de minimizar y el que conviene dejar opcional.

### 12.2 Reglas generales

- Por defecto: **cada técnico ve solo sus planillas y registros**; las oficiales son para todos (solo lectura). Compartir con equipo/empresa o biblioteca comunitaria: fase posterior, opt-in y con reglas.
- Registros con DNI, firmas y fotos: datos personales (Ley 25.326). Buckets privados, RLS, sin enlaces públicos; exportación/eliminación por el usuario; aviso de privacidad.
- **Firma electrónica:** se registra dibujo, nombre, rol, fecha/hora y dispositivo; no se declara “firma digital” certificada ni aval SRT/ART. El PDF es evidencia de gestión; su valor final lo determina el cliente/ART.
- **Planillas oficiales vs adaptadas:** la copia adaptada se etiqueta como tal; no se usan logos de terceros (como SHYMA o Ferrero) en las planillas de la app.
- **Normativa:** textos oficiales con fuente y fecha; no es asesoramiento legal; el profesional debe verificar vigencia.
- **Registros finalizados:** inmutables; correcciones por enmienda con trazabilidad.

## 13. Roadmap propuesto

| Fase | Contenido | Resultado |
|---|---|---|
| **A. Normativa + planillas oficiales** | Biblioteca de normas; motor de plantillas; portar Constancia unificada, Capacitación, Contratistas, Permiso 61/23, checklists Anexo III (6), EPP 299/11 | Planillas oficiales funcionando con PDF y base legal |
| **B. Mis planillas** | “Planillas” en el menú; crear con constructor; duplicar oficiales; subir archivos; guardar en Supabase; búsqueda/filtros | Cada técnico crea/sube las suyas |
| **C. Registros y uso en obra** | Completar, firmar, borradores, finalizar, PDF, código, historial, offline y sincronización, vínculo con obra/cliente | Evidencia completa en la base |
| **D. Ampliaciones** | Medición (84/12, 85/12, 886/15, 900/15), excavación 503/14, RGRL/RAR, programa de seguridad, plan de evacuación, incidentes; compartir con equipos/empresas; firma remota; IA de ayuda normativa | Producto para consultoras/empresas |

## 14. Decisiones para cerrar la idea

**Confirmadas por el usuario (diciembre 2026):**

1. **Encabezado:** **Personal** por defecto (nombre, título, matrícula —colegio + número—, localidad; **email y teléfono apagados por defecto**, opt-in) + opción **Empresa emisora** (razón social, CUIT, logo) + profesional responsable. El cuerpo siempre lleva los datos de la empresa/establecimiento inspeccionado.
2. **Subir planillas:** aceptar **ambas** cosas: subir archivo (PDF/imagen, no editable) y crear con constructor (editable).
3. **Compartir:** en v1, **privadas por técnico** + biblioteca oficial común; compartir con empresa/equipo en fase 2.
4. **Normativa:** **textos completos + anexos de las normas núcleo** (Ley 19.587, Dec. 351/79 y 911/96, Res. 51/97, 35/98, 319/99, 61/23, 299/11, 503/14, 84/12, 85/12, 886/15, 900/15), curadas y con enlace oficial; solo lectura; actualización por administrador.
5. **Orden de implementación:** primero **A** (normativa + planillas oficiales con el motor), después **B** (constructor + subir) y **C** (registros).

**Decisión de privacidad acordada:** email y teléfono del emisor **no se imprimen por defecto** en las planillas; se habilitan por planilla/registro con aviso en la vista previa (ver §12.1).

## 15. Fuera de alcance de este diseño (por ahora)

- Firma digital certificada / aval SRT-ART; integración con ART/portal; OCR de planillas subidas; rellenar PDFs existentes campo por campo (se puede evaluar luego); app nativa; marketplace de planillas.
