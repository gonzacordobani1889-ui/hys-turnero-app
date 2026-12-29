// src/data/normas.js
// Biblioteca legal de HyS Panel (v1, Fase A).
// Cada ficha resume la norma, marca los puntos clave y enlaza la fuente oficial.
// En las normas con `contenido` se incluye un extracto fiel de la norma (ver `notaTexto`).
// La biblioteca viaja embebida en la app para funcionar sin internet.
// IMPORTANTE: no es asesoramiento legal; verificar vigencia en la fuente oficial.

export const NORMAS = [
  {
    id: 'ley-19587',
    codigo: 'Ley 19.587',
    tipo: 'Ley',
    organismo: 'Poder Ejecutivo Nacional',
    titulo: 'Higiene y Seguridad en el Trabajo',
    anio: 1972,
    estado: 'vigente',
    etiquetas: ['general', 'obligaciones', 'capacitación', 'EPP'],
    resumen:
      'Marco general de la higiene y seguridad en el trabajo en todo el territorio argentino. Define las obligaciones de empleadores y trabajadores y los principios de prevención.',
    puntosClave: [
      'Art. 8°: el empleador debe adoptar y poner en práctica las medidas adecuadas de higiene y seguridad, incluido el suministro y mantenimiento de los equipos de protección personal.',
      'Art. 10°: obligaciones del empleador; el Inc. D exige instruir al personal en materia de prevención de accidentes y enfermedades profesionales. Es la base de las constancias de capacitación.',
      'Art. 7°: factores a considerar (equipos de protección individual, riesgos, condiciones ambientales, etc.).',
      'Se reglamenta por el Dec. 351/79 (industria y comercio) y el Dec. 911/96 (construcción).'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/ley-19587-17612',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'dec-351-79',
    codigo: 'Dec. 351/79',
    tipo: 'Decreto',
    organismo: 'Poder Ejecutivo Nacional',
    titulo: 'Reglamento de Higiene y Seguridad en el Trabajo',
    anio: 1979,
    estado: 'vigente',
    etiquetas: ['general', 'mediciones', 'EPP', 'capacitación'],
    resumen:
      'Reglamento general de la Ley 19.587 para la industria y el comercio. Desarrolla las condiciones de higiene y seguridad: locales, iluminación, ruido, ventilación, riesgo eléctrico, máquinas, EPP, capacitación, entre otros.',
    puntosClave: [
      'Desarrolla las obligaciones de la Ley 19.587 y los valores/condiciones exigibles.',
      'Base de los protocolos de medición (iluminación, ruido, ergonomía, puesta a tierra).',
      'Contiene las exigencias de orden y limpieza, instalaciones eléctricas, máquinas y herramientas y elementos de protección personal.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/decreto-351-1979-1392',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'dec-911-96',
    codigo: 'Dec. 911/96',
    tipo: 'Decreto',
    organismo: 'Poder Ejecutivo Nacional',
    titulo: 'Reglamento de Higiene y Seguridad para la Industria de la Construcción',
    anio: 1996,
    estado: 'vigente',
    etiquetas: ['construcción', 'altura', 'programa de seguridad', 'legajo'],
    resumen:
      'Reglamento específico de la construcción. Regula las obligaciones del comitente, contratista principal y subcontratistas, el Programa de Seguridad, el legajo técnico, los servicios de HyS y las medidas de seguridad para trabajos en altura, excavaciones, demoliciones, izaje, etc.',
    puntosClave: [
      'Art. 6°: coordinación de HyS cuando hay varios contratistas; responsabilidad del contratista principal o del comitente.',
      'Art. 53° y siguientes: trabajos en altura (protecciones, andamios, escaleras, arneses).',
      'Art. 3°: sustituido por el Dec. 1057/03; facultades de la SRT para dictar normas complementarias.',
      'Se complementa con las Res. SRT 231/96, 51/97, 35/98, 319/99 y 61/23.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/decreto-911-1996-76272',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-231-96',
    codigo: 'Res. SRT 231/96',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Condiciones Básicas de Higiene y Seguridad en Obras de Construcción',
    anio: 1996,
    estado: 'vigente',
    etiquetas: ['construcción', 'legajo', 'programa de seguridad'],
    resumen:
      'Establece las condiciones básicas de Higiene y Seguridad en obras de construcción y el Legajo Técnico de la obra (Anexo I, art. 3°), donde se incorpora la documentación del Programa de Seguridad y las planillas de verificación.',
    puntosClave: [
      'Legajo Técnico de obra: documentación que debe permanecer en la obra.',
      'La Res. SRT 61/23 incorpora las Medidas de Seguridad en Altura y las planillas del Anexo III a este legajo.',
      'Punto de referencia de la constancia de visita y de las listas de verificación.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-231-1996-42662',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-51-97',
    codigo: 'Res. SRT 51/97',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Medidas de Seguridad Preventivas, Correctivas y de Control en las Obras de Construcción — Programa de Seguridad',
    anio: 1997,
    estado: 'vigente',
    etiquetas: ['construcción', 'programa de seguridad', 'visitas', 'constancias'],
    resumen:
      'Obliga a comunicar el inicio de obra a la ART con 5 días hábiles de anticipación y a confeccionar el Programa de Seguridad (Legajo Técnico) en los casos previstos. Define el contenido mínimo del Programa y el mecanismo de verificación de las visitas de la ART.',
    puntosClave: [
      'Art. 1°: aviso de inicio de obra a la ART con 5 días hábiles de anticipación.',
      'Art. 2°: Programa de Seguridad para excavación, demolición, obras de más de 1.000 m² o 4 m de altura, tareas cerca de líneas energizadas y otras que la ART considere.',
      'Anexo I (contenido mínimo): nómina del personal, identificación de empresa y ART, fecha, descripción de la obra y etapas, riesgos generales y específicos por etapa, medidas por etapa y firmas de empleador, director de obra y responsable de HyS; aprobación por profesional de la ART.',
      'Anexo I (verificación): la ART deja constancias de la visita con identificación del establecimiento, fecha, tareas realizadas, actividades en curso, objetivos y plazos, y firma del técnico y de un representante del empleador.'
    ],
    contenido: `ANEXO I — PROGRAMA DE SEGURIDAD PARA LA ACTIVIDAD DE LA CONSTRUCCIÓN

COMO MÍNIMO DEBERÁ CUMPLIR Y CONTENER LO SIGUIENTE:
a) Se confeccionará un programa por obra o emprendimiento, ya sea que el empleador participe como contratista principal o como subcontratista, según el art. 6° del Anexo del Dec. 911/96.
b) Contendrá la nómina del personal que trabajará en la obra y será actualizado inmediatamente en casos de altas y bajas.
c) Contará con identificación de la Empresa del Establecimiento y de la Aseguradora.
d) Fecha de confección del Programa de Seguridad.
e) Descripción de la obra y sus etapas constructivas con fechas probables de ejecución.
f) Enumeración de los riesgos generales y específicos previstos por etapas.
g) Deberá contemplar cada etapa de obra e indicar las medidas de seguridad a adoptar para controlar los riesgos previstos.
h) Será firmado por el Empleador, el Director de obra y el responsable de higiene y seguridad de la obra, y será aprobado por un profesional en higiene y seguridad de la Aseguradora.

MECANISMO DE VERIFICACIÓN
1) Las Aseguradoras deberán establecer un plan de visitas para verificar el cumplimiento de los programas de seguridad en cada obra. Dicho plan responderá a las características, etapas y riesgos de cada una y deberá establecerse antes del inicio de obra, adjuntándolo al Programa de Seguridad.
2) Cuando realicen las visitas de verificación, las aseguradoras dejarán constancias de la actividad realizada, las observaciones y mejoras indicadas, como así también del seguimiento sobre el cumplimiento de esas mejoras. Estas constancias también serán adjuntadas al Programa de Seguridad de la obra y como mínimo contendrán:
- la identificación del establecimiento,
- la fecha de la visita,
- las tareas realizadas por el personal de la Aseguradora,
- las actividades que se desarrollaban en ese momento en la obra,
- los objetivos y plazos establecidos cuando corresponda,
- la firma del técnico o profesional y un representante del empleador.
Para cada visita que el profesional de la Aseguradora efectúe a la obra, se deberá confeccionar un informe por duplicado, quedando una copia en poder del empleador y otra en poder de la Aseguradora.
3) Cuando durante las verificaciones las aseguradoras detecten incumplimientos al Programa de Seguridad o que éste no contemple la totalidad de las medidas preventivas necesarias, procederá a solicitar que se efectúen las correcciones pertinentes de inmediato o en un plazo máximo de quince (15) días, según la Res. SRT 231/96.`,
    notaTexto: 'Extracto del Anexo I de la Res. SRT 51/97. El texto completo y los artículos están en la fuente oficial.',
    urlOficial: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/44588/norma.htm',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-35-98',
    codigo: 'Res. SRT 35/98',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Coordinación del Programa de Seguridad Único en obras de construcción',
    anio: 1998,
    estado: 'vigente',
    etiquetas: ['construcción', 'programa de seguridad', 'contratistas'],
    resumen:
      'Establece que el contratista principal o el comitente coordinará un Programa de Seguridad Único para toda la obra, que contemple las tareas de su personal y de las subcontratistas. Cada subcontratista igualmente presenta su Programa a su ART.',
    puntosClave: [
      'Programa de Seguridad Único para la obra, coordinado por el contratista principal o el comitente.',
      'Cada subcontratista mantiene la obligación de notificar el inicio de obra y presentar su Programa a su ART, adaptado al Programa Único.',
      'El Servicio de Prevención de la ART del contratista principal controla el cumplimiento general; el de cada subcontratista controla a su personal y eleva informe de visita.',
      'Base de los formatos de control de contratistas y coordinación documental.'
    ],
    contenido: `Art. 1° — A los efectos de cumplimentar lo normado por los arts. 2° y 3° de la Res. SRT 51/97, el empleador de la construcción que actúe como contratista principal o el comitente coordinará un Programa de Seguridad Único para toda la obra, que deberá contemplar todas las tareas que fueren a realizarse, tanto por su personal como por el de las empresas subcontratistas. Si hubiere más de un contratista principal, la confección del Programa deberá ser acordada por dichos contratistas.

Art. 2° — Lo dispuesto no exime a los empleadores que actúen como subcontratistas de la notificación del inicio de obra (art. 1° de la Res. SRT 51/97), ni de confeccionar y presentar ante su ART el Programa de Seguridad (art. 2° de la Res. 51/97), debiendo adaptarse al Programa de Seguridad Único.

Art. 4° — A los efectos del mecanismo de verificación del Anexo I de la Res. SRT 51/97, el Servicio de Prevención de la ART del contratista principal (o de cada contratista principal) será responsable de controlar el cumplimiento general del Programa de Seguridad Único. El Servicio de Prevención de la ART de cada subcontratista será responsable de controlar el cumplimiento del Programa en lo atinente a su personal, debiendo elevar un informe de visita a obra al Director de obra y/o al contratista principal o comitente y al responsable de Higiene y Seguridad de éstos.

Art. 5° — El inciso b) del Anexo I de la Res. SRT 51/97 se refiere a la nómina del personal que dará comienzo a la obra, la que luego deberá completarse y actualizarse con las altas y bajas.`,
    notaTexto: 'Extracto de la Res. SRT 35/98 (arts. 1°, 2°, 4° y 5°).',
    urlOficial: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/50000-54999/50188/norma.htm',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-319-99',
    codigo: 'Res. SRT 319/99',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Servicio de Higiene y Seguridad obligatorio para comitentes y contratistas principales en la construcción',
    anio: 1999,
    estado: 'vigente',
    etiquetas: ['construcción', 'servicio de HyS', 'programa de seguridad', 'contratistas'],
    resumen:
      'Establece que las personas físicas o jurídicas que actúen como comitentes o contratistas principales en obras de construcción deben implementar obligatoriamente un Servicio de Higiene y Seguridad. Regula además los Programas de Seguridad para obras repetitivas y de corta duración y su vigencia.',
    puntosClave: [
      'Servicio de HyS obligatorio para comitentes o contratistas principales en obras comprendidas en el Dec. 911/96.',
      'Define el concepto de obra repetitiva y de corta duración y su régimen de Programa de Seguridad (validez de 6 meses, renovable).',
      'Obligaciones de coordinación y control; se apoya en las Res. SRT 51/97 y 35/98.',
      'Referencia habitual en planillas de control de contratistas y constancias de servicio.'
    ],
    urlOficial: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/55000-59999/59941/norma.htm',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-61-23',
    codigo: 'Res. SRT 61/23',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Medidas de Seguridad en Altura — Anexos I, II y III',
    anio: 2023,
    estado: 'vigente',
    etiquetas: ['altura', 'construcción', 'checklists', 'PTS', 'oficial'],
    resumen:
      'Aprueba las "Medidas de Seguridad en Altura" (Anexo I), el "Glosario y definiciones" (Anexo II) y las "Planillas de listas de verificación de equipos operativos" (Anexo III): silletas, andamios fijos/móviles, andamios colgantes, PEMP, sistemas de arresto de caídas personales y trabajos en postes. La documentación se incorpora al legajo técnico de obra.',
    puntosClave: [
      'Anexo I: Medidas de Seguridad en Altura. Incluye el Permiso de Trabajo Seguro (PTS) diario para trabajos en altura y las planillas del Anexo III como parte del PTS.',
      'Anexo II: glosario y definiciones relacionadas con trabajos en altura.',
      'Anexo III: planillas oficiales de verificación de equipos operativos (silletas, andamios fijos/móviles, andamios colgantes, PEMP, sistemas de arresto de caídas personales y trabajos en postes).',
      'Art. 3°: la documentación del Anexo I debe incorporarse al Legajo Técnico de obra (Res. SRT 231/96, art. 3° del Anexo I).',
      'Art. 8°: entrada en vigencia a los 90 días de su publicación (B.O. 06/12/2023).',
      'El PTS y las planillas se aplican a trabajos en altura en construcción; para empresas PESE aplican las previsiones de la Res. SRT 363/16.'
    ],
    contenido: `Res. SRT 61/2023 — RESOL-2023-61-APN-SRT#MT (B.O. 06/12/2023)

ARTÍCULO 1°.- Apruébanse las "MEDIDAS DE SEGURIDAD EN ALTURA" que como Anexo I IF-2023-144412295-APN-GP#SRT forma parte de la presente resolución.

ARTÍCULO 2°.- Establécese que cuando se ejecuten trabajos en altura los Empleadores deberán adoptar las medidas de prevención que se detallan en el Anexo I "MEDIDAS DE SEGURIDAD EN ALTURA" aprobado por el artículo 1°.

ARTÍCULO 3°.- Estipúlase que la documentación prevista en el Anexo I debe incorporarse al Legajo Técnico de obra, previsto en el artículo 3° del Anexo I de la Resolución S.R.T. Nº 231/96.

ARTÍCULO 4°.- Apruébase el Anexo II "GLOSARIO Y DEFINICIONES RELACIONADAS A LOS TRABAJOS EN ALTURA".

ARTÍCULO 5°.- Apruébase el Anexo III "PLANILLAS DE LISTAS DE VERIFICACIÓN DE EQUIPOS OPERATIVOS": SILLETAS, ANDAMIOS FIJOS/MÓVILES, ANDAMIOS COLGANTES, PLATAFORMAS ELEVADORAS MÓVILES DE PERSONAS (PEMP), EQUIPOS DE TRABAJO EN ALTURA - SISTEMAS DE ARRESTO DE CAÍDAS PERSONALES - y TRABAJOS EN POSTES.

ARTÍCULO 6°.- Las medidas detalladas complementan las medidas de seguridad relacionadas con los trabajos en altura estipuladas en el Decreto Nº 911/96 y la normativa vigente vinculada.

ARTÍCULO 7°.- Facúltase a la Gerencia de Prevención para dictar las normas complementarias necesarias.

ARTÍCULO 8°.- La presente resolución entrará en vigencia a los NOVENTA (90) días de su publicación en el Boletín Oficial.

ARTÍCULO 9°.- Comuníquese, publíquese, dése a la Dirección Nacional del Registro Oficial y archívese.`,
    notaTexto: 'Artículos de la Res. SRT 61/23 (texto de la resolución). Los Anexos I, II y III se consultan en los enlaces oficiales.',
    anexos: [
      {
        titulo: 'Anexo I — Medidas de Seguridad en Altura (PDF oficial)',
        url: 'https://www.argentina.gob.ar/normativa/394625_res61-1_pdf/archivo'
      },
      {
        titulo: 'Anexo II — Glosario y definiciones (PDF oficial)',
        url: 'https://www.argentina.gob.ar/normativa/394625_res61-2_pdf/archivo'
      },
      {
        titulo: 'Anexo III — Planillas de listas de verificación (PDF oficial)',
        url: 'https://www.argentina.gob.ar/normativa/394625_res61-3_pdf/archivo'
      }
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-61-2023-394625/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-299-11',
    codigo: 'Res. SRT 299/11',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Provisión de Elementos de Protección Personal — Constancia de Entrega de Ropa de Trabajo y EPP',
    anio: 2011,
    estado: 'vigente',
    etiquetas: ['EPP', 'formulario obligatorio', 'oficial'],
    resumen:
      'Adopta las reglamentaciones para la provisión de elementos de protección personal confiables. Crea el formulario "Constancia de Entrega de Ropa de Trabajo y Elementos de Protección Personal" con su instructivo, de utilización obligatoria y con un formulario por cada trabajador.',
    puntosClave: [
      'Formulario obligatorio: un formulario por trabajador.',
      'Campos definidos en el instructivo: razón social, CUIT, domicilio, localidad, código postal y provincia; nombre y apellido del trabajador, DNI y puesto de trabajo; EPP requerido según el puesto; producto, tipo/modelo, marca, certificación sí/no, cantidad y fecha de entrega; firma del trabajador; observaciones.',
      'Los EPP deben estar certificados conforme a las normas de calidad y seguridad aplicables.',
      'El empleador debe registrar la entrega y el trabajador firmar la constancia.',
      'Nuestro módulo actual de EPP debe alinearse a estos campos (pendiente de actualización).'
    ],
    contenido: `OBJETO: adoptar las reglamentaciones que procuren la provisión de elementos de protección personal confiables a los trabajadores, conforme los arts. 7° inc. d) y 8° inc. c) de la Ley 19.587 y el art. 5° inc. l) de la misma ley.

FORMULARIO: "CONSTANCIA DE ENTREGA DE ROPA DE TRABAJO Y ELEMENTOS DE PROTECCIÓN PERSONAL"
- Utilización obligatoria.
- Un formulario por cada trabajador.
- Campos (instructivo): 1) razón social de la empresa; 2) CUIT; 3) domicilio; 4) localidad; 5) código postal; 6) provincia; 7) nombre y apellido del trabajador; 8) DNI; 9) puesto de trabajo; 10) elemento de protección personal requerido según el puesto de trabajo; 11) producto; 12) tipo/modelo; 13) marca; 14) certificación SÍ/NO; 15) cantidad; 16) fecha de entrega; 17) firma del trabajador; 18) observaciones.
- El formulario debe confeccionarse en dos ejemplares: uno para el empleador y otro para el trabajador (según el instructivo).`,
    notaTexto: 'Extracto y campos del formulario de la Res. SRT 299/11 (Anexo).',
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-299-2011-180669/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-503-14',
    codigo: 'Res. SRT 503/14',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Trabajos en excavaciones — medidas de seguridad',
    anio: 2014,
    estado: 'vigente',
    etiquetas: ['construcción', 'excavaciones', 'planillas'],
    resumen:
      'Establece medidas de seguridad para trabajos en excavaciones en la construcción: protecciones, entibaciones, taludes, acceso, señalización, control de riesgos y planillas de verificación.',
    puntosClave: [
      'Protecciones contra derrumbes, entibaciones y control de taludes.',
      'Orden de trabajo, respaldo de instalaciones y posición de acopios.',
      'Base de los checklists de excavación.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%c3%b3n-503-2014-227747/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-84-12',
    codigo: 'Res. SRT 84/12',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Protocolo de medición de iluminación',
    anio: 2012,
    estado: 'vigente',
    etiquetas: ['mediciones', 'iluminación', 'protocolo'],
    resumen:
      'Aprueba el protocolo para la medición de iluminación en los lugares de trabajo y la determinación de los valores exigibles.',
    puntosClave: [
      'Metodología de medición, instrumentos y puntos de muestreo.',
      'Valores mínimos de iluminación según tipo de tarea.',
      'Planilla de medición y registros.'
    ],
    urlOficial: 'https://www.srt.gob.ar/wp-content/uploads/2016/04/Rs84-12_Protocolo_Iluminacion_Anexo.pdf',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-85-12',
    codigo: 'Res. SRT 85/12',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Protocolo de medición de ruido',
    anio: 2012,
    estado: 'vigente',
    etiquetas: ['mediciones', 'ruido', 'protocolo'],
    resumen:
      'Aprueba el protocolo para la medición y evaluación de ruido en el ambiente laboral y los niveles de exposición.',
    puntosClave: [
      'Metodología de medición (dosimetría/sonometría) y criterios de valoración.',
      'Nivel de presión sonora y nivel de exposición.',
      'Informe de medición y planilla de registro.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/norma-193617/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-886-15',
    codigo: 'Res. SRT 886/15',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Protocolo de medición de ergonomía',
    anio: 2015,
    estado: 'vigente',
    etiquetas: ['mediciones', 'ergonomía', 'protocolo'],
    resumen:
      'Aprueba el protocolo de medición de ergonomía para el análisis de los puestos de trabajo y la evaluación de riesgos ergonómicos.',
    puntosClave: [
      'Identificación de factores de riesgo ergonómico.',
      'Metodología de evaluación y planilla de registro.',
      'Relación con el RGRL y con las medidas correctivas.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/norma-246272/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-900-15',
    codigo: 'Res. SRT 900/15',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Protocolo de medición de puesta a tierra',
    anio: 2015,
    estado: 'vigente',
    etiquetas: ['mediciones', 'puesta a tierra', 'protocolo'],
    resumen:
      'Aprueba el protocolo para la medición de la resistencia de puesta a tierra y la verificación de las instalaciones eléctricas.',
    puntosClave: [
      'Metodología de medición y equipos.',
      'Registro de valores y verificaciones.',
      'Planilla de medición de PAT.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-900-2015-246348/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-37-10',
    codigo: 'Res. SRT 37/10',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Relevamiento de Agentes de Riesgo (RAR)',
    anio: 2010,
    estado: 'vigente',
    etiquetas: ['relevamientos', 'RAR', 'riesgo'],
    resumen:
      'Establece el Relevamiento de Agentes de Riesgo (RAR) que deben realizar las ART para identificar agentes de riesgo presentes en los establecimientos.',
    puntosClave: [
      'Relevamiento de agentes de riesgo por establecimiento.',
      'Plazos y contenidos del relevamiento.',
      'Formulario RAR como documentación exigible en la obra.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%c3%b3n-37-2010-163171/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-463-09',
    codigo: 'Res. SRT 463/09',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Relevamiento General de Riesgos Laborales (RGRL)',
    anio: 2009,
    estado: 'vigente',
    etiquetas: ['relevamientos', 'RGRL', 'riesgo'],
    resumen:
      'Aprueba la Solicitud de Afiliación, el Contrato Tipo de Afiliación y el Relevamiento General de Riesgos Laborales (RGRL). Modificada por la Res. SRT 529/09.',
    puntosClave: [
      'RGRL por establecimiento, actualización y presentación ante la ART.',
      'Determina los riesgos y las obligaciones del empleador.',
      'Formulario RGRL como documentación exigible en la obra.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%c3%b3n-463-2009-167725/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-552-01',
    codigo: 'Res. SRT 552/01',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Programa Trabajo Seguro para Todos',
    anio: 2001,
    estado: 'vigente',
    etiquetas: ['construcción', 'programa', 'seguridad'],
    resumen:
      'Crea el Programa Trabajo Seguro para Todos, orientado a la prevención en la construcción mediante la aplicación de programas de seguridad y la coordinación de acciones.',
    puntosClave: [
      'Antecedente del régimen de Programas de Seguridad en la construcción.',
      'Citada por la Res. SRT 61/23.',
      'Base histórica de la documentación de seguridad en obra.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-552-2001-70120/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-3194-14',
    codigo: 'Res. SRT 3194/14',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Base Única de Establecimientos y de Visitas',
    anio: 2014,
    estado: 'vigente',
    etiquetas: ['visitas', 'establecimientos', 'registros'],
    resumen:
      'Crea la Base Única de Establecimientos y de Visitas de la SRT, que registra los establecimientos y las visitas de los servicios de prevención de las ART.',
    puntosClave: [
      'Registro de establecimientos y visitas de las ART.',
      'Cite por la Res. SRT 61/23.',
      'Antecedente de las constancias de visita.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-3194-2014-236473/texto',
    verificadoEn: '2026-12-29'
  },
  {
    id: 'res-srt-363-16',
    codigo: 'Res. SRT 363/16',
    tipo: 'Resolución',
    organismo: 'Superintendencia de Riesgos del Trabajo',
    titulo: 'Programa de Empleadores con Siniestralidad Elevada (P.E.S.E.)',
    anio: 2016,
    estado: 'vigente',
    etiquetas: ['PESE', 'programa', 'construcción'],
    resumen:
      'Crea el Programa de Empleadores con Siniestralidad Elevada (P.E.S.E.), con exigencias adicionales de gestión de la seguridad para los empleadores alcanzados.',
    puntosClave: [
      'Los checklists de la Res. SRT 61/23 incluyen la verificación de permanencia del Servicio de HyS para empresas alcanzadas por el PESE.',
      'Implica mayores obligaciones de documentación y gestión.',
      'Verificar si la empresa está alcanzada.'
    ],
    urlOficial: 'https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-363-2016-264932/texto',
    verificadoEn: '2026-12-29'
  }
];

export const ETIQUETAS_NORMAS = [
  { id: 'general', label: 'General' },
  { id: 'construcción', label: 'Construcción' },
  { id: 'altura', label: 'Trabajo en altura' },
  { id: 'EPP', label: 'EPP' },
  { id: 'capacitación', label: 'Capacitación' },
  { id: 'programa de seguridad', label: 'Programa de seguridad' },
  { id: 'visitas', label: 'Visitas y constancias' },
  { id: 'mediciones', label: 'Mediciones' },
  { id: 'checklists', label: 'Checklists' },
  { id: 'RAR', label: 'RAR' },
  { id: 'RGRL', label: 'RGRL' },
  { id: 'legajo', label: 'Legajo técnico' }
];

export function getNorma(id) {
  return NORMAS.find((n) => n.id === id) || null;
}

export function codigosBaseLegal(ids = []) {
  return ids
    .map((id) => getNorma(id)?.codigo)
    .filter(Boolean)
    .join(' · ');
}

export const AVISO_LEGAL =
  'Biblioteca normativa de consulta. No constituye asesoramiento legal. Verificar vigencia y texto oficial antes de usar una planilla.';
