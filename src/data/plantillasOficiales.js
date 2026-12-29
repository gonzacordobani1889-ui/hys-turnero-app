// src/data/plantillasOficiales.js
// Plantillas oficiales / modelos de la biblioteca de Planillas (Fase A).
// Motor: PlanillaRunner.jsx -> planillaPdf.js
//
// Tipos de sección:
//  - checklist:   items + opciones (una respuesta por ítem)
//  - checkboxGroup: items que se marcan (EPP, riesgos)
//  - textarea:    texto libre
//  - tabla:       filas y columnas (opcional columna "firmaPapel")
//  - firmas:      van en el campo `firmas` de la plantilla

import { ITEMS_VISITA_DOCUMENTACION, ITEMS_VISITA_CONDICIONES } from './planillas.js';

export const OPCIONES_VISITA = ['Cumple', 'No cumple', 'N/A'];
export const OPCIONES_APTO = ['Apto', 'Apto con Obs.', 'No Apto', 'No Aplica'];
const OPCIONES_SI_NO = ['Sí', 'No', 'N/A'];

// ─────────────────────────────────────────────────────────────────────────────
// Res. SRT 61/23 — Anexo III: checklists oficiales (ítems tomados de la norma)
// ─────────────────────────────────────────────────────────────────────────────

const ITEMS_SILLETAS = [
  'Responsable de tarea con permanencia en el puesto.',
  'Para empresas incluidas en Res. SRT 363/16 (PESE), permanencia del servicio de HyS.',
  'Aptitud psicofísica de trabajadores para tareas en altura.',
  'Capacitación previa de trabajadores sobre trabajos en altura.',
  'La cuadrilla de trabajo está compuesta como mínimo por (2) miembros.',
  'Equipos de protección personal adecuados, incluidas mentoneras.',
  'Se cuenta con dispositivo anti-trauma en arneses de seguridad para tareas mayores a 6,00 m.',
  'Se dispone de equipamiento de rescate.',
  'Se verificaron condiciones meteorológicas adecuadas para la seguridad del puesto.',
  'Cálculo de estructura y dimensionamiento.',
  'Buen estado de piezas estructurales.',
  'Medio de comunicación apto entre puesto de silleta y compañeros.',
  'Señalización / demarcación / zona de exclusión.',
  'Se emplean sistemas para evitar roce de cuerdas y material.',
  'Fue anulada la posibilidad de pendular.',
  'Compatibilidad técnica de los equipos multimarca.',
  'Las cuerdas poseen fabricación con adecuada resistencia a la rotura, y cumplen compatibilidad de diámetros, sistemas y materiales.',
  'Líneas de vida verticales / horizontales, adecuadas a las características del puesto de trabajo.',
  'Tiro adecuado de cuerdas conforme altura a desarrollar, hasta nivel de aterrizaje. Existen finales de carrera en cuerdas.',
  'Los puntos de anclaje cumplen con requisitos mecánicos. Se cumplió verificación visual de ausencia de fatiga estructural.',
  'Se emplean descensores autofrenantes acorde a normas y certificaciones vigentes nacionales.',
  'Existen cordinos como sistema de retención de herramientas.',
  'Protecciones contra riesgos específicos: electricidad, calor, productos químicos, etc.',
  'Simulacro de rescate realizado.'
];

const ITEMS_ANDAMIOS_COLGANTES = [
  'Responsable de tarea con permanencia en el puesto.',
  'Para empresas incluidas en Res. SRT 363/16 (PESE), permanencia del servicio de HyS.',
  'Aptitud psicofísica de trabajadores para tareas en altura.',
  'Capacitación previa de trabajadores sobre trabajos en altura.',
  'La cuadrilla de trabajo está compuesta como mínimo por (2) miembros.',
  'Equipos de protección personal adecuados, incluidas mentoneras.',
  'Se cuenta con dispositivo anti-trauma en arneses de seguridad para tareas mayores a 6,00 m.',
  'Se dispone de equipamiento de rescate.',
  'Se verificaron condiciones meteorológicas adecuadas para la seguridad del puesto.',
  'Cálculo de estructura y dimensionamiento.',
  'Plan de montaje y desmontaje.',
  'Buen estado de piezas estructurales y componentes.',
  'Estado general de cables de acero.',
  'Buen estado y funcionamiento de motor, frenos y pulsadores de accionamiento.',
  'Etiquetas de funcionamiento, sello de seguridad y/o tarjetas de liberación al uso correspondientes, emitidas por el fabricante o servicio de mantenimiento técnico.',
  'Señalización / demarcación / zona de exclusión.',
  'Acceso seguro a plataforma.',
  'Barandas a 1 m, 0,50 m y zócalo.',
  'Plataforma antideslizante con estructura de soporte en todo su perímetro y señalización de carga máxima.',
  'Ancho mínimo de plataforma de trabajo 0,60 m.',
  'Protección de partes eléctricas y mecánicas.',
  'Líneas de vida verticales adecuadas al puesto de trabajo.',
  'Puntos de anclaje.',
  'Sistemas para evitar roce de cuerdas y material.',
  'Tiro adecuado de cuerdas conforme altura a desarrollar, hasta nivel de aterrizaje.',
  'Sistemas anticaídas deslizante, según normas y certificaciones vigentes nacionales.',
  'Cordinos como sistema de retención de herramientas, máquinas herramientas o insumos.',
  'Capacidades de carga nominales máximas, y éstas se distribuyen de manera uniforme.',
  'Simulacro de rescate realizado.',
  'Tablero eléctrico y puesta a tierra.',
  'Dispositivos de seguridad: de bloqueo antinclinación, de sobrevelocidad y frenado de emergencia.',
  'Cables de alimentación eléctrica.'
];

