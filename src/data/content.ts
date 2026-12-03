// Contenido editorial de la experiencia. Todo lo que no proviene del PPTX original es
// material creativo de ejemplo y se rotula como conceptual en la interfaz.

export type ChapterId =
  | 'inicio'
  | 'debate'
  | 'concepto'
  | 'convocatoria'
  | 'programa'
  | 'ciegas'
  | 'tribunal'
  | 'ecosistema'
  | 'cierre';

export const CHAPTERS: { id: ChapterId; label: string; short: string }[] = [
  { id: 'inicio', label: 'Todos tenemos una', short: 'Inicio' },
  { id: 'debate', label: 'El debate', short: 'Debate' },
  { id: 'concepto', label: 'La combinación perfecta', short: 'Concepto' },
  { id: 'convocatoria', label: 'Convocando sabores', short: 'Convocatoria' },
  { id: 'programa', label: 'Juzgando las combinaciones', short: 'Programa' },
  { id: 'ciegas', label: 'La prueba a ciegas', short: 'A ciegas' },
  { id: 'tribunal', label: 'El Tribunal del Sabor', short: 'Tribunal' },
  { id: 'ecosistema', label: 'Ecosistema de medios', short: 'Medios' },
  { id: 'cierre', label: 'Diferentes gustos', short: 'Cierre' },
];

export interface Debate {
  q: string;
  /** palabra que se estira en la pregunta */
  stretch: string;
  photo: string;
  yes: string;
  no: string;
  alt: string;
}

export const DEBATES: Debate[] = [
  { q: '¿La pizza lleva piña?', stretch: 'piña', photo: 'hero-pizza-pina', yes: 'La pizza sí lleva piña.', no: 'Ni de riesgos.', alt: 'Pizza hawaiana con trozos de piña y jamón sobre fondo azul' },
  { q: '¿La empanada va con ají?', stretch: 'ají', photo: 'hero-empanadas-aji', yes: 'La empanada va con ají.', no: 'Sola, como debe ser.', alt: 'Empanadas colombianas doradas junto a un cuenco de ají' },
  { q: '¿La hamburguesa lleva huevo?', stretch: 'huevo', photo: 'hero-hamburguesa-huevo', yes: 'La hamburguesa lleva huevo.', no: 'El huevo le sobra.', alt: 'Hamburguesa alta con tocineta y un huevo de yema dorada' },
  { q: '¿El chicharrón va con limón?', stretch: 'limón', photo: 'hero-chicharron-limon', yes: 'El chicharrón va con limón.', no: 'Le quita lo crocante.', alt: 'Chicharrón crocante con mitades de limón sobre tabla de madera' },
  { q: '¿Las crispetas son dulces o saladas?', stretch: 'dulces', photo: 'hero-crispetas', yes: 'Dulces, no saladas.', no: 'Saladas, de toda la vida.', alt: 'Dos vasos de crispetas: unas con caramelo y otras saladas' },
  { q: '¿El tamal se come con pan?', stretch: 'pan', photo: 'hero-tamal-pan', yes: 'El tamal se come con pan.', no: '¿Masa con masa? No.', alt: 'Tamal colombiano abierto sobre hoja de plátano, pan y chocolate' },
  { q: '¿La natilla va con buñuelo?', stretch: 'buñuelo', photo: 'hero-natilla-bunuelo', yes: 'La natilla se come con buñuelo.', no: 'La natilla manda sola.', alt: 'Canasta de buñuelos junto a un plato de natilla con canela' },
  { q: '¿La arepa lleva queso?', stretch: 'queso', photo: 'hero-arepa-queso', yes: 'La arepa lleva queso.', no: 'La arepa se respeta sola.', alt: 'Arepa asada abierta con queso derretido y mantequilla' },
];

