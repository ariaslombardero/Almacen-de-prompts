// Piezas comunes de los conectores de IA: errores, petición, lectura de respuestas en streaming y el protocolo
// compatible con OpenAI, que usan los servidores locales (llama.cpp, vLLM) y los servicios externos que lo admiten.
import { ENDPOINTS_POR_DEFECTO, origenDe, type ConfigIa } from './tipos';

export type CodigoError = 'clave' | 'modelo' | 'cuota' | 'conexion' | 'rechazo' | 'cortado' | 'url' | 'otro';

export class ErrorIa extends Error {
  constructor(
    public codigo: CodigoError,
    detalle = ''
  ) {
    super(detalle || codigo);
  }
}

export interface Peticion {
  mensaje: string;
  sistema?: string;
  /** Recibe el texto acumulado mientras llega. */
  alAvanzar?: (texto: string) => void;
  senal?: AbortSignal;
}

export const base = (c: ConfigIa) => (c.endpoint || ENDPOINTS_POR_DEFECTO[c.proveedor]).replace(/\/+$/, '');

/** Código de error a partir de la respuesta HTTP del proveedor. */
function codigoHttp(estado: number, detalle: string): CodigoError {
  if (estado === 401 || estado === 403) return 'clave';
  if (estado === 404) return 'modelo';
  if (estado === 429) return 'cuota';
  return /model.*(not found|does not exist)/i.test(detalle) ? 'modelo' : 'otro';
}

export async function pedir(url: string, init: RequestInit): Promise<Response> {
  let r: Response;
  try {
    r = await fetch(url, init);
  } catch (e) {
    if (init.signal?.aborted) throw e;
    throw new ErrorIa('conexion', origenDe(url) || url);
  }
  if (!r.ok) {
    const cuerpo = await r.text();
    let detalle = cuerpo.slice(0, 300);
    try {
      detalle = JSON.parse(cuerpo)?.error?.message || JSON.parse(cuerpo)?.error || detalle;
    } catch {
      // respuesta no JSON
    }
    throw new ErrorIa(codigoHttp(r.status, String(detalle)), `${r.status}: ${detalle}`);
  }
  return r;
}

/** Renglones de una respuesta en streaming (SSE o NDJSON). */
export async function* renglones(r: Response): AsyncGenerator<string> {
  if (!r.body) throw new ErrorIa('otro', 'Respuesta vacía.');
  const lector = r.body.getReader();
  const decodificador = new TextDecoder();
  let resto = '';
  while (true) {
    const { done, value } = await lector.read();
    if (done) break;
    resto += decodificador.decode(value, { stream: true });
    const partes = resto.split('\n');
    resto = partes.pop() ?? '';
    yield* partes;
  }
  if (resto) yield resto;
}

export const leerRenglon = (crudo: string): any => {
  try {
    return JSON.parse(crudo);
  } catch {
    return null; // línea de control o incompleta
  }
};

export interface ModeloIa {
  id: string;
  nombre: string;
}

// ── Protocolo compatible con OpenAI ──────────────────────────────────────────────────────────────────────────────

export const mensajes = (p: Peticion) => [...(p.sistema ? [{ role: 'system', content: p.sistema }] : []), { role: 'user', content: p.mensaje }];

export const cabeceras = (c: ConfigIa): Record<string, string> => ({ 'Content-Type': 'application/json', ...(c.clave ? { Authorization: `Bearer ${c.clave}` } : {}) });

export async function conCompatible(c: ConfigIa, p: Peticion): Promise<string> {
  const r = await pedir(`${base(c)}/chat/completions`, {
    method: 'POST',
    headers: cabeceras(c),
    body: JSON.stringify({ model: c.modelo, messages: mensajes(p), stream: true }),
    signal: p.senal,
  });
  let texto = '';
  for await (const linea of renglones(r)) {
    if (!linea.startsWith('data:')) continue;
    const eleccion = leerRenglon(linea.slice(5).trim())?.choices?.[0];
    if (eleccion?.delta?.content) {
      texto += eleccion.delta.content;
      p.alAvanzar?.(texto);
    }
    if (eleccion?.finish_reason === 'length') throw new ErrorIa('cortado');
  }
  return texto;
}
