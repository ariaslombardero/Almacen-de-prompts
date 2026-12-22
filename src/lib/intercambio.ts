// Copias de seguridad e intercambio de prompts por archivo.
//
// Importar nunca borra nada: añade los prompts nuevos y omite los que ya están (mismo título y mismo texto).
// Además del formato propio (JSON), se leen hojas de cálculo.
import { promptValido } from './almacen';
import { normalizar } from './revision';
import { AREAS, nuevoId, type Area, type Prompt } from './tipos';

export const FORMATO = 'almacen-de-prompts';

export interface Copia {
  formato: typeof FORMATO;
  version: 2;
  exportado: string;
  prompts: Prompt[];
}

export function aJson(prompts: Prompt[], conVersiones = true): string {
  const copia: Copia = {
    formato: FORMATO,
    version: 2,
    exportado: new Date().toISOString(),
    prompts: prompts.map((p) => (conVersiones ? p : { ...p, versiones: undefined })),
  };
  return JSON.stringify(copia, null, 2);
}

const CATEGORIAS: Array<[string, Area]> = [
  ['general', 'general'],
  ['contratacion', 'contratacion'],
  ['recursos humanos', 'rrhh'],
  ['juridico', 'juridico'],
  ['intervencion', 'economia'],
  ['urbanismo', 'urbanismo'],
  ['atencion', 'ciudadania'],
  ['informatica', 'tic'],
];

/** Área a partir del nombre de una categoría o área, en castellano o gallego, con o sin tildes. */
export function areaDe(nombre: unknown): Area {
  if (typeof nombre !== 'string') return 'general';
  const n = normalizar(nombre).trim();
  if ((AREAS as readonly string[]).includes(n)) return n as Area;
  return CATEGORIAS.find(([clave]) => n.startsWith(clave) || n.includes(clave))?.[1] ?? (n.startsWith('outros') || n.startsWith('otros') ? 'otros' : 'general');
}

// ── Lectura ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Lectura {
  prompts: Prompt[];
  /** Elementos del archivo que no se han podido leer. */
  descartados: number;
}

/** Lee un JSON de copia de seguridad, propio. Lanza un error si no lo es. */
export function leerJson(contenido: string): Lectura {
  let datos: unknown;
  try {
    datos = JSON.parse(contenido);
  } catch {
    throw new Error('json');
  }
  if (datos && typeof datos === 'object' && !Array.isArray(datos) && (datos as Copia).formato === FORMATO && Array.isArray((datos as Copia).prompts)) {
    const lista = (datos as Copia).prompts;
    const prompts = lista.map(promptValido).filter((p): p is Prompt => !!p);
    return { prompts, descartados: lista.length - prompts.length };
  }
  throw new Error('formato');
}

const CABECERAS: Record<string, keyof Pick<Prompt, 'titulo' | 'descripcion' | 'texto' | 'area' | 'etiquetas'>> = {
  titulo: 'titulo',
  title: 'titulo',
  nombre: 'titulo',
  descripcion: 'descripcion',
  descricion: 'descripcion',
  'para que sirve': 'descripcion',
  texto: 'texto',
  prompt: 'texto',
  contenido: 'texto',
  contido: 'texto',
  area: 'area',
  categoria: 'area',
  etiquetas: 'etiquetas',
};

/** Filas de una hoja de cálculo: la primera con los nombres de las columnas (Título, Texto, Área, Etiquetas…). */
export function leerFilas(filas: unknown[][]): Lectura {
  if (filas.length < 2) throw new Error('vacio');
  const columnas = filas[0].map((c) => CABECERAS[normalizar(String(c ?? '')).replace(/[:.]/g, '').trim()]);
  if (!columnas.includes('titulo') || !columnas.includes('texto')) throw new Error('columnas');
  const prompts: Prompt[] = [];
  const ahora = new Date().toISOString();
  for (const fila of filas.slice(1)) {
    const o: Record<string, string> = {};
    fila.forEach((c, i) => {
      const campo = columnas[i];
      if (campo && c !== null && c !== undefined) o[campo] = String(c);
    });
    const p = promptValido({
      id: nuevoId(),
      titulo: o.titulo ?? '',
      descripcion: o.descripcion ?? '',
      texto: o.texto ?? '',
      area: areaDe(o.area),
      etiquetas: (o.etiquetas ?? '').split(/[,;]/),
      creado: ahora,
      actualizado: ahora,
    });
    if (p) prompts.push(p);
  }
  return { prompts, descartados: filas.length - 1 - prompts.length };
}

// ── Plan de importación ──────────────────────────────────────────────────────────────────────────────────────────

const huella = (p: Pick<Prompt, 'titulo' | 'texto'>) => `${normalizar(p.titulo).trim()}\u0000${normalizar(p.texto).replace(/\s+/g, ' ').trim()}`;

export interface PlanImportacion {
  /** Los que se añadirán, ya con identificador propio. */
  nuevos: Prompt[];
  /** Los que ya están (mismo título y texto) y se omiten. */
  repetidos: number;
}

/** Qué pasará al importar: nunca se borra ni se sustituye nada de lo que ya hay. */
export function planificar(actuales: Prompt[], leidos: Prompt[]): PlanImportacion {
  const vistos = new Set(actuales.map(huella));
  const ids = new Set(actuales.map((p) => p.id));
  const nuevos: Prompt[] = [];
  let repetidos = 0;
  for (const p of leidos) {
    const h = huella(p);
    if (vistos.has(h)) {
      repetidos++;
      continue;
    }
    vistos.add(h);
    const id = ids.has(p.id) || p.id.startsWith('biblioteca-') ? nuevoId() : p.id;
    ids.add(id);
    nuevos.push({ ...p, id });
  }
  return { nuevos, repetidos };
}

// ── Documentos ───────────────────────────────────────────────────────────────────────────────────────────────────

/** Baja los títulos del prompt un nivel por debajo del suyo, para que no compitan con el título del prompt. */
const bajarTitulos = (texto: string, nivel: number) => texto.replace(/^(#{1,6})\s+/gm, (_, h: string) => `${'#'.repeat(Math.min(6, Math.max(h.length, nivel + 1)))} `);

export interface TextosDocumento {
  area: (a: Area) => string;
  areaEtiqueta: string;
  etiquetas: string;
  para: string;
}

/** Un prompt como Markdown: título, para qué sirve, área y etiquetas, y el texto. */
export function promptAMarkdown(p: Prompt, t: TextosDocumento, nivel = 1, conTitulo = true): string {
  const meta = [`**${t.areaEtiqueta}:** ${t.area(p.area)}`, p.etiquetas.length ? `**${t.etiquetas}:** ${p.etiquetas.join(', ')}` : ''].filter(Boolean).join(' · ');
  return [conTitulo ? `${'#'.repeat(nivel)} ${p.titulo}` : '', p.descripcion ? `*${t.para}: ${p.descripcion}*` : '', meta, '---', bajarTitulos(p.texto.trim(), nivel)]
    .filter(Boolean)
    .join('\n\n');
}

export const coleccionAMarkdown = (prompts: Prompt[], t: TextosDocumento) => prompts.map((p) => promptAMarkdown(p, t, 2)).join('\n\n');
