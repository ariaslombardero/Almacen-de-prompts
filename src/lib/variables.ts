// Variables de un prompt: los datos que cambian cada vez que se usa, escritos entre corchetes y en mayúsculas.
//
//   [NOMBRE]                              campo de texto
//   [ÓRGANO|Junta de Gobierno]            con un valor por defecto
//   [EXTENSIÓN|una página|media página]   lista de opciones (la primera es la de por defecto)
//
// Solo cuentan como variables las palabras en mayúsculas: «[1]», «[ ]», «[aquí]» o un enlace «[texto](url)» no lo son.

export type TipoVariable = 'corto' | 'largo' | 'fecha' | 'lista';

export interface Variable {
  nombre: string;
  tipo: TipoVariable;
  opciones: string[];
  porDefecto: string;
}

const LETRA = 'A-ZÁÉÍÓÚÜÑÇ';
/** Nombre en mayúsculas (cifras, espacios, guiones y barras permitidos) y, tras «|», valor por defecto u opciones. */
const RE_VARIABLE = new RegExp(`\\[([${LETRA}][${LETRA}0-9 _\\-/.ºª]*?)\\s*(?:\\|([^\\[\\]\\n]*))?\\](?!\\()`, 'g');

const PALABRAS_LARGO =
  /\b(TEXTO|TEXTOS|DOCUMENTO|DOCUMENTOS|CONTENIDO|CONTIDO|BORRADOR|ESCRITO|NOTAS|DATOS|DESCRIPCIÓN|DESCRICIÓN|ANTECEDENTES|INFORMACIÓN|CONSULTA|ALEGACIONES|PLIEGO|PREGO|NORMA|TEMARIO|CORREO|MENSAXE|MENSAJE|ARTICULADO|FÓRMULA|INSTRUCIÓNS|INSTRUCCIONES)\b/u;
const PALABRAS_FECHA = /(^|[\s_\-/])(FECHA|DATA)([\s_\-/]|$)/u;

const limpiarNombre = (n: string) => n.replace(/\s+/g, ' ').trim();

function tipoDe(nombre: string, opciones: string[]): TipoVariable {
  if (opciones.length >= 2) return 'lista';
  if (PALABRAS_FECHA.test(nombre)) return 'fecha';
  if (PALABRAS_LARGO.test(nombre)) return 'largo';
  return 'corto';
}

interface Coincidencia {
  inicio: number;
  fin: number;
  nombre: string;
  opciones: string[];
}

function coincidencias(texto: string): Coincidencia[] {
  const res: Coincidencia[] = [];
  for (const m of texto.matchAll(RE_VARIABLE)) {
    const nombre = limpiarNombre(m[1]);
    // Debe tener al menos una letra: «[-]» no es una variable
    if (!/\p{L}/u.test(nombre)) continue;
    const opciones = m[2] === undefined ? [] : m[2].split('|').map((o) => o.trim()).filter(Boolean);
    res.push({ inicio: m.index ?? 0, fin: (m.index ?? 0) + m[0].length, nombre, opciones });
  }
  return res;
}

/** Las variables del texto, sin repetir y en el orden en que aparecen. Si una se repite, valen sus primeras opciones. */
export function variables(texto: string): Variable[] {
  const vistas = new Map<string, Variable>();
  for (const c of coincidencias(texto)) {
    const previa = vistas.get(c.nombre);
    if (previa) {
      if (!previa.opciones.length && c.opciones.length) {
        previa.opciones = c.opciones;
        previa.porDefecto = c.opciones[0];
        previa.tipo = tipoDe(c.nombre, c.opciones);
      }
      continue;
    }
    vistas.set(c.nombre, { nombre: c.nombre, tipo: tipoDe(c.nombre, c.opciones), opciones: c.opciones, porDefecto: c.opciones[0] ?? '' });
  }
  return [...vistas.values()];
}

export type Trozo = { texto: string } | { variable: string; valor: string };

/** El texto partido en trozos fijos y variables, con el valor de cada una (vacío si no se ha escrito). */
export function trozos(texto: string, valores: Record<string, string> = {}): Trozo[] {
  const res: Trozo[] = [];
  let pos = 0;
  for (const c of coincidencias(texto)) {
    if (c.inicio > pos) res.push({ texto: texto.slice(pos, c.inicio) });
    res.push({ variable: c.nombre, valor: valores[c.nombre]?.trim() ? valores[c.nombre] : '' });
    pos = c.fin;
  }
  if (pos < texto.length) res.push({ texto: texto.slice(pos) });
  return res;
}

/** El texto final: cada variable con su valor. Las que no se han escrito quedan como «[NOMBRE]». */
export function rellenar(texto: string, valores: Record<string, string>): string {
  return trozos(texto, valores)
    .map((t) => ('texto' in t ? t.texto : t.valor || `[${t.variable}]`))
    .join('');
}

/** Variables que siguen sin valor. */
export const sinRellenar = (texto: string, valores: Record<string, string>) => variables(texto).filter((v) => !valores[v.nombre]?.trim()).map((v) => v.nombre);

/** Marca las variables en un HTML ya generado (para la vista previa del Markdown). */
export function resaltarHtml(html: string): string {
  return html.replace(RE_VARIABLE, (m) => `<mark class="variable">${m}</mark>`);
}

/** «2026-12-14» (campo de fecha) → «14/12/2026», y al revés. */
export const fechaATexto = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : iso);
export const textoAFecha = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};
