// src/data/planillas.js
// Plantillas oficiales para:
//  1. Constancia de Visita en HyS (26 ítems: Documentación 1-13 + Condiciones 14-26)
//  2. Control de Contratistas (18 ítems: Res. 35/98, 51/97, 319/99 y 61/23)
//  3. Permisos de Trabajo Específicos por categoría (incluye Res. SRT 61/23 para Altura)

export const ITEMS_VISITA_DOCUMENTACION = [
  'Contrato con ART',
  'Procedimiento de trabajo seguro para distintas etapas',
  'Planilla de EPPs',
  'Formulario RAR',
  'Formulario RGRL',
  'Medición de iluminación',
  'Medición de ruido',
  'Entrega de credenciales ART',
  'Medición de PAT (Puesta a tierra)',
  'Cronograma de capacitación y capacitaciones',
  'Visita de servicio de HyS',
  'Análisis bacteriológico del agua',
  'Infraestructura, baño, comedor, vestuario'
];

export const ITEMS_VISITA_CONDICIONES = [
  'Riesgo eléctrico',
  'Riesgo mecánico en las maquinarias',
  'Señalización de áreas críticas',
  'Cartelería de seguridad en las máquinas y sectores de trabajo',
  'Cartel de la ART',
  'Botiquín y matafuego',
  'Izaje de cargas, autoelevadores',
  'Barandas, cubiertas en el suelo, desniveles',
  'Ventilación e iluminación',
  'Salidas de emergencia, plan de evacuación',
  'Depósito de combustibles',
  'Máquinas y herramientas',
  'Almacenamiento, circulación'
];

export const ITEMS_CONTROL_CONTRATISTAS = [
  'Nómina de personal / Certif. ART / Certif. AP',
  'Cláusula de no repetición',
  'Legajo técnico / AIO / PS aprobado',
  'Registro de actividades Serv. H y S',
  'Programa de capacitación y registros',
  'Registros de entrega de ropa de trabajo y EPP',
  'Uso y conservación ropa de trabajo y EPP',
  'Cartelería / iluminación y señalización',
  'Orden y limpieza / almacenamiento',
  'Máquinas y herramientas (conservación y protecciones)',
  'Equipos para izaje (aparejos, guinches, montacargas, etc.)',
  'Trabajo en altura (protecciones, andamios, escaleras, etc.)',
  'Res. 61/23 (R.T.A., permiso diario, capacitación 5 min, etc.)',
  'Res. 61/23 (check equipos, check arneses, anclajes, etc.)',
  'Electricidad (tableros, prolongaciones, etc.)',
  'Obrador y servicios sanitarios',
  'Extintor ABC 10 kg y botiquín 1° auxilios',
  'Excavaciones y derrumbes'
];

