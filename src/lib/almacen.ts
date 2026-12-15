// Guardado en el navegador (localStorage). Si los datos guardados están dañados, se empieza de cero sin romper la app.
import { AREAS, ESTADO_INICIAL, type Area, type Estado, type Idioma, type Prompt } from './tipos';

const CLAVE = 'almacen_prompts_v2';
const CLAVE_PREFERENCIAS = 'almacen_preferencias';

const esTexto = (v: unknown): v is string => typeof v === 'string';
export const esArea = (v: unknown): v is Area => esTexto(v) && (AREAS as readonly string[]).includes(v);

/** Comprueba y completa un prompt leído del navegador o de un archivo. Devuelve null si no sirve. */
export function promptValido(v: unknown): Prompt | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (!esTexto(o.id) || !esTexto(o.titulo) || !esTexto(o.texto) || !o.titulo.trim() || !o.texto.trim()) return null;
  const ahora = new Date().toISOString();
  return {
    id: o.id,
    titulo: o.titulo.trim().slice(0, 200),
    descripcion: esTexto(o.descripcion) ? o.descripcion.trim().slice(0, 400) : '',
    texto: o.texto,
    area: esArea(o.area) ? o.area : 'general',
    etiquetas: Array.isArray(o.etiquetas) ? o.etiquetas.filter(esTexto).map((e) => e.trim()).filter(Boolean).slice(0, 20) : [],
    creado: esTexto(o.creado) ? o.creado : ahora,
    actualizado: esTexto(o.actualizado) ? o.actualizado : ahora,
    versiones: Array.isArray(o.versiones)
      ? o.versiones
          .filter((x): x is { fecha: string; titulo: string; texto: string } => !!x && esTexto(x.fecha) && esTexto(x.titulo) && esTexto(x.texto))
          .slice(0, 10)
      : undefined,
    origen: esTexto(o.origen) ? o.origen : undefined,
  };
}

export function cargar(): Estado {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return { ...ESTADO_INICIAL };
    const o = JSON.parse(crudo) as Partial<Estado>;
    return {
      prompts: Array.isArray(o.prompts) ? o.prompts.map(promptValido).filter((p): p is Prompt => !!p) : [],
      favoritos: Array.isArray(o.favoritos) ? o.favoritos.filter(esTexto) : [],
      usos: o.usos && typeof o.usos === 'object' ? o.usos : {},
      valores: o.valores && typeof o.valores === 'object' ? o.valores : {},
      recordarValores: o.recordarValores !== false,
      ultimaCopia: esTexto(o.ultimaCopia) ? o.ultimaCopia : undefined,
      ultimoCambio: esTexto(o.ultimoCambio) ? o.ultimoCambio : undefined,
    };
  } catch {
    return { ...ESTADO_INICIAL };
  }
}

/** Devuelve false si el navegador no deja guardar (espacio lleno o navegación privada estricta). */
export function guardar(e: Estado): boolean {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(e));
    return true;
  } catch {
    return false;
  }
}

export interface Preferencias {
  idioma?: Idioma;
}

export function cargarPreferencias(): Preferencias {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PREFERENCIAS) ?? '{}') as Preferencias;
  } catch {
    return {};
  }
}

export function guardarPreferencias(p: Preferencias) {
  try {
    localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify({ ...cargarPreferencias(), ...p }));
  } catch {
    // Sin guardar preferencias la app funciona igual
  }
}
