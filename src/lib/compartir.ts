// Compartir un prompt por enlace, sin servidor: el prompt va comprimido en la parte de la dirección que sigue a «#»,
// que el navegador no envía a ningún sitio.
import { esArea } from './almacen';
import type { Area, Prompt } from './tipos';

export interface Compartido {
  titulo: string;
  descripcion: string;
  texto: string;
  area: Area;
  etiquetas: string[];
}

/** Por encima de esta longitud el enlace puede cortarse en algunos correos y chats. */
export const LONGITUD_SEGURA = 2000;

const aBase64Url = (bytes: Uint8Array) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const deBase64Url = (s: string) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

async function transformar(bytes: Uint8Array, flujo: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const salida = new Blob([bytes as BlobPart]).stream().pipeThrough(flujo);
  return new Uint8Array(await new Response(salida).arrayBuffer());
}

const comprimir = typeof CompressionStream !== 'undefined';

/** Código del prompt para el enlace: «z» + comprimido, o «j» + sin comprimir si el navegador no sabe comprimir. */
export async function codificar(p: Pick<Prompt, 'titulo' | 'descripcion' | 'texto' | 'area' | 'etiquetas'>): Promise<string> {
  const datos = new TextEncoder().encode(JSON.stringify({ t: p.titulo, d: p.descripcion, x: p.texto, a: p.area, e: p.etiquetas }));
  return comprimir ? `z${aBase64Url(await transformar(datos, new CompressionStream('deflate-raw')))}` : `j${aBase64Url(datos)}`;
}

export async function decodificar(codigo: string): Promise<Compartido | null> {
  try {
    const bytes = deBase64Url(codigo.slice(1));
    const json = codigo[0] === 'z' ? await transformar(bytes, new DecompressionStream('deflate-raw')) : codigo[0] === 'j' ? bytes : null;
    if (!json) return null;
    const o = JSON.parse(new TextDecoder().decode(json)) as Record<string, unknown>;
    if (typeof o.t !== 'string' || typeof o.x !== 'string' || !o.t.trim() || !o.x.trim()) return null;
    return {
      titulo: o.t.slice(0, 200),
      descripcion: typeof o.d === 'string' ? o.d.slice(0, 400) : '',
      texto: o.x,
      area: esArea(o.a) ? o.a : 'general',
      etiquetas: Array.isArray(o.e) ? o.e.filter((x): x is string => typeof x === 'string').slice(0, 20) : [],
    };
  } catch {
    return null;
  }
}

export const enlace = (codigo: string) => `${location.origin}${location.pathname}#p=${codigo}`;

/** El código del prompt compartido en la dirección actual, si lo hay. */
export const codigoEnDireccion = () => /^#p=([zj][A-Za-z0-9_-]+)$/.exec(location.hash)?.[1] ?? null;