export const FLOW = [
  { id: 'audiencia', title: 'Audiencia', line: 'Adultos que comparten la combinación que defienden.' },
  { id: 'combinaciones', title: 'Combinaciones', line: 'Las más populares, inesperadas y polémicas.' },
  { id: 'talentos', title: 'Talentos', line: 'Las voces de la emisora las ponen sobre la mesa.' },
  { id: 'debate', title: 'Debate', line: 'Defensa, ataque y veredicto al aire.' },
  { id: 'contenido', title: 'Contenido digital', line: 'Clips, historias y encuestas que siguen la conversación.' },
] as const;

export interface Category {
  id: string;
  label: string;
  photo: string;
  /** propuesta de ejemplo (ficticia) que un oyente podría enviar */
  sample: string;
  comments: string[];
}

export const CATEGORIES: Category[] = [
  { id: 'perros', label: 'Perros calientes', photo: 'hero-perro-caliente', sample: 'Perro con piña, papitas y doble queso. Sin salsa rosada.', comments: ['Con ensalada o no es perro', 'Papitas encima, siempre', 'Huevitos de codorniz: innegociable'] },
  { id: 'hamburguesas', label: 'Hamburguesas', photo: 'hero-hamburguesa-huevo', sample: 'Hamburguesa con huevo, maduro y tocineta.', comments: ['El maduro le da el toque', 'Huevo sí, piña jamás', 'Con queso doble o nada'] },
  { id: 'empanadas', label: 'Empanadas', photo: 'hero-empanadas-aji', sample: 'Empanada con ají y un chorrito de limón.', comments: ['Sin ají no hay empanada', 'Limón en la empanada es pecado', 'Guacamole también vale'] },
  { id: 'chicharron', label: 'Chicharrón', photo: 'hero-chicharron-limon', sample: 'Chicharrón con limón, sal y arepa al lado.', comments: ['Limón y punto', 'Con guacamole sabe mejor', 'Arepa sí, limón no'] },
  { id: 'papas', label: 'Papas', photo: 'hero-papas', sample: 'Papas criollas con hogao y queso rallado.', comments: ['Salsa rosada o nada', 'Papa criolla > papa francesa', 'Con ají, siempre'] },
  { id: 'picadas', label: 'Picadas', photo: 'hero-picada', sample: 'Picada con guacamole, limón y patacón.', comments: ['La morcilla no se negocia', 'Patacón con hogao', 'Limón para todo'] },
  { id: 'snacks', label: 'Snacks', photo: 'hero-snacks', sample: 'Crispetas saladas con trocitos de bocadillo.', comments: ['Maní y platanitos', 'Bocadillo con todo', 'Dulce y salado, juntos'] },
  { id: 'navidad', label: 'Comidas navideñas', photo: 'hero-natilla-bunuelo', sample: 'Natilla con queso y un buñuelo tibio.', comments: ['Buñuelo con arequipe', 'Natilla con queso, obvio', 'Tamal con pan en diciembre'] },
];

export type StationId = 'los40' | 'radioacktiva' | 'tropicana';

export interface Station {
  id: StationId;
  name: string;
  logo: string;
  accent: string;
  ink: string;
  panel: string;
  tone: string;
  hook: string;
  formats: Record<string, string>;
}

