// Datos de la aplicación. Todo se guarda en el navegador: no hay cuentas ni servidor.

export type Idioma = 'gallego' | 'castellano';

export const AREAS = ['general', 'contratacion', 'rrhh', 'juridico', 'economia', 'urbanismo', 'ciudadania', 'tic', 'otros'] as const;
export type Area = (typeof AREAS)[number];

/** Una versión anterior de un prompt, guardada al editarlo. */
export interface Version {
  fecha: string;
  titulo: string;
  texto: string;
}

export interface Prompt {
  /** «biblioteca-…» en la biblioteca de plantillas; un identificador aleatorio en «Mis prompts». */
  id: string;
  titulo: string;
  /** Para qué sirve, en una frase. */
  descripcion: string;
  /** El prompt, en Markdown, con las variables entre corchetes: [NOMBRE]. */
  texto: string;
  area: Area;
  etiquetas: string[];
  creado: string;
  actualizado: string;
  /** Las 10 últimas versiones, de la más reciente a la más antigua. */
  versiones?: Version[];
  /** Si es una copia de una plantilla de la biblioteca, su identificador. */
  origen?: string;
}

export interface Uso {
  veces: number;
  ultimo: string;
}

/** Lo que se guarda en el navegador. */
export interface Estado {
  prompts: Prompt[];
  favoritos: string[];
  usos: Record<string, Uso>;
  /** Último valor escrito en cada variable, por nombre. */
  valores: Record<string, string>;
  recordarValores: boolean;
  /** Fecha de la última copia de seguridad descargada. */
  ultimaCopia?: string;
  /** Fecha del último cambio en «Mis prompts». */
  ultimoCambio?: string;
}

export const ESTADO_INICIAL: Estado = { prompts: [], favoritos: [], usos: {}, valores: {}, recordarValores: true };

export const esDeBiblioteca = (p: Pick<Prompt, 'id'>) => p.id.startsWith('biblioteca-');

export const nuevoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
