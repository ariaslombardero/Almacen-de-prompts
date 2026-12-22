// Conectores de IA. Aquí la respuesta es texto y llega según se genera. La petición sale directamente del navegador:
// la aplicación no tiene servidor. Los servidores locales (Ollama, llama.cpp, vLLM) y los servicios con la API de OpenAI
// usan el protocolo de comun.ts; los servicios externos con API propia están en conectoresExternos.ts.
import { ErrorIa, base, cabeceras, conCompatible, leerRenglon, mensajes, pedir, renglones, type ModeloIa, type Peticion } from './comun';
import { generarExterno, listarExterno } from './conectoresExternos';
import { servidorNoAdmitido } from './externos';
import type { ConfigIa } from './tipos';

export { ErrorIa, type CodigoError, type ModeloIa, type Peticion } from './comun';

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
  const problema = servidorNoAdmitido(c);
  if (problema) throw new ErrorIa('otro', problema);
  if (!c.modelo) throw new ErrorIa('modelo');
  const externo = generarExterno(c, p);
  if (externo) return externo;
  return c.proveedor === 'ollama' ? conOllama(c, p) : conCompatible(c, p);
}

// ── Modelos disponibles y prueba de conexión ─────────────────────────────────────────────────────────────────────

export async function listarModelos(c: ConfigIa): Promise<ModeloIa[]> {
  const problema = servidorNoAdmitido(c);
  if (problema) throw new ErrorIa('otro', problema);
  const externos = await listarExterno(c);
  if (externos) return externos;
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
