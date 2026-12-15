import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Descarga un archivo generado en el navegador. */
export function descargar(contenido: Blob | string, nombre: string, tipo = 'text/plain;charset=utf-8') {
  const blob = typeof contenido === 'string' ? new Blob([contenido], { type: tipo }) : contenido;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Copia al portapapeles. Devuelve false si el navegador no lo permite. */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Navegadores sin permiso para el portapapeles: método antiguo
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** «Resumir un documento: versión 2» → «resumir-un-documento-version-2». */
export const nombreArchivo = (titulo: string) =>
  titulo
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'prompt';

export const hoy = () => new Date().toISOString().slice(0, 10);

/** «NOMBRE DEL ORGANISMO» → «Nombre del organismo», para las etiquetas de los campos. */
export const etiquetaVariable = (nombre: string) => {
  const minus = nombre.replace(/_/g, ' ').toLocaleLowerCase('es');
  return minus.charAt(0).toLocaleUpperCase('es') + minus.slice(1);
};
