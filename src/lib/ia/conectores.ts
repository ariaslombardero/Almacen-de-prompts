// Conectores de IA, los mismos proveedores que el Analizador de ayudas y subvenciones: Gemini, Claude, servicios
// compatibles con OpenAI y servidores locales (Ollama, llama.cpp, vLLM). Aquí la respuesta es texto y llega según
// se genera. La petición sale directamente del navegador: la aplicación no tiene servidor.
// Las bibliotecas de Gemini y Claude solo se descargan la primera vez que se usan.
import { ENDPOINTS_POR_DEFECTO, MODELO_POR_DEFECTO, esLocal, origenDe, type ConfigIa } from './tipos';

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

const base = (c: ConfigIa) => (c.endpoint || ENDPOINTS_POR_DEFECTO[c.proveedor]).replace(/\/+$/, '');

/** Código de error a partir de la respuesta HTTP del proveedor. */
function codigoHttp(estado: number, detalle: string): CodigoError {
  if (estado === 401 || estado === 403) return 'clave';
  if (estado === 404) return 'modelo';
  if (estado === 429) return 'cuota';
  return /model.*(not found|does not exist)/i.test(detalle) ? 'modelo' : 'otro';
}

async function pedir(url: string, init: RequestInit): Promise<Response> {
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
async function* renglones(r: Response): AsyncGenerator<string> {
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

const leerRenglon = (crudo: string): any => {
  try {
    return JSON.parse(crudo);
  } catch {
    return null; // línea de control o incompleta
  }
};

// ── Gemini ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Gemini 3 usa niveles de razonamiento; la familia 2.5 Flash, un presupuesto. Se reducen al mínimo útil. */
export function pensamientoGemini(modelo: string): Record<string, unknown> | null {
  const m = modelo.toLowerCase();
  if (/gemini-3|latest/.test(m)) return { thinkingLevel: 'LOW' };
  if (/gemini-2\.5-flash/.test(m)) return { thinkingBudget: 0 };
  return null;
}

async function conGemini(c: ConfigIa, p: Peticion, conPensamientoReducido = true): Promise<string> {
  if (!c.clave) throw new ErrorIa('clave');
  const { GoogleGenAI } = await import('@google/genai');
  const pensar = conPensamientoReducido ? pensamientoGemini(c.modelo) : null;
  try {
    const flujo = await new GoogleGenAI({ apiKey: c.clave }).models.generateContentStream({
      model: c.modelo,
      contents: p.mensaje,
      config: {
        ...(p.sistema ? { systemInstruction: p.sistema } : {}),
        temperature: 0.4,
        maxOutputTokens: 32768,
        abortSignal: p.senal,
        ...(pensar ? { thinkingConfig: pensar } : {}),
      },
    });
    let texto = '';
    let fin: string | undefined;
    for await (const trozo of flujo) {
      texto += trozo.text ?? '';
      fin = trozo.candidates?.[0]?.finishReason ?? fin;
      p.alAvanzar?.(texto);
    }
    if (fin === 'MAX_TOKENS') throw new ErrorIa('cortado');
    if (fin && fin !== 'STOP') throw new ErrorIa('rechazo', fin);
    return texto;
  } catch (e) {
    if (e instanceof ErrorIa || p.senal?.aborted) throw e;
    const msg = e instanceof Error ? e.message : String(e);
    // Un modelo que no admite el ajuste de razonamiento: se repite sin él
    if (pensar && /thinking/i.test(msg)) return conGemini(c, p, false);
    if (/API key not valid|API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) throw new ErrorIa('clave', msg);
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) throw new ErrorIa('cuota', msg);
    if (/404|NOT_FOUND/i.test(msg)) throw new ErrorIa('modelo', msg);
    if (/Failed to fetch|NetworkError/i.test(msg)) throw new ErrorIa('conexion', 'Google Gemini');
    throw new ErrorIa('otro', msg.slice(0, 300));
  }
}

// ── Claude ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Modelos con reintento automático en otro modelo si declinan por un falso positivo de seguridad. */
export const CON_FALLBACK = /^claude-(opus-5|sonnet-5-5|fable-5)/;

async function clienteAnthropic(c: ConfigIa) {
  if (!c.clave) throw new ErrorIa('clave');
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  // La clave es de cada persona y no sale de su navegador salvo hacia la API de Anthropic.
  return { Anthropic, cliente: new Anthropic({ apiKey: c.clave, dangerouslyAllowBrowser: true }) };
}

async function conClaude(c: ConfigIa, p: Peticion): Promise<string> {
  const { Anthropic, cliente } = await clienteAnthropic(c);
  try {
    // No se envía «effort» ni «temperature»: cada modelo usa su valor por defecto y no todos los admiten
    const flujo = cliente.beta.messages.stream(
      {
        model: c.modelo,
        max_tokens: 64000,
        ...(CON_FALLBACK.test(c.modelo) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
        ...(p.sistema ? { system: p.sistema } : {}),
        messages: [{ role: 'user', content: p.mensaje }],
      },
      { signal: p.senal }
    );
    let acumulado = '';
    flujo.on('text', (delta) => {
      acumulado += delta;
      p.alAvanzar?.(acumulado);
    });
    const r = await flujo.finalMessage();
    if (r.stop_reason === 'refusal') throw new ErrorIa('rechazo');
    if (r.stop_reason === 'max_tokens') throw new ErrorIa('cortado');
    return r.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  } catch (e) {
    if (e instanceof ErrorIa || p.senal?.aborted) throw e;
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw new ErrorIa('clave', e.message);
    if (e instanceof Anthropic.NotFoundError) throw new ErrorIa('modelo', e.message);
    if (e instanceof Anthropic.RateLimitError) throw new ErrorIa('cuota', e.message);
    if (e instanceof Anthropic.APIConnectionError) throw new ErrorIa('conexion', 'Anthropic');
    throw new ErrorIa('otro', e instanceof Error ? e.message.slice(0, 300) : String(e));
  }
}

// ── Compatibles con OpenAI y servidores locales ──────────────────────────────────────────────────────────────────

const mensajes = (p: Peticion) => [...(p.sistema ? [{ role: 'system', content: p.sistema }] : []), { role: 'user', content: p.mensaje }];

const cabeceras = (c: ConfigIa): Record<string, string> => ({ 'Content-Type': 'application/json', ...(c.clave ? { Authorization: `Bearer ${c.clave}` } : {}) });

async function conCompatible(c: ConfigIa, p: Peticion): Promise<string> {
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

/** Ollama por su API propia, que admite una ventana de contexto mayor. */
async function conOllama(c: ConfigIa, p: Peticion): Promise<string> {
  const r = await pedir(`${base(c).replace(/\/v1$/, '')}/api/chat`, {
    method: 'POST',
    headers: cabeceras(c),
    body: JSON.stringify({ model: c.modelo, messages: mensajes(p), stream: true, options: { num_ctx: 65536 } }),
    signal: p.senal,
  });
  let texto = '';
  for await (const linea of renglones(r)) {
    const dato = leerRenglon(linea);
    if (dato?.error) throw new ErrorIa('otro', String(dato.error));
    if (dato?.message?.content) {
      texto += dato.message.content;
      p.alAvanzar?.(texto);
    }
    if (dato?.done_reason === 'length') throw new ErrorIa('cortado');
  }
  return texto;
}

// ── Entrada única ────────────────────────────────────────────────────────────────────────────────────────────────

/** Envía el mensaje al proveedor configurado y devuelve el texto completo. */
export async function generarTexto(c: ConfigIa, p: Peticion): Promise<string> {
  if (!c.modelo) throw new ErrorIa('modelo');
  if (c.proveedor === 'compatible' && !origenDe(base(c))) throw new ErrorIa('url');
  if (c.proveedor === 'gemini') return conGemini(c, p);
  if (c.proveedor === 'anthropic') return conClaude(c, p);
  return c.proveedor === 'ollama' ? conOllama(c, p) : conCompatible(c, p);
}

// ── Modelos disponibles y prueba de conexión ─────────────────────────────────────────────────────────────────────

export interface ModeloIa {
  id: string;
  nombre: string;
}

const EXCLUIDOS_GEMINI = /-(image|tts|audio|embedding|robotics|computer-use|veo|imagen|lyria)|^gemini-2\.0/i;
const ALIAS_GEMINI: Record<string, string> = {
  'gemini-flash-latest': 'Gemini Flash (recomendado)',
  'gemini-pro-latest': 'Gemini Pro',
  'gemini-flash-lite-latest': 'Gemini Flash-Lite',
};

export async function listarModelos(c: ConfigIa): Promise<ModeloIa[]> {
  if (c.proveedor === 'anthropic') {
    const { Anthropic, cliente } = await clienteAnthropic(c);
    try {
      const modelos: ModeloIa[] = [];
      for await (const m of cliente.models.list()) modelos.push({ id: m.id, nombre: `${m.display_name} (${m.id})` });
      return modelos;
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) throw new ErrorIa('clave', e.message);
      if (e instanceof Anthropic.APIConnectionError) throw new ErrorIa('conexion', 'Anthropic');
      throw new ErrorIa('otro', e instanceof Error ? e.message.slice(0, 300) : String(e));
    }
  }
  if (c.proveedor === 'gemini') {
    if (!c.clave) return [];
    const datos = await (await pedir(`${ENDPOINTS_POR_DEFECTO.gemini}/v1beta/models?pageSize=200`, { headers: { 'x-goog-api-key': c.clave } })).json();
    const orden = Object.keys(ALIAS_GEMINI);
    const puesto = (id: string) => (orden.includes(id) ? orden.indexOf(id) : 99);
    return ((datos.models ?? []) as any[])
      .map((m) => ({ ...m, id: String(m.name || '').replace('models/', '') }))
      .filter((m) => m.id.startsWith('gemini-') && (m.supportedGenerationMethods ?? []).includes('generateContent') && !EXCLUIDOS_GEMINI.test(m.id))
      .map((m) => ({ id: m.id, nombre: ALIAS_GEMINI[m.id] || `${m.displayName || m.id} (${m.id})` }))
      .sort((a, b) => puesto(a.id) - puesto(b.id) || b.id.localeCompare(a.id));
  }
  try {
    const datos = await (await pedir(`${base(c)}/models`, { headers: c.clave ? { Authorization: `Bearer ${c.clave}` } : {} })).json();
    const lista: any[] = datos.data || datos.models || (Array.isArray(datos) ? datos : []);
    const modelos = lista.map((m) => ({ id: m.id || m.name || m.model, nombre: m.id || m.name || m.model })).filter((m) => m.id);
    if (modelos.length) return modelos;
  } catch (e) {
    if (c.proveedor !== 'ollama') throw e;
  }
  if (c.proveedor === 'ollama') {
    const datos = await (await pedir(`${base(c).replace(/\/v1$/, '')}/api/tags`, {})).json();
    return ((datos.models ?? []) as any[]).map((m) => ({ id: m.name, nombre: `${m.name}${m.details?.parameter_size ? ` (${m.details.parameter_size})` : ''}` }));
  }
  return [];
}

/** Prueba la clave, la dirección y el modelo con una petición mínima. */
export async function probarConexion(c: ConfigIa): Promise<void> {
  await generarTexto(c, { mensaje: 'Responde solo: ok' });
}

export { MODELO_POR_DEFECTO, esLocal };
