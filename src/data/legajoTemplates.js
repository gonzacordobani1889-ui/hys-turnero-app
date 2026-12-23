// src/data/legajoTemplates.js
// Plantillas de documentación obligatoria para Gap Analysis del Legajo Digital en Argentina.
// Rubros: Construcción (Dec. 911/96), Industria (Dec. 351/79), Minería (Dec. 249/07)
// y Legajo Personal del Profesional (Felipe René).

export const RUBROS_LEGAJO = [
  { id: 'construccion', label: 'Construcción (Dec. 911/96)' },
  { id: 'industria', label: 'Industria / General (Dec. 351/79)' },
  { id: 'mineria', label: 'Minería (Dec. 249/07)' }
];

export const PLANTILLAS_OBRA = {
  construccion: [
    { categoria: 'Legal y ART', nombre: 'Aviso de Obra', norma: 'Res. SRT 552/01', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Programa de Seguridad aprobado por ART', norma: 'Res. SRT 51/97 · 35/98 · 319/99', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Contrato / Certificado de cobertura ART', norma: 'Ley 24.557', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Cláusula de No Repetición y Nómina actualizada', norma: 'Ley 24.557', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Legajo Técnico de Obra actualizado', norma: 'Dec. 911/96', obligatorio: true, vence: false },
    { categoria: 'EPP y Formación', nombre: 'Registro de Entrega de Ropa y EPP (Anexo I)', norma: 'Res. SRT 299/11', obligatorio: true, vence: true },
    { categoria: 'EPP y Formación', nombre: 'Programa anual y constancias de capacitación', norma: 'Ley 19.587 Art. 10° Inc. D', obligatorio: true, vence: true },
    { categoria: 'Altura e Izaje', nombre: 'Procedimiento y PTS Diario de Trabajo en Altura (>= 6 m)', norma: 'Res. SRT 61/23', obligatorio: true, vence: true },
    { categoria: 'Altura e Izaje', nombre: 'Checklists diarios de arneses, anclajes y andamios (Anexo III)', norma: 'Res. SRT 61/23', obligatorio: true, vence: true },
    { categoria: 'Altura e Izaje', nombre: 'Verificación técnica de equipos de izaje y carnet operador', norma: 'Dec. 911/96 · Res. 550/11', obligatorio: true, vence: true },
    { categoria: 'Mediciones y Protocolos', nombre: 'Medición de Puesta a Tierra (PAT) y continuidad', norma: 'Res. SRT 900/15', obligatorio: true, vence: true },
    { categoria: 'Incendio y Emergencia', nombre: 'Control y carga de matafuegos ABC', norma: 'IRAM 3517 · Dec. 351/79', obligatorio: true, vence: true },
    { categoria: 'Incendio y Emergencia', nombre: 'Plan de evacuación, rescate y roles de emergencia', norma: 'Dec. 911/96 · Res. 61/23', obligatorio: true, vence: true },
    { categoria: 'Obra y Suelos', nombre: 'Estudio de suelos / excavación / submuración', norma: 'Res. SRT 503/14', obligatorio: false, vence: false },
    { categoria: 'Servicios HyS', nombre: 'Registro de visitas profesionales del Servicio HyS', norma: 'Dec. 911/96', obligatorio: true, vence: true }
  ],
  industria: [
    { categoria: 'Legal y ART', nombre: 'Contrato con ART y Cartel de ART visible', norma: 'Ley 24.557', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Formulario RGRL (Relevamiento General de Riesgos Laborales)', norma: 'Res. SRT 463/09', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Formulario RAR (Relevamiento de Agentes de Riesgo)', norma: 'Res. SRT 37/10', obligatorio: true, vence: true },
    { categoria: 'Legal y ART', nombre: 'Entrega de credenciales ART', norma: 'Ley 24.557', obligatorio: true, vence: true },
    { categoria: 'Mediciones SRT', nombre: 'Medición de Ruido en ambiente laboral', norma: 'Res. SRT 85/12', obligatorio: true, vence: true },
    { categoria: 'Mediciones SRT', nombre: 'Medición de Iluminación en ambiente laboral', norma: 'Res. SRT 84/12', obligatorio: true, vence: true },
    { categoria: 'Mediciones SRT', nombre: 'Medición de Puesta a Tierra (PAT) y disyuntores', norma: 'Res. SRT 900/15', obligatorio: true, vence: true },
    { categoria: 'Mediciones SRT', nombre: 'Protocolo de Ergonomía', norma: 'Res. SRT 886/15', obligatorio: true, vence: true },
    { categoria: 'Mediciones SRT', nombre: 'Análisis bacteriológico y físico-químico del agua', norma: 'Dec. 351/79 Cap. 6', obligatorio: true, vence: true },
    { categoria: 'EPP y Formación', nombre: 'Planilla de entrega de EPP firmada', norma: 'Res. SRT 299/11', obligatorio: true, vence: true },
    { categoria: 'EPP y Formación', nombre: 'Cronograma y constancias de capacitación', norma: 'Ley 19.587 Art. 10° Inc. D', obligatorio: true, vence: true },
    { categoria: 'Incendio y Emergencia', nombre: 'Carga y mantenimiento de matafuegos', norma: 'IRAM 3517', obligatorio: true, vence: true },
    { categoria: 'Incendio y Emergencia', nombre: 'Plan de evacuación y registro de simulacro', norma: 'Dec. 351/79 Cap. 18', obligatorio: true, vence: true },
    { categoria: 'Incendio y Emergencia', nombre: 'Estudio de carga de fuego', norma: 'Dec. 351/79 Anexo VII', obligatorio: true, vence: false },
    { categoria: 'Servicios HyS', nombre: 'Registro de visitas profesionales de HyS', norma: 'Dec. 1338/96', obligatorio: true, vence: true }
  ],
  mineria: [
    { categoria: 'Legal y Ambiente', nombre: 'Declaración de Impacto Ambiental (DIA) vigente', norma: 'Ley 24.585', obligatorio: true, vence: true },
    { categoria: 'Legal y Ambiente', nombre: 'Plan de manejo de residuos y sustancias peligrosas', norma: 'Ley 24.051 · ISO 14001', obligatorio: true, vence: true },
    { categoria: 'Legal y Ambiente', nombre: 'Registros de monitoreo ambiental (agua, aire, suelo)', norma: 'Ley 24.585 · ISO 14001', obligatorio: true, vence: true },
    { categoria: 'Seguridad Operacional', nombre: 'Programa de Controles Críticos y análisis Bow Tie', norma: 'ICMM · ISO 31000', obligatorio: true, vence: true },
    { categoria: 'Seguridad Operacional', nombre: 'Procedimientos de Permisos de Trabajo y LOTO', norma: 'Dec. 249/07 · ISO 45001', obligatorio: true, vence: true },
    { categoria: 'Seguridad Operacional', nombre: 'Matriz IPERC actualizada', norma: 'ISO 45001 (6.1)', obligatorio: true, vence: true },
    { categoria: 'Contratistas', nombre: 'Legajo de contratistas (ART, seguros, nómina, inducciones)', norma: 'ISO 45001 (8.1.4)', obligatorio: true, vence: true },
    { categoria: 'EPP y Formación', nombre: 'Entrega de EPP y certificaciones', norma: 'Res. SRT 299/11', obligatorio: true, vence: true },
    { categoria: 'Emergencia', nombre: 'Plan de emergencia, brigada y rescate minero', norma: 'Dec. 249/07', obligatorio: true, vence: true },
    { categoria: 'Cierre y Cumplimiento', nombre: 'Compromisos legales y plan de cierre', norma: 'ICMM · Ley 24.585', obligatorio: false, vence: true }
  ]
};