/** Tono y ejemplos son propuestas creativas, no compromisos ni datos de las emisoras. */
export const STATIONS: Station[] = [
  {
    id: 'los40',
    name: 'LOS40',
    logo: 'logo-los40',
    accent: '#FF8A1F',
    ink: '#FFFFFF',
    panel: '#00105A',
    tone: 'Pop y ritmo de playlist: el debate entra entre canciones y sale convertido en reto.',
    hook: '¿Piña en la pizza? Que suene el debate.',
    formats: {
      radio: 'Segmento en cabina entre hits',
      redes: 'Post de convocatoria con la pregunta del día',
      vertical: 'El veredicto en 20 segundos',
      historias: 'Sticker de pregunta: ¿cuál es tu combinación?',
      encuesta: '¿Perfecta o impresentable?',
      ugc: 'Respuestas de oyentes adultos',
      clips: 'El mejor choque de opiniones',
      ciegas: 'Adivina qué está comiendo',
    },
  },
  {
    id: 'radioacktiva',
    name: 'Radioacktiva',
    logo: 'logo-radioacktiva',
    accent: '#C6F432',
    ink: '#0B0B10',
    panel: '#0B0B10',
    tone: 'Rock e irreverencia: el debate sin filtro y con distorsión.',
    hook: 'Combinaciones con distorsión.',
    formats: {
      radio: 'Debate a todo volumen en cabina',
      redes: 'Convocatoria: defiende tu combinación',
      vertical: 'Reacciones sin censura',
      historias: 'Pregunta: ¿qué combinación te parece un crimen?',
      encuesta: '¿Rock o impresentable?',
      ugc: 'La audiencia adulta se defiende',
      clips: 'El talento que no se rinde',
      ciegas: 'Prueba a ciegas, modo extremo',
    },
  },
  {
    id: 'tropicana',
    name: 'Tropicana',
    logo: 'logo-tropicana',
    accent: '#FFE900',
    ink: '#00105A',
    panel: '#E3000F',
    tone: 'Tropical y de barrio: el debate con sabor, humor y mucha calle.',
    hook: 'Aquí la combinación se discute con sabor.',
    formats: {
      radio: 'Tertulia sabrosa en cabina',
      redes: 'Convocatoria: ¿con qué la acompañas?',
      vertical: 'El veredicto con sabor',
      historias: 'Pregunta: tu combinación de diciembre',
      encuesta: '¿Perfecta o impresentable, mi llave?',
      ugc: 'Combinaciones de toda Colombia',
      clips: 'Los mejores alegatos',
      ciegas: 'A ciegas y sin trampa',
    },
  },
];

export const FORMAT_ORDER: { id: string; label: string; photo: string }[] = [
  { id: 'radio', label: 'Radio', photo: 'hero-cabina' },
  { id: 'vertical', label: 'Video vertical', photo: 'hero-hamburguesa-huevo' },
  { id: 'historias', label: 'Historias', photo: 'hero-perro-caliente' },
  { id: 'encuesta', label: 'Encuesta', photo: 'hero-pizza-pina' },
  { id: 'redes', label: 'Redes sociales', photo: 'hero-mesa-debate' },
  { id: 'ugc', label: 'Contenido de la audiencia adulta', photo: 'hero-papas' },
  { id: 'clips', label: 'Clips del debate', photo: 'hero-crispetas' },
  { id: 'ciegas', label: 'Prueba a ciegas', photo: 'hero-bandeja-misteriosa' },
];

export const LEGAL_LINES = [
  'El exceso de alcohol es perjudicial para la salud. Ley 30 de 1986.',
  'Prohíbase el expendio de bebidas embriagantes a menores de edad. Ley 124 de 1994.',
];

export const CONFIDENTIALITY =
  'PROPIEDAD Y CONFIDENCIALIDAD - La información escrita, gráfica, audiovisual o de cualquier otra naturaleza, contenida en este documento y en sus anexos, es de propiedad exclusiva de Prisa Media Colombia y de carácter confidencial. Como consecuencia de lo anterior, esta información únicamente puede ser conocida, leída o utilizada por el destinatario identificado en este documento y sus empleados solamente para el fin de analizar la conveniencia de implementar las negociaciones que en este documento se describen. El destinatario de este documento y sus anexos no se encuentra autorizado por Prisa Media Colombia para divulgar de manera parcial o total la información en él contenida a terceros ni para copiarla, distribuirla, difundirla, traducirla o usarla para fines distintos a los aquí indicados. El destinatario de este documento y sus anexos, con su recepción se obliga a guardar estricta reserva de la información aquí contenida y a utilizar las mismas prácticas que utiliza para salvaguardar la reserva de su propia información confidencial. Este documento y sus anexos debe ser previamente verificados por el destinatario con el fin de asegurar que cumplen con las normas y medidas de seguridad informática, así como las disposiciones técnicas y legales que rigen la actividad específica del destinatario. Prisa Media Colombia no se hace responsable por daños derivados del uso de este documento, sus anexos y los mensajes a los cuales fueran adjuntos los anteriores, por desconocimiento del contenido de este aviso.';
