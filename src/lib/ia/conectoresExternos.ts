// Conectores con servicios de IA externos que tienen API propia: Gemini y Claude. Los servicios compatibles con OpenAI usan
// el protocolo de comun.ts. Las bibliotecas de Gemini y Claude solo se descargan la primera vez que se usan.
import { ErrorIa, base, pedir, type ModeloIa, type Peticion } from './comun';
import { ENDPOINTS_EXTERNOS } from './externos';
import { origenDe, type ConfigIa } from './tipos';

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

/** Genera con Gemini o Claude; null si el proveedor no tiene API propia (lo atiende el protocolo compatible). */
export function generarExterno(c: ConfigIa, p: Peticion): Promise<string> | null {
  if (c.proveedor === 'compatible' && !origenDe(base(c))) throw new ErrorIa('url');
  if (c.proveedor === 'gemini') return conGemini(c, p);
  if (c.proveedor === 'anthropic') return conClaude(c, p);
  return null;
}

const EXCLUIDOS_GEMINI = /-(image|tts|audio|embedding|robotics|computer-use|veo|imagen|lyria)|^gemini-2\.0/i;
const ALIAS_GEMINI: Record<string, string> = {
  'gemini-flash-latest': 'Gemini Flash (recomendado)',
  'gemini-pro-latest': 'Gemini Pro',
  'gemini-flash-lite-latest': 'Gemini Flash-Lite',
};

/** Lista de modelos de Claude o Gemini; null si el proveedor no tiene API propia. */
export async function listarExterno(c: ConfigIa): Promise<ModeloIa[] | null> {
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
    const datos = await (await pedir(`${ENDPOINTS_EXTERNOS.gemini}/v1beta/models?pageSize=200`, { headers: { 'x-goog-api-key': c.clave } })).json();
    const orden = Object.keys(ALIAS_GEMINI);
    const puesto = (id: string) => (orden.includes(id) ? orden.indexOf(id) : 99);
    return ((datos.models ?? []) as any[])
      .map((m) => ({ ...m, id: String(m.name || '').replace('models/', '') }))
      .filter((m) => m.id.startsWith('gemini-') && (m.supportedGenerationMethods ?? []).includes('generateContent') && !EXCLUIDOS_GEMINI.test(m.id))
      .map((m) => ({ id: m.id, nombre: ALIAS_GEMINI[m.id] || `${m.displayName || m.id} (${m.id})` }))
      .sort((a, b) => puesto(a.id) - puesto(b.id) || b.id.localeCompare(a.id));
  }
  return null;
}