export const PLANTILLA_LEGAJO_TECNICO = [
  { categoria: 'Credenciales', nombre: 'Matrícula profesional vigente', norma: 'Colegio Profesional', obligatorio: true, vence: true },
  { categoria: 'Credenciales', nombre: 'Título habilitante / Diploma registrado', norma: 'Ley 19.587', obligatorio: true, vence: false },
  { categoria: 'Seguros y Fiscal', nombre: 'Seguro de Accidentes Personales (AP) / Responsabilidad Civil', norma: 'Requisito ingreso a obra', obligatorio: true, vence: true },
  { categoria: 'Seguros y Fiscal', nombre: 'Constancia de inscripción AFIP / Monotributo', norma: 'Requisito comercial', obligatorio: true, vence: true },
  { categoria: 'Salud y Aptitud', nombre: 'Aptitud médica / Examen preocupacional o periódico', norma: 'Res. SRT 37/10', obligatorio: true, vence: true },
  { categoria: 'Formación Continua', nombre: 'Certificados de capacitación (Altura, Res. 61/23, Esp. Confinados, etc.)', norma: 'Res. SRT 61/23', obligatorio: false, vence: true },
  { categoria: 'Identificación', nombre: 'Copia de DNI / Carnet de conducir (si ingresa con vehículo)', norma: 'Control de acceso', obligatorio: true, vence: true }
];
