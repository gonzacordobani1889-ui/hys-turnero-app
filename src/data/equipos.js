// src/data/equipos.js
// Tipos de equipo/activo y su checklist de inspección en campo.
// Cada equipo registrado en la app usa una de estas plantillas; al inspeccionarlo
// se abre el checklist correspondiente (escaneando su QR o desde el listado).

export const TIPOS_EQUIPO = [
  {
    id: 'matafuego',
    nombre: 'Matafuego ABC',
    icono: 'Flame',
    checks: [
      'Ubicado en lugar visible, señalizado y de fácil acceso',
      'Cartel de señalización e instrucciones de uso presentes',
      'Manómetro en zona verde (presión correcta)',
      'Precinto y seguro de la válvula intactos',
      'Manguera y boquilla sin fisuras ni obstrucciones',
      'Cilindro sin abolladuras, corrosión ni pérdidas',
      'Tarjeta de control con carga y mantenimiento vigentes (IRAM 3517)',
      'Soporte o base firme y a altura reglamentaria',
      'Sin obstáculos en un radio de 1 m alrededor'
    ]
  },
  {
    id: 'tablero',
    nombre: 'Tablero eléctrico',
    icono: 'Zap',
    checks: [
      'Tapa y cerradura presentes; tablero cerrado y señalizado',
      'Disyuntor diferencial de 30 mA operativo (prueba funcional)',
      'Puesta a tierra (PAT) verificada y conectada',
      'Cableado aislado, sin empalmes precarios ni conductores expuestos',
      'Fichas, tomas y borneras en buen estado',
      'Señalización de riesgo eléctrico visible',
      'Acceso libre y sin materiales combustibles alrededor',
      'Protecciones mecánicas y puesta a tierra de carcasas'
    ]
  },
  {
    id: 'autoelevador',
    nombre: 'Autoelevador / montacargas',
    icono: 'Forklift',
    checks: [
      'Luces, balizas y bocina operativas',
      'Frenos de servicio y de estacionamiento funcionando',
      'Horquillas sin fisuras, deformaciones ni desgaste excesivo',
      'Sistema hidráulico y cadenas sin pérdidas ni holguras',
      'Cinturón de seguridad presente y en buen estado',
      'Neumáticos o ruedas en estado correcto',
      'Alarma de retroceso y espejos retrovisores operativos',
      'Carga máxima y centro de carga indicados en el equipo',
      'Operador con habilitación vigente'
    ]
  },
  {
    id: 'amoladora',
    nombre: 'Amoladora angular',
    icono: 'Disc3',
    checks: [
      'Disco en buen estado: sin fisuras, quemaduras ni desgaste excesivo',
      'Carcasa protectora del disco colocada y firme',
      'Mango auxiliar instalado y ajustado',
      'Cable de alimentación y ficha sin cortes ni peladuras',
      'Llave de bloqueo de eje presente',
      'Interruptor acciona y retorna correctamente'
    ]
  },
  {
    id: 'eslinga',
    nombre: 'Eslinga / estrobo y grilletes',
    icono: 'Cable',
    checks: [
      'Etiqueta de capacidad de carga legible',
      'Sin cortes, quemaduras, nudos ni desgaste',
      'Ganchos y grilletes con pestillo de seguridad operativo',
      'Sin deformaciones ni corrosión en accesorios',
      'Ángulo de izaje dentro del rango seguro'
    ]
  },
  {
    id: 'andamio',
    nombre: 'Andamio tubular',
    icono: 'Construction',
    checks: [
      'Base nivelada sobre suelo firme con placas de apoyo',
      'Barandas superior (1 m) y media (0,50 m) colocadas',
      'Zócalo perimetral de 15 cm instalado',
      'Tablones completos, trabados y sin roturas',
      'Arriostramientos y cruces de San Andrés colocados',
      'Amarres a la estructura cada nivel y sin holguras',
      'Acceso seguro a la plataforma (escalera o escalera fija)',
      'Identificación del andamio y última inspección visible',
      'Zona inferior delimitada y señalizada',
      'Ruedas con freno bloqueadas (si corresponde)'
    ]
  },
  {
    id: 'generico',
    nombre: 'Equipo o herramienta en general',
    icono: 'Wrench',
    checks: [
      'Estado general del equipo y protecciones en buen estado',
      'Cableado, mangueras y conexiones sin daños',
      'Señalización e identificación del equipo presente',
      'EPP específico disponible y en buen estado',
      'Acceso y zona de trabajo despejados',
      'Sin daños, fugas ni anomalías visibles'
    ]
  }
];

export function obtenerPlantillaEquipo(tipoId) {
  return TIPOS_EQUIPO.find((t) => t.id === tipoId) || TIPOS_EQUIPO[TIPOS_EQUIPO.length - 1];
}

export function nombreTipoEquipo(tipoId) {
  return obtenerPlantillaEquipo(tipoId).nombre;
}