const ITEMS_ANDAMIOS_FIJOS_MOVILES = [
  'Responsable de tarea con permanencia en el puesto.',
  'Para empresas incluidas en Res. SRT 363/16 (PESE), permanencia del servicio de HyS.',
  'Aptitud psicofísica de trabajadores para tareas en altura.',
  'Capacitación previa de trabajadores sobre trabajos en altura.',
  'La cuadrilla de trabajo está compuesta como mínimo por 2 miembros.',
  'Equipos de protección personal adecuados, incluidas mentoneras.',
  'Se cuenta con dispositivo anti-trauma en arneses de seguridad para tareas mayores a 6,00 m.',
  'Se dispone de equipamiento de rescate.',
  'Se verificaron condiciones meteorológicas adecuadas para la seguridad del puesto.',
  'Cálculo de estructura y dimensionamiento.',
  'Certificación de componentes vigente nacional.',
  'Plan de montaje y desmontaje para alturas mayores a 6,00 m.',
  'Buen estado de piezas estructurales.',
  'Señalización / demarcación / zona de exclusión.',
  'Acceso seguro a plataforma.',
  'Barandas a 1 m, 0,50 m y zócalo.',
  'Plataforma antideslizante con estructura de soporte en todo su perímetro y señalización de carga máxima.',
  'Ancho mínimo de plataforma de trabajo 0,60 m.',
  'Protección de bordes cortantes.',
  'Líneas de vida verticales / horizontales adecuadas al puesto de trabajo.',
  'Puntos de anclaje.',
  'Sistemas para evitar roce de cuerdas y material.',
  'Tiro adecuado de cuerdas conforme altura a desarrollar, hasta nivel de aterrizaje.',
  'Sistemas anticaídas deslizante acorde a normas y certificaciones vigentes nacionales.',
  'Cordinos como sistema de retención de herramientas, máquinas herramientas o insumos.',
  'Capacidades de carga nominales máximas, y éstas se distribuyen de manera uniforme.',
  'Simulacro de rescate realizado.'
];

const ITEMS_PEMP = [
  'Responsable de tarea con permanencia en el puesto.',
  'Para empresas incluidas en Res. SRT 363/16 (PESE), permanencia del servicio de HyS.',
  'Aptitud psicofísica de trabajadores para tareas en altura.',
  'Capacitación previa de trabajadores sobre trabajos en altura.',
  'La cuadrilla de trabajo está compuesta como mínimo por 2 miembros.',
  'Equipos de protección personal adecuados, incluyendo ropa con bandas reflectivas y mentoneras y arneses adecuados.',
  'Se cuenta con dispositivo anti-trauma en arneses de seguridad para tareas mayores a 6,00 m.',
  'Se dispone de equipamiento de rescate.',
  'Se verificaron condiciones meteorológicas adecuadas para la seguridad del puesto.',
  'Buen estado y funcionamiento de motor, frenos, estabilizadores y pulsadores de accionamiento.',
  'Estado y funcionamiento de mandos en plataforma y chasis (sólo ante emergencias).',
  'Dispositivos del equipo: bloqueo de ruedas, alerta de sonido y luz por movimiento, nivel de inclinación máxima y bajada de emergencia.',
  'Etiquetas de funcionamiento, sello de seguridad y/o tarjetas de liberación al uso correspondientes, emitidas por el fabricante o servicio de mantenimiento técnico.',
  'Control de riesgos en proximidad y restricción a superposición de tareas.',
  'Distancia de seguridad mínima equivalente a la altura de trabajo.',
  'Señalización / demarcación / zona de exclusión.',
  'Control del lugar de trabajo; libre de obstáculos y con nivelación y resistencia adecuada a la carga.',
  'Puerta y acceso seguro a plataforma.',
  'Barandas a 1 m, 0,50 m y zócalo.',
  'Plataforma antideslizante con estructura de soporte en todo su perímetro y señalización de carga máxima.',
  'Ancho mínimo de plataforma de trabajo 0,60 m.',
  'Protección de partes eléctricas y mecánicas.',
  'Puntos de anclaje.',
  'Cordinos como sistema de retención de herramientas, máquinas herramientas o insumos.',
  'Valores de carga máxima y alcance.',
  'Simulacro de rescate realizado.'
];

