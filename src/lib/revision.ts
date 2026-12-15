// Comprobaciones que no necesitan IA: calidad del prompt y datos personales en el texto que se va a copiar.

// ── Calidad ──────────────────────────────────────────────────────────────────────────────────────────────────────

export type Comprobacion = 'rol' | 'contexto' | 'tarea' | 'formato' | 'variables';

export interface ResultadoCalidad {
  cumple: Record<Comprobacion, boolean>;
  total: number;
}

/** Alguna de las palabras o expresiones, sin distinguir mayúsculas y como palabra completa (también con tildes). */
const palabras = (lista: string[]) => new RegExp(`(?<!\\p{L})(${lista.join('|')})(?!\\p{L})`, 'iu');

const RE_ROL = palabras([
  'act[úu]a (como|coma)', 'actuando como', 'eres (un|una|o|a)', 'es (un|unha) (experto|experta|técnico|técnica)',
  'como (experto|experta|especialista)', 'rol', 'papel de', 'ponte (en el|no) papel',
]);
const RE_CONTEXTO = palabras([
  'contexto', 'antecedentes', 'situación', 'información de partida', 'información (disponible|dispoñible)',
  'destinatari[oa]s?', 'público', 'ámbito', 'dirigido a', 'dirixido a',
]);
const RE_TAREA = palabras([
  'redacta', 'elabora', 'resume', 'analiza', 'revisa', 'traduce', 'genera', 'xera', 'prepara', 'escribe', 'identifica',
  'propón', 'compara', 'corrige', 'corrixe', 'explica', 'extrae', 'clasifica', 'enumera', 'detecta', 'reescribe',
  'transforma', 'convierte', 'converte', 'crea', 'valora', 'calcula', 'comproba', 'comprueba', 'ordena', 'agrupa',
  'responde', 'contesta', 'diseña', 'deseña',
]);
const RE_FORMATO = palabras([
  'formato', 'tabla', 'táboa', 'lista', 'viñetas', 'puntos', 'apartados', 'epígrafes', 'máximo', 'extensión',
  'párrafos?', 'parágrafos?', 'palabras', 'liñas', 'líneas', 'estrutura', 'estructura', 'columnas', 'esquema',
  'markdown', 'negrita', 'títulos?', 'numerada', 'numerados?',
]);

/** Cinco comprobaciones sencillas: no sustituyen a leer el prompt, pero avisan de lo que suele faltar. */
export function calidad(texto: string, numVariables: number): ResultadoCalidad {
  const cumple: Record<Comprobacion, boolean> = {
    rol: RE_ROL.test(texto),
    contexto: RE_CONTEXTO.test(texto) || texto.length > 600,
    tarea: RE_TAREA.test(texto),
    formato: RE_FORMATO.test(texto),
    variables: numVariables > 0,
  };
  return { cumple, total: Object.values(cumple).filter(Boolean).length };
}

// ── Datos personales ─────────────────────────────────────────────────────────────────────────────────────────────

export type TipoDato = 'dni' | 'iban' | 'correo' | 'telefono';

export interface DatoPersonal {
  tipo: TipoDato;
  valor: string;
}

const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';

export function esDniValido(s: string): boolean {
  const m = /^([XYZ]?)(\d{7,8})([A-Z])$/.exec(s.toUpperCase().replace(/[\s.\-]/g, ''));
  if (!m) return false;
  if (m[1] && m[2].length !== 7) return false;
  const numero = Number(({ '': '', X: '0', Y: '1', Z: '2' } as Record<string, string>)[m[1]] + m[2]);
  return LETRAS_DNI[numero % 23] === m[3];
}

/** IBAN: los dos dígitos de control se comprueban con el módulo 97. */
export function esIbanValido(s: string): boolean {
  const iban = s.toUpperCase().replace(/\s/g, '');
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  const reordenado = iban.slice(4) + iban.slice(0, 4);
  let resto = 0;
  for (const c of reordenado) {
    const v = /\d/.test(c) ? c : String(c.charCodeAt(0) - 55);
    for (const d of v) resto = (resto * 10 + Number(d)) % 97;
  }
  return resto === 1;
}

const RE_DNI = /(?<![\p{L}\p{N}])(?:[XYZ][\s.\-]?\d{7}[\s\-]?[A-Z]|\d{1,2}\.?\d{3}\.?\d{3}[\s\-]?[A-Z])(?![\p{L}\p{N}])/giu;
const RE_IBAN = /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){4,7}(?:[ ]?[A-Z0-9]{1,4})?\b/g;
const RE_CORREO = /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g;
const RE_TELEFONO = /(?<![\d/.,])(?:\+34[\s.-]?)?[6789](?:[\s.-]?\d){8}(?![\d])/g;

/** DNI/NIE con letra correcta, IBAN válidos, correos y teléfonos españoles que aparecen en el texto. */
export function datosPersonales(texto: string): DatoPersonal[] {
  const res: DatoPersonal[] = [];
  const vistos = new Set<string>();
  const anadir = (tipo: TipoDato, valor: string) => {
    const clave = `${tipo}:${valor}`;
    if (!vistos.has(clave)) {
      vistos.add(clave);
      res.push({ tipo, valor });
    }
  };
  for (const m of texto.matchAll(RE_DNI)) if (esDniValido(m[0])) anadir('dni', m[0]);
  for (const m of texto.matchAll(RE_IBAN)) if (esIbanValido(m[0])) anadir('iban', m[0]);
  for (const m of texto.matchAll(RE_CORREO)) anadir('correo', m[0]);
  for (const m of texto.matchAll(RE_TELEFONO)) {
    const cifras = m[0].replace(/\D/g, '').replace(/^34(?=\d{9}$)/, '');
    if (cifras.length === 9) anadir('telefono', m[0]);
  }
  return res;
}

// ── Búsqueda ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** Minúsculas y sin tildes: «Contratación» y «contratacion» son lo mismo. */
export const normalizar = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
