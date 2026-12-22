// Tarjeta de un prompt en la lista: lo justo para reconocerlo y el botón «Usar» a la vista.
import { Copy, Download, Files, MoreHorizontal, Pencil, Play, Share2, Star, Trash2 } from 'lucide-react';
import { memo } from 'react';
import type { Textos } from '../lib/i18n';
import { esDeBiblioteca, type Prompt } from '../lib/tipos';
import { cn } from '../lib/utils';
import { MARCA } from '../marca';
import { trozos, variables } from '../lib/variables';
import { Menu, type Opcion } from './Menu';

export type FormatoDescarga = 'txt' | 'md' | 'docx' | 'pdf' | 'json';

interface Props {
  p: Prompt;
  T: Textos;
  favorito: boolean;
  veces: number;
  onUsar: (p: Prompt) => void;
  onFavorito: (id: string) => void;
  onEditar: (p: Prompt) => void;
  onCopiarAMios: (p: Prompt) => void;
  onCompartir: (p: Prompt) => void;
  onDescargar: (p: Prompt, formato: FormatoDescarga) => void;
  onBorrar: (p: Prompt) => void;
  onEtiqueta: (e: string) => void;
}

/** Primeras líneas del texto con las variables marcadas, para los prompts sin «Para qué sirve». */
function Extracto({ texto }: { texto: string }) {
  const corto = texto.replace(/^#+\s*/gm, '').replace(/\*\*/g, '').slice(0, 260);
  return (
    <p className="text-sm text-slate-600 line-clamp-3 whitespace-pre-line">
      {trozos(corto).map((t, i) => ('texto' in t ? <span key={i}>{t.texto}</span> : <mark key={i} className="variable">[{t.variable}]</mark>))}
    </p>
  );
}

export const TarjetaPrompt = memo(function TarjetaPrompt({ p, T, favorito, veces, onUsar, onFavorito, onEditar, onCopiarAMios, onCompartir, onDescargar, onBorrar, onEtiqueta }: Props) {
  const deBiblioteca = esDeBiblioteca(p);
  const numDatos = variables(p.texto).length;

  const opciones: Opcion[] = [
    deBiblioteca
      ? { id: 'copiar', etiqueta: T.copiarAMios, para: T.copiarAMiosPara, icono: <Files className="w-4 h-4" />, accion: () => onCopiarAMios(p) }
      : { id: 'editar', etiqueta: T.editar, icono: <Pencil className="w-4 h-4" />, accion: () => onEditar(p) },
    ...(!deBiblioteca ? [{ id: 'duplicar', etiqueta: T.duplicar, icono: <Copy className="w-4 h-4" />, accion: () => onCopiarAMios(p) }] : []),
    { id: 'compartir', etiqueta: T.compartir, icono: <Share2 className="w-4 h-4" />, accion: () => onCompartir(p) },
    { id: 'docx', etiqueta: `${T.descargar}: Word`, icono: <Download className="w-4 h-4" />, accion: () => onDescargar(p, 'docx') },
    { id: 'pdf', etiqueta: `${T.descargar}: PDF`, icono: <Download className="w-4 h-4" />, accion: () => onDescargar(p, 'pdf') },
    { id: 'md', etiqueta: `${T.descargar}: Markdown`, icono: <Download className="w-4 h-4" />, accion: () => onDescargar(p, 'md') },
    { id: 'json', etiqueta: `${T.descargar}: JSON`, para: T.jsonPara, icono: <Download className="w-4 h-4" />, accion: () => onDescargar(p, 'json') },
    ...(!deBiblioteca ? [{ id: 'borrar', etiqueta: T.borrar, icono: <Trash2 className="w-4 h-4" />, peligro: true, accion: () => onBorrar(p) }] : []),
  ];

  return (
    <article className="group bg-white border border-marca-oscuro rounded-[10px] shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-marca-banda rounded-t-[9px] border-b border-marca-borde">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="px-2 py-0.5 rounded-full bg-white border border-marca-borde text-[11px] font-semibold text-marca-oscuro truncate">{T.areas[p.area]}</span>
          {deBiblioteca && <span className="px-2 py-0.5 rounded-full bg-marca text-[11px] font-semibold text-white">{MARCA.etiquetaTarjeta}</span>}
          {p.origen && <span className="px-2 py-0.5 rounded-full bg-white/70 border border-marca-borde text-[11px] font-medium text-marca-oscuro" title={T.adaptado}>{T.adaptado}</span>}
        </div>
        <button
          type="button"
          onClick={() => onFavorito(p.id)}
          aria-pressed={favorito}
          aria-label={favorito ? T.quitarFavorito : T.anadirFavorito}
          title={favorito ? T.quitarFavorito : T.anadirFavorito}
          className="p-1.5 -m-1.5 rounded-full hover:bg-white/60 cursor-pointer shrink-0"
        >
          <Star className={cn('w-4.5 h-4.5', favorito ? 'fill-amber-400 text-amber-500' : 'text-slate-500')} />
        </button>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
      <div className="min-w-0">
        <h3 className="font-bold text-slate-900 leading-snug">
          <button type="button" onClick={() => onUsar(p)} className="text-left hover:text-marca-enlace cursor-pointer">
            {p.titulo}
          </button>
        </h3>
        <div className="mt-1.5">{p.descripcion ? <p className="text-sm text-slate-600 line-clamp-3">{p.descripcion}</p> : <Extracto texto={p.texto} />}</div>
      </div>

      {p.etiquetas.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {p.etiquetas.slice(0, 5).map((e) => (
            <button key={e} type="button" onClick={() => onEtiqueta(e)} className="px-2 py-0.5 rounded-md border border-slate-200 text-[11px] text-slate-600 hover:border-slate-400 hover:text-slate-900 cursor-pointer">
              #{e}
            </button>
          ))}
        </div>
      )}

      <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
        <p className="text-[11px] text-slate-500 leading-tight">
          {numDatos > 0 ? T.datosN(numDatos) : ''}
          {numDatos > 0 && veces > 0 ? ' · ' : ''}
          {veces > 0 ? T.usadoN(veces) : ''}
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          <Menu
            boton={<MoreHorizontal className="w-4 h-4" />}
            etiqueta={T.masAcciones}
            opciones={opciones}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          />
          <button type="button" onClick={() => onUsar(p)} className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer">
            <Play className="w-3.5 h-3.5" />
            {T.usar}
          </button>
        </div>
      </div>
      </div>
    </article>
  );
});