const ITEMS_POSTES = [
  'Responsable de tarea con permanencia en el puesto.',
  'Para empresas incluidas en Res. SRT 363/16 (PESE), permanencia del servicio de HyS.',
  'Aptitud psicofísica de trabajadores para tareas en altura.',
  'Capacitación previa de trabajadores sobre trabajos en altura.',
  'La cuadrilla de trabajo está compuesta como mínimo por 2 miembros.',
  'Equipos de protección personal adecuados, incluyendo ropa con bandas reflectivas, mentoneras y arneses con sistemas anticaídas adecuados.',
  'Se cuenta con dispositivo anti-trauma en arneses de seguridad para tareas mayores a 6,00 m.',
  'Se dispone de equipamiento de rescate.',
  'Se verificaron condiciones meteorológicas adecuadas para la seguridad del puesto.',
  'Identificación y control de riesgo eléctrico en proximidad.',
  'Estado general y estabilidad del poste (basamento y columna).',
  'Ante estado de poste no apto se deberá disponer de PEMP para elevación.',
  'Para el ascenso por escaleras extensibles se dispondrá de línea de vida vertical y sistema anticaídas deslizante.',
  'Para puestos de trabajo, con acceso por escaleras extensibles, uso de arneses con elemento de amarre de sujeción y posicionamiento.',
  'Para trabajos sobre PEMP, uso de arneses anticaídas con elemento de amarre y amortiguador a punto de anclaje fijado por el fabricante en la plataforma.',
  'Simulacro de rescate realizado.',
  'Puntos de apoyo, inferior y superior de escaleras extensibles adecuados.',
  'Las escaleras extensibles deberán ser dieléctricas y contarán con elementos y partes adecuadas.',
  'Señalización / demarcación / zona de exclusión.',
  'Cordinos como sistema de retención de herramientas, máquinas herramientas o insumos.'
];

// Anexo III — Sistemas de arresto de caídas personales (puntos de control)
const ITEMS_ARNES_ANTICAIDAS = [
  'Cintas textiles general',
  'Bandas dorsales',
  'Bandas pectorales',
  'Banda cadera',
  'Perneras',
  'Hebillas metálicas',
  'Hebillas plásticas',
  'Herrajes de conexión',
  'Fijación superior esternón',
  'Fijación de perneras',
  'Anilla D dorsal',
  'Anilla ventral',
  'Etiquetas del equipo',
  'Etiquetas de identificación',
  'Indicador de impacto',
  'Dispositivo antitrauma',
  'Costuras',
  'Mosquetón 1',
  'Mosquetón 2'
];

const ITEMS_CABO_DE_VIDA = [
  'Cintas textiles general',
  'Costuras',
  'Elástico de amortiguación',
  'Amortiguador de caída'
];