export const PERMISOS_TRABAJO = [
  {
    id: 'permiso-altura',
    categoriaId: 'altura',
    titulo: 'Permiso Diario de Trabajo en Altura',
    codigoPrefijo: 'PTA',
    normativa: 'Res. SRT 61/23 · Dec. 911/96 (Arts. 53-61) · IRAM 3622-1',
    resumen: 'Obligatorio en forma diaria para trabajos iguales o superiores a 6 m (Res. SRT 61/23) y recomendado desde 2 m.',
    requiereAltura: true,
    capacitacionSugeridaId: 'altura',
    verificaciones: [
      'Charla operativa previa (5 min) sobre riesgos inherentes realizada y registrada',
      'Procedimiento de Trabajo Seguro (PTS) incluido en el Programa de Seguridad aprobado por ART',
      'Responsable de la tarea en altura presente en el frente de trabajo',
      'Plan de rescate en altura definido, socializado y con equipo disponible',
      'Arnés integral certificado (IRAM 3622-1) con dispositivo antitrauma y costuras verificadas',
      'Cabo doble en "Y" con amortiguador de impacto y mosquetones con doble traba',
      'Puntos de anclaje / líneas de vida independientes verificados (resistencia >= 22 kN)',
      'Casco con mentonera ajustada y calzado antideslizante',
      'Andamio/plataforma/PEMP inspeccionado (Anexo III Res. 61/23): nivelación, barandas y zócalos',
      'Zona inferior delimitada con vallas o malla naranja contra caída de objetos',
      'Condiciones climáticas aptas (viento < 40 km/h, sin lluvia ni tormenta eléctrica)'
    ]
  },
  {
    id: 'permiso-excavacion',
    categoriaId: 'excavacion',
    titulo: 'Permiso de Trabajo en Excavaciones y Zanjas',
    codigoPrefijo: 'PTX',
    normativa: 'Res. SRT 503/14 · Dec. 911/96 (Arts. 138-160) · Res. SRT 550/11',
    resumen: 'Control diario previo al ingreso a zanjas, submuraciones, pozos y movimientos de suelo.',
    capacitacionSugeridaId: 'excavacion',
    verificaciones: [
      'Relevamiento y planos de interferencias subterráneas verificados (gas, luz, agua, cloacas)',
      'Charla operativa previa sobre riesgos de derrumbe y evacuación',
      'Entibamiento, apuntalamiento o talud seguro colocado (obligatorio > 1,20 m)',
      'Material extraído acopiado a más de 0,60 m del borde superior',
      'Escaleras de acceso y escape ubicadas cada 7,5 m de recorrido',
      'Vallado rígido y malla naranja perimetral instalados',
      'Inspección de grietas, filtraciones o desmoronamientos tras lluvias o vibraciones',
      'EPP completo: casco, botas de seguridad y chaleco de alta visibilidad'
    ]
  },
  {
    id: 'permiso-electrico',
    categoriaId: 'electrico',
    titulo: 'Permiso de Riesgo Eléctrico y Bloqueo LOTO',
    codigoPrefijo: 'PTE',
    normativa: 'Dec. 911/96 (Arts. 79-90) · AEA 90364 · Res. SRT 3068/14',
    resumen: 'Consignación y verificación de las cinco reglas de oro antes de intervenir tableros o líneas.',
    capacitacionSugeridaId: 'electrico',
    verificaciones: [
      'Personal habilitado y autorizado para la intervención eléctrica',
      '1ª Regla: Corte efectivo y visible de todas las fuentes de energía',
      '2ª Regla: Bloqueo físico con candado personal y tarjeta "NO OPERAR" (LOTO)',
      '3ª Regla: Verificación de ausencia de tensión con instrumento probado',
      '4ª Regla: Puesta a tierra y en cortocircuito cuando corresponda',
      '5ª Regla: Señalización y delimitación de la zona de trabajo',
      'Herramientas manuales aisladas 1000V (IRAM-IEC 60900) y guantes dieléctricos vigentes',
      'Tablero provisorio con disyuntor diferencial de 30 mA y PAT operativa'
    ]
  },
  {
    id: 'permiso-confinado',
    categoriaId: 'confinado',
    titulo: 'Permiso de Ingreso a Espacios Confinados',
    codigoPrefijo: 'PTC',
    normativa: 'IRAM 3954 · Dec. 351/79 (Cap. 11) · Res. SRT 299/11',
    resumen: 'Habilitación obligatoria con monitoreo de atmósfera, vigía permanente y sistema de rescate.',
    capacitacionSugeridaId: 'confinado',
    verificaciones: [
      'Medición de atmósfera previa OK: O2 (19,5%-23,5%), LEL (<10%), CO y H2S en rango seguro',
      'Detector multigas calibrado para monitoreo continuo durante el ingreso',
      'Ventilación mecánica forzada en funcionamiento ininterrumpido',
      'Aislamiento de líneas y bloqueo de energías peligrosas (LOTO) aplicado',
      'Vigía exterior designado con comunicación visual y radial constante',
      'Trípode y cabrestante de rescate montados y conectados al arnés del ingresante',
      'Iluminación antiexplosiva de baja tensión (12V/24V)',
      'Protección respiratoria adecuada verificada y disponible'
    ]
  },
  {
    id: 'permiso-caliente',
    categoriaId: 'caliente',
    titulo: 'Permiso de Trabajo en Caliente (Fuego)',
    codigoPrefijo: 'PTF',
    normativa: 'Dec. 911/96 (Arts. 131-137) · Dec. 351/79 (Cap. 18) · IRAM 3517',
    resumen: 'Autorización para soldadura, oxicorte, amolado y uso de soplete con control de ignición.',
    capacitacionSugeridaId: 'caliente',
    verificaciones: [
      'Radio de 10 metros despejado de materiales combustibles/inflamables o cubierto con manta ignífuga',
      'Matafuegos ABC cargado, presurizado y con tarjeta IRAM 3517 vigente en el punto de trabajo',
      'Biombos o mamparas ignífugas instalados para contener proyección de chispas',
      'Cilindros de gas comprimido asegurados verticalmente con cadena y válvulas arrestallamas',
      'Mangueras, reguladores, cables y pinzas porta-electrodo en buen estado',
      'EPP completo de soldador (máscara, guantes descarne, delantal, polainas)',
      'Vigía / guardia posterior de 30 minutos asignado al finalizar la tarea'
    ]
  },
  {
    id: 'permiso-izaje',
    categoriaId: 'izaje',
    titulo: 'Permiso de Izaje de Cargas / Grúas',
    codigoPrefijo: 'PTI',
    normativa: 'Dec. 911/96 (Arts. 106-130) · IRAM 5378 · Res. SRT 550/11',
    resumen: 'Control de equipo, elementos de izaje, estabilidad del suelo y zona de exclusión.',
    capacitacionSugeridaId: 'izaje',
    verificaciones: [
      'Habilitación vigente del operador y verificación técnica del equipo de izaje',
      'Eslingas, cables y grilletes inspeccionados (sin cortes, deformaciones ni quemaduras)',
      'Pestillo de seguridad del gancho operativo',
      'Estabilizadores extendidos al 100% sobre tacos en suelo firme y nivelado',
      'Tabla de cargas verificada respecto al peso y radio de la maniobra',
      'Zona de exclusión delimitada — prohibido permanecer bajo carga suspendida',
      'Cuerdas guía (vientos) atadas a la carga para orientarla a distancia',
      'Señalero único (Rigger) identificado con chaleco de alta visibilidad'
    ]
  }
];
