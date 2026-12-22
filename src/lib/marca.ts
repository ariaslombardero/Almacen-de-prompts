// Marca común del Word y el PDF: colores, logotipo y textos de la banda y el pie. Lo propio de la marca, en ../marca.
import { MARCA } from '../marca';
import { VERSION } from './version.js';

export const MARCA_OSCURO = MARCA.documento.oscuro; // banda de título, títulos y cabeceras de tabla
export const ACENTO = MARCA.documento.acento; // filetes y enlaces
export const OSCURO = '0F172A';
export const GRIS = '64748B';
export const MARCA_SUAVE = MARCA.documento.suave; // texto secundario sobre la banda

export interface Logo {
  bytes: Uint8Array;
  /** Alto / ancho. */
  proporcion: number;
}

/** Logotipo de la cabecera: el SVG de /public convertido a PNG con el canvas del navegador. Fuera del navegador, null. */
export async function logoDocumento(ancho = 1400): Promise<Logo | null> {
  try {
    if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
    const img = new Image();
    img.src = MARCA.logo;
    await img.decode();
    const proporcion = img.naturalHeight / img.naturalWidth;
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = Math.round(ancho * proporcion);
    lienzo.getContext('2d')!.drawImage(img, 0, 0, lienzo.width, lienzo.height);
    const blob = await new Promise<Blob | null>((r) => lienzo.toBlob(r, 'image/png'));
    if (!blob) return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), proporcion };
  } catch {
    // Sin logotipo el documento sale igual, con el nombre de la marca escrito
    return null;
  }
}

export type IdiomaDoc = 'castellano' | 'gallego';

/** Textos de la banda y del pie de un documento descargado. */
export const textosDocumento = (idioma: IdiomaDoc | undefined, titulo?: string, subtitulo?: string) => {
  const gl = idioma === 'gallego';
  const fecha = new Date().toLocaleDateString(gl ? 'gl-ES' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  return {
    gl,
    titulo: titulo?.trim() || 'Prompts',
    aplicacion: MARCA.aplicacion.toLocaleUpperCase('es-ES'),
    pieBanda: `${subtitulo ?? 'Prompt'}  ·  ${fecha}`,
    piePagina: `${MARCA.pie[gl ? 'gallego' : 'castellano']} · Versión ${VERSION} · ${gl ? 'Páxina' : 'Página'}`,
  };
};