const CAMPOS_ANEXO_III = [
  { id: 'razonSocial', etiqueta: 'Razón social del empleador', tipo: 'texto', requerido: true, ancho: 8 },
  { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
  { id: 'domicilio', etiqueta: 'Domicilio de la obra', tipo: 'texto', ancho: 8 },
  { id: 'fecha', etiqueta: 'Fecha de verificación', tipo: 'fecha', requerido: true, ancho: 4 },
  { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
  { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
  { id: 'equipoVerificado', etiqueta: 'Equipo verificado', tipo: 'texto', ancho: 4 },
  { id: 'numeroEquipo', etiqueta: 'Número / chapa de identificación del equipo', tipo: 'texto', ancho: 4 },
  { id: 'ubicacionEquipo', etiqueta: 'Ubicación del equipo', tipo: 'texto', ancho: 4 },
  { id: 'puestoDeTrabajo', etiqueta: 'Puesto de trabajo', tipo: 'texto', ancho: 4 },
  {
    id: 'resultadoVisual',
    etiqueta: 'Resultado de inspección visual',
    tipo: 'select',
    opciones: ['Apto', 'Apto con observaciones', 'No apto'],
    requerido: true,
    ancho: 4
  }
];

const NOTA_ANEXO_III =
  'Planilla oficial de la Res. SRT 61/23, Anexo III (IF-2023-144412806-APN-GP#SRT). Texto de los ítems tomado de la norma; el formato PDF es una adaptación de la app. La emisión de "Apto con observaciones" obliga al empleador a fijar plazo perentorio para adecuar los desvíos como condición para la operación del equipo.';

const firmasAnexoIII = [
  { id: 'responsable', etiqueta: 'Firma responsable operativo del empleador', requerido: true },
  { id: 'hys', etiqueta: 'Firma servicio de Higiene y Seguridad Laboral', requerido: true }
];

function plantillaChecklistAnexoIII({ id, nombre, descripcion, items, nota }) {
  return {
    id,
    nombre,
    descripcion,
    categoria: 'Altura — equipos operativos',
    tipo: 'oficial',
    baseLegal: ['res-srt-61-23', 'res-srt-231-96'],
    codigoPrefijo: 'CHK',
    version: '1.0',
    nota: nota || NOTA_ANEXO_III,
    campos: CAMPOS_ANEXO_III,
    secciones: [
      {
        tipo: 'checklist',
        id: 'items',
        titulo: 'Verificaciones de seguridad operativa previas',
        items,
        opciones: OPCIONES_APTO
      },
      { tipo: 'textarea', id: 'otrasObservaciones', etiqueta: 'Otras observaciones', filas: 2 },
      { tipo: 'textarea', id: 'otrasRecomendaciones', etiqueta: 'Otras recomendaciones operativas', filas: 2 }
    ],
    firmas: firmasAnexoIII
  };
}

export const PLANTILLAS_OFICIALES = [
  {
    id: 'constancia-visita',
    nombre: 'Constancia de Visita HyS',
    descripcion:
      'Versión unificada (Felipe René + María Vaché): 26 ítems de documentación y condiciones, cabecera completa y doble firma.',
    categoria: 'Visitas',
    tipo: 'modelo',
    baseLegal: ['ley-19587', 'dec-911-96', 'res-srt-51-97'],
    codigoPrefijo: 'VIS',
    version: '1.0',
    nota:
      'Modelo de gestión basado en la Ley 19.587, el Dec. 911/96 y la Res. SRT 51/97 (contenido mínimo de constancias de visita). No es un formulario oficial de la SRT.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa / razón social', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio', tipo: 'texto', ancho: 8 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
      { id: 'telefono', etiqueta: 'Teléfono', tipo: 'texto', ancho: 4 },
      { id: 'fecha', etiqueta: 'Fecha de visita', tipo: 'fecha', requerido: true, ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'checklist',
        id: 'documentacion',
        titulo: 'Documentación (1–13)',
        items: ITEMS_VISITA_DOCUMENTACION,
        opciones: OPCIONES_VISITA
      },
      {
        tipo: 'checklist',
        id: 'condiciones',
        titulo: 'Condiciones de HyS (14–26)',
        items: ITEMS_VISITA_CONDICIONES,
        opciones: OPCIONES_VISITA
      },
      { tipo: 'textarea', id: 'recomendaciones', etiqueta: 'Recomendaciones', filas: 5 }
    ],
    firmas: [
      { id: 'empresa', etiqueta: 'Firma de la empresa', requerido: true },
      { id: 'hys', etiqueta: 'Firma del profesional de Higiene y Seguridad', requerido: true }
    ]
  },
  {
    id: 'permiso-trabajo-seguro-61-23',
    nombre: 'Permiso de Trabajo Seguro — Res. 61/23',
    descripcion:
      'Modelo de PTS (trabajo en altura): verificaciones, EPP, actividades, riesgos, medidas, personal y firma del responsable.',
    categoria: 'Altura — permisos',
    tipo: 'modelo',
    baseLegal: ['res-srt-61-23', 'dec-911-96', 'res-srt-231-96'],
    codigoPrefijo: 'PTS',
    version: '1.0',
    nota:
      'Modelo basado en la Res. SRT 61/23 (Anexo I, Medidas de Seguridad en Altura) y el Dec. 911/96. El formato no es un anexo oficial de la norma; es una adaptación del formato de referencia del profesional. El PTS es diario y debe integrarse al legajo técnico de la obra.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa', tipo: 'texto', requerido: true, ancho: 6 },
      { id: 'direccion', etiqueta: 'Dirección', tipo: 'texto', ancho: 6 },
      { id: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'tipoTrabajo', etiqueta: 'Tipo de trabajo', tipo: 'texto', ancho: 8 },
      { id: 'horaInicio', etiqueta: 'Hora de inicio', tipo: 'hora', ancho: 4 },
      { id: 'horaFin', etiqueta: 'Hora de fin', tipo: 'hora', ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'checklist',
        id: 'verificaciones',
        titulo: 'Verificaciones (marcar Sí / No / N/A)',
        items: [
          'Responsable del trabajo en el puesto.',
          'Condiciones climáticas favorables.',
          'Antitrauma y mentonera.',
          'Apto psicofísico del personal.',
          'Cuenta con plan de rescate.',
          'Análisis de trabajo seguro.',
          'Cálculo de andamio / líneas de vida.',
          'Capacitación semanal.',
          'Señalización en área inferior.'
        ],
        opciones: OPCIONES_SI_NO
      },
      {
        tipo: 'checkboxGroup',
        id: 'epp',
        titulo: 'Equipo de protección personal',
        items: [
          'Casco con mentonera',
          'Borcegó p/acero',
          'Botas de agua',
          'Lentes',
          'Guantes',
          'Protección auditiva',
          'Protección facial',
          'Arnés de seguridad',
          'Protección respiratoria',
          'Máscara para soldar',
          'Protección para el cuerpo',
          'Máscara con filtro',
          'Dispositivo antitrauma'
        ],
        columnas: 2
      },
      {
        tipo: 'textarea',
        id: 'actividades',
        etiqueta: 'Actividades a realizar (describa la secuencia) / máquinas y herramientas',
        filas: 4
      },
      {
        tipo: 'checkboxGroup',
        id: 'riesgos',
        titulo: 'Riesgos',
        items: [
          'Caída de objetos',
          'Aplastamiento',
          'Choque y atropello',
          'Caída a un mismo nivel',
          'Caída a diferente nivel',
          'Atrapamiento',
          'Exposición a gases y vapores',
          'Exposición a partículas extrañas',
          'Exposición a ruido',
          'Golpes / cortes / contusiones',
          'Choque eléctrico',
          'Contacto c/ sustancias peligrosas',
          'Esfuerzo excesivo',
          'Exposición a ambientes fríos',
          'Incendio / explosiones',
          'Exposición a altas temperaturas'
        ],
        columnas: 3
      },
      {
        tipo: 'textarea',
        id: 'medidas',
        etiqueta: 'Medidas preventivas y de control',
        filas: 4
      },
      {
        tipo: 'tabla',
        id: 'personal',
        titulo: 'Personal involucrado en el trabajo',
        columnas: [
          { id: 'nombre', etiqueta: 'Apellido y nombres' },
          { id: 'dni', etiqueta: 'DNI' },
          { id: 'firma', etiqueta: 'Firma', firmaPapel: true }
        ],
        filas: 9
      }
    ],
    firmas: [
      { id: 'responsable', etiqueta: 'Firma responsable de trabajo en altura', requerido: true }
    ]
  },
  plantillaChecklistAnexoIII({
    id: 'checklist-silletas-61-23',
    nombre: 'Lista de verificación — Silletas',
    descripcion: 'Res. SRT 61/23, Anexo III. 24 ítems de verificación de equipos operativos.',
    items: ITEMS_SILLETAS
  }),
  plantillaChecklistAnexoIII({
    id: 'checklist-andamios-colgantes-61-23',
    nombre: 'Lista de verificación — Andamios colgantes',
    descripcion: 'Res. SRT 61/23, Anexo III. 32 ítems de verificación de equipos operativos.',
    items: ITEMS_ANDAMIOS_COLGANTES
  }),
  plantillaChecklistAnexoIII({
    id: 'checklist-andamios-fijos-moviles-61-23',
    nombre: 'Lista de verificación — Andamios fijos / móviles',
    descripcion: 'Res. SRT 61/23, Anexo III. 27 ítems de verificación de equipos operativos.',
    items: ITEMS_ANDAMIOS_FIJOS_MOVILES
  }),
  plantillaChecklistAnexoIII({
    id: 'checklist-pemp-61-23',
    nombre: 'Lista de verificación — PEMP',
    descripcion: 'Res. SRT 61/23, Anexo III. Plataformas elevadoras móviles de personas. 26 ítems.',
    items: ITEMS_PEMP
  }),
  plantillaChecklistAnexoIII({
    id: 'checklist-trabajos-en-postes-61-23',
    nombre: 'Lista de verificación — Trabajos en postes',
    descripcion: 'Res. SRT 61/23, Anexo III. 20 ítems de verificación de equipos operativos.',
    items: ITEMS_POSTES
  }),
  {
    id: 'checklist-sistemas-arresto-61-23',
    nombre: 'Verificación — Sistemas de arresto de caídas personales',
    descripcion:
      'Res. SRT 61/23, Anexo III. Puntos de control de arnés anticaídas y cabo de vida (MB / B / R / NC) para hasta 5 equipos.',
    categoria: 'Altura — equipos operativos',
    tipo: 'oficial',
    baseLegal: ['res-srt-61-23', 'res-srt-231-96'],
    codigoPrefijo: 'ARR',
    version: '1.0',
    nota:
      'Planilla oficial de la Res. SRT 61/23, Anexo III (IF-2023-144412806-APN-GP#SRT). Referencias: MB = Muy bueno; B = Bueno; R = Regular; NC = No cumple condiciones mínimas. Completá los puntos de control de cada equipo identificado. El documento o sus duplicados debe permanecer en el Legajo Técnico de Obra. Formato PDF adaptado por la app.',
    campos: [
      { id: 'razonSocial', etiqueta: 'Razón social del empleador', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio de la obra', tipo: 'texto', ancho: 8 },
      { id: 'fecha', etiqueta: 'Fecha de verificación', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'tabla',
        id: 'equipos',
        titulo: 'Equipos verificados (hasta 5)',
        columnas: [
          { id: 'identificacion', etiqueta: 'N° / código de identificación interno del equipo' },
          { id: 'correspondencia', etiqueta: 'Correspondencia equipo y tarea' },
          {
            id: 'condiciones',
            etiqueta: '¿En condiciones operativas?',
            tipo: 'select',
            opciones: ['Sí', 'No']
          }
        ],
        filas: 5
      },
      {
        tipo: 'matriz',
        id: 'puntos',
        titulo: 'Puntos de control',
        equiposTablaId: 'equipos',
        columnasEquipo: 5,
        opciones: ['MB', 'B', 'R', 'NC'],
        grupos: [
          { titulo: 'ARNÉS ANTICAÍDAS', items: ITEMS_ARNES_ANTICAIDAS },
          { titulo: 'CABO DE VIDA', items: ITEMS_CABO_DE_VIDA }
        ]
      },
      {
        tipo: 'textarea',
        id: 'observaciones',
        etiqueta: 'Observaciones / equipos multimarca - especificación',
        filas: 3
      }
    ],
    firmas: [
      { id: 'responsable', etiqueta: 'Firma responsable operativo del empleador', requerido: true },
      { id: 'hys', etiqueta: 'Firma servicio de Higiene y Seguridad Laboral', requerido: true }
    ]
  },
  // ── Mediciones (modelos de planilla; los protocolos fijan metodología y valores) ──
  {
    id: 'medicion-iluminacion-84-12',
    nombre: 'Planilla de medición de iluminación',
    descripcion:
      'Modelo de acta de medición de iluminación: datos del establecimiento, instrumento, puntos medidos y conclusión.',
    categoria: 'Mediciones',
    tipo: 'modelo',
    baseLegal: ['res-srt-84-12', 'dec-351-79'],
    codigoPrefijo: 'ILU',
    version: '1.0',
    nota:
      'Modelo de planilla de medición. El protocolo de la Res. SRT 84/12 define instrumentos, metodología, puntos de muestreo y valores mínimos exigibles. No es un formato oficial de la SRT. Verificar el protocolo vigente y la calibración del instrumento.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa / razón social', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio / obra', tipo: 'texto', ancho: 8 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
      { id: 'fecha', etiqueta: 'Fecha de medición', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'sector', etiqueta: 'Sector / puesto', tipo: 'texto', ancho: 8 },
      { id: 'instrumento', etiqueta: 'Instrumento / modelo / N° serie', tipo: 'texto', ancho: 8 },
      { id: 'calibracion', etiqueta: 'Calibración / vencimiento', tipo: 'texto', ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'tabla',
        id: 'mediciones',
        titulo: 'Puntos de medición',
        columnas: [
          { id: 'punto', etiqueta: 'Punto' },
          { id: 'sector', etiqueta: 'Sector / puesto' },
          { id: 'valor', etiqueta: 'Medición (lux)' },
          { id: 'minimo', etiqueta: 'Valor mínimo exigido (lux)' },
          { id: 'cumple', etiqueta: '¿Cumple?', tipo: 'select', opciones: ['Sí', 'No', 'N/A'] }
        ],
        filas: 8
      },
      {
        tipo: 'textarea',
        id: 'conclusiones',
        etiqueta: 'Observaciones y conclusiones',
        filas: 4
      }
    ],
    firmas: [
      { id: 'hys', etiqueta: 'Firma del profesional de Higiene y Seguridad', requerido: true },
      { id: 'empresa', etiqueta: 'Firma de la empresa', requerido: true }
    ]
  },
  {
    id: 'medicion-ruido-85-12',
    nombre: 'Planilla de medición de ruido',
    descripcion:
      'Modelo de acta de medición de ruido: instrumento, puestos, niveles de presión sonora, tiempo de exposición y conclusión.',
    categoria: 'Mediciones',
    tipo: 'modelo',
    baseLegal: ['res-srt-85-12', 'dec-351-79'],
    codigoPrefijo: 'RUI',
    version: '1.0',
    nota:
      'Modelo de planilla de medición. El protocolo de la Res. SRT 85/12 define instrumentos, metodología, criterios de valoración y niveles de exposición. No es un formato oficial de la SRT. Verificar el protocolo vigente y la calibración del instrumento.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa / razón social', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio / obra', tipo: 'texto', ancho: 8 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
      { id: 'fecha', etiqueta: 'Fecha de medición', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'instrumento', etiqueta: 'Instrumento / modelo / N° serie', tipo: 'texto', ancho: 8 },
      { id: 'calibracion', etiqueta: 'Calibración / vencimiento', tipo: 'texto', ancho: 4 },
      { id: 'jornada', etiqueta: 'Jornada / duración', tipo: 'texto', ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'tabla',
        id: 'mediciones',
        titulo: 'Puestos evaluados',
        columnas: [
          { id: 'puesto', etiqueta: 'Puesto / sector' },
          { id: 'nps', etiqueta: 'Nivel de presión sonora (dBA)' },
          { id: 'tiempo', etiqueta: 'Tiempo de exposición (h)' },
          { id: 'dosis', etiqueta: 'Nivel de exposición / dosis (%)' },
          { id: 'cumple', etiqueta: '¿Cumple?', tipo: 'select', opciones: ['Sí', 'No', 'N/A'] }
        ],
        filas: 8
      },
      {
        tipo: 'textarea',
        id: 'conclusiones',
        etiqueta: 'Observaciones y conclusiones',
        filas: 4
      }
    ],
    firmas: [
      { id: 'hys', etiqueta: 'Firma del profesional de Higiene y Seguridad', requerido: true },
      { id: 'empresa', etiqueta: 'Firma de la empresa', requerido: true }
    ]
  },
  {
    id: 'evaluacion-ergonomica-886-15',
    nombre: 'Evaluación ergonómica',
    descripcion:
      'Modelo de evaluación de riesgos ergonómicos del puesto: checklist, nivel de riesgo y conclusiones.',
    categoria: 'Mediciones',
    tipo: 'modelo',
    baseLegal: ['res-srt-886-15', 'dec-351-79'],
    codigoPrefijo: 'ERG',
    version: '1.0',
    nota:
      'Modelo de evaluación basado en el protocolo de la Res. SRT 886/15. El protocolo define la metodología de evaluación; no es un formato oficial de la SRT. Verificar el protocolo vigente.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa / razón social', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio / obra', tipo: 'texto', ancho: 8 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
      { id: 'fecha', etiqueta: 'Fecha de evaluación', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'puesto', etiqueta: 'Puesto / tarea evaluada', tipo: 'texto', ancho: 8 },
      {
        id: 'nivelRiesgo',
        etiqueta: 'Nivel de riesgo ergonómico',
        tipo: 'select',
        opciones: ['Bajo', 'Medio', 'Alto'],
        requerido: true,
        ancho: 4
      }
    ],
    secciones: [
      {
        tipo: 'checklist',
        id: 'factores',
        titulo: 'Factores de riesgo ergonómico',
        opciones: ['Cumple', 'No cumple', 'N/A'],
        items: [
          'Manipulación manual de cargas dentro de límites seguros.',
          'Posturas forzadas o mantenidas.',
          'Movimientos repetitivos.',
          'Esfuerzo visual e iluminación del puesto.',
          'Diseño del puesto y alcance de los elementos.',
          'Herramientas y agarres adecuados.',
          'Exposición a vibraciones.',
          'Ritmo de trabajo y pausas.',
          'Capacitación en manejo de cargas y ergonomía.',
          'Elementos de ayuda mecánica disponibles.',
          'Condiciones del entorno (temperatura, ruido).',
          'Evaluación ergonómica inicial realizada.'
        ]
      },
      {
        tipo: 'textarea',
        id: 'conclusiones',
        etiqueta: 'Observaciones, medidas correctivas y conclusiones',
        filas: 4
      }
    ],
    firmas: [
      { id: 'hys', etiqueta: 'Firma del profesional de Higiene y Seguridad', requerido: true },
      { id: 'empresa', etiqueta: 'Firma de la empresa', requerido: true }
    ]
  },
  {
    id: 'medicion-puesta-a-tierra-900-15',
    nombre: 'Planilla de medición de puesta a tierra',
    descripcion:
      'Modelo de acta de medición de puesta a tierra: instrumento, puntos, resistencia medida y verificación de continuidad.',
    categoria: 'Mediciones',
    tipo: 'modelo',
    baseLegal: ['res-srt-900-15', 'dec-351-79'],
    codigoPrefijo: 'PAT',
    version: '1.0',
    nota:
      'Modelo de planilla de medición. El protocolo de la Res. SRT 900/15 define instrumentos, metodología y criterios de evaluación. No es un formato oficial de la SRT. Verificar el protocolo vigente y la calibración del instrumento.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa / razón social', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio / obra', tipo: 'texto', ancho: 8 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
      { id: 'fecha', etiqueta: 'Fecha de medición', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'sector', etiqueta: 'Sector / instalación', tipo: 'texto', ancho: 8 },
      { id: 'instrumento', etiqueta: 'Instrumento / modelo / N° serie', tipo: 'texto', ancho: 8 },
      { id: 'calibracion', etiqueta: 'Calibración / vencimiento', tipo: 'texto', ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'tabla',
        id: 'mediciones',
        titulo: 'Puntos de puesta a tierra',
        columnas: [
          { id: 'punto', etiqueta: 'Punto / identificación' },
          { id: 'resistencia', etiqueta: 'Resistencia medida (Ω)' },
          { id: 'admisible', etiqueta: 'Valor admisible (Ω)' },
          { id: 'continuidad', etiqueta: 'Continuidad' },
          { id: 'cumple', etiqueta: '¿Cumple?', tipo: 'select', opciones: ['Sí', 'No', 'N/A'] }
        ],
        filas: 8
      },
      {
        tipo: 'textarea',
        id: 'conclusiones',
        etiqueta: 'Observaciones y conclusiones',
        filas: 4
      }
    ],
    firmas: [
      { id: 'hys', etiqueta: 'Firma del profesional de Higiene y Seguridad', requerido: true },
      { id: 'empresa', etiqueta: 'Firma de la empresa', requerido: true }
    ]
  },
  {
    id: 'checklist-excavaciones-503-14',
    nombre: 'Checklist de excavaciones',
    descripcion:
      'Modelo de verificación de trabajos en excavaciones: protecciones, accesos, servicios subterráneos, atmósfera y emergencias.',
    categoria: 'Excavaciones',
    tipo: 'modelo',
    baseLegal: ['res-srt-503-14', 'dec-911-96'],
    codigoPrefijo: 'EXC',
    version: '1.0',
    nota:
      'Modelo de gestión basado en la Res. SRT 503/14 y el Dec. 911/96. No es un formato oficial de la SRT. Verificar el protocolo y la normativa vigente.',
    campos: [
      { id: 'empresa', etiqueta: 'Empresa / razón social', tipo: 'texto', requerido: true, ancho: 8 },
      { id: 'cuit', etiqueta: 'CUIT', tipo: 'texto', ancho: 4 },
      { id: 'domicilio', etiqueta: 'Domicilio de la obra', tipo: 'texto', ancho: 8 },
      { id: 'localidad', etiqueta: 'Localidad', tipo: 'texto', ancho: 4 },
      { id: 'provincia', etiqueta: 'Provincia', tipo: 'texto', ancho: 4 },
      { id: 'fecha', etiqueta: 'Fecha de verificación', tipo: 'fecha', requerido: true, ancho: 4 },
      { id: 'ubicacion', etiqueta: 'Ubicación / sector de la excavación', tipo: 'texto', ancho: 8 },
      { id: 'profundidad', etiqueta: 'Profundidad / dimensiones', tipo: 'texto', ancho: 4 },
      { id: 'responsable', etiqueta: 'Responsable de la tarea', tipo: 'texto', ancho: 4 }
    ],
    secciones: [
      {
        tipo: 'checklist',
        id: 'items',
        titulo: 'Verificaciones de seguridad',
        opciones: ['Cumple', 'No cumple', 'N/A'],
        items: [
          'Permiso de trabajo / análisis de trabajo seguro para la excavación.',
          'Delimitación y señalización perimetral de la excavación.',
          'Protección de bordes / barandas / cubrebrechas.',
          'Acceso y salida seguros (escaleras, rampas).',
          'Entibación, taludes y protección contra derrumbes.',
          'Revisión diaria de paredes y terreno por persona competente.',
          'Acopios y cargas alejados del borde.',
          'Identificación de servicios subterráneos (electricidad, gas, agua).',
          'Control de aguas, bombeo y drenaje.',
          'Ventilación y control de gases en profundidad.',
          'Medición de atmósfera cuando corresponda.',
          'Maquinaria y vehículos: distancia de seguridad y señalero.',
          'Protección contra caída de materiales.',
          'EPP adecuado (casco, calzado, arnés si corresponde).',
          'Vigía / persona de apoyo en superficie.',
          'Plan de rescate y comunicación.',
          'Riesgo eléctrico y puesta a tierra.',
          'Extintor y control de fuentes de ignición.',
          'Capacitación y charla previa del personal.',
          'Simulacro / procedimiento de emergencia.'
        ]
      },
      {
        tipo: 'textarea',
        id: 'observaciones',
        etiqueta: 'Observaciones y recomendaciones',
        filas: 4
      }
    ],
    firmas: [
      { id: 'hys', etiqueta: 'Firma del profesional de Higiene y Seguridad', requerido: true },
      { id: 'empresa', etiqueta: 'Firma del responsable de la empresa', requerido: true }
    ]
  }
];

export function getPlantilla(id) {
  return PLANTILLAS_OFICIALES.find((p) => p.id === id) || null;
}

// Próximas planillas (para la biblioteca): se agregan en una próxima iteración.
export const PLANTILLAS_PROXIMAS = [
  {
    id: 'rgrl',
    nombre: 'RGRL — Relevamiento General de Riesgos Laborales',
    descripcion: 'Res. SRT 463/09 y 529/09. Relevamiento de riesgos por establecimiento — próximamente.',
    categoria: 'Relevamientos'
  },
  {
    id: 'rar',
    nombre: 'RAR — Relevamiento de Agentes de Riesgo',
    descripcion: 'Res. SRT 37/10. Relevamiento de agentes de riesgo por establecimiento — próximamente.',
    categoria: 'Relevamientos'
  },
  {
    id: 'programa-seguridad',
    nombre: 'Programa de Seguridad',
    descripcion: 'Res. SRT 51/97. Contenido mínimo, etapas, riesgos y medidas — próximamente.',
    categoria: 'Construcción'
  }
];
