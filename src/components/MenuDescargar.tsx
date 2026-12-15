// Menú «Descargar», igual que el de MencIA Licita: un botón y, para cada formato, para qué sirve.
import { ChevronDown, Download, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';

export interface OpcionDescarga {
  id: string;
  etiqueta: string;
  /** Para qué sirve, en una línea. */
  para: string;
  accion: () => Promise<void> | void;
}

export function MenuDescargar({
  opciones,
  etiqueta,
  onError,
  secundario = false,
  icono,
  alinear = 'derecha',
}: {
  opciones: OpcionDescarga[];
  etiqueta: string;
  onError: (e: unknown) => void;
  /** Botón blanco con borde en lugar de negro. */
  secundario?: boolean;
  icono?: ReactNode;
  alinear?: 'derecha' | 'izquierda';
}) {
  const [abierto, setAbierto] = useState(false);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const caja = useRef<HTMLDivElement>(null);

  // Se cierra al pulsar fuera o con Escape
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        className={cn(
          'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
          secundario ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' : 'bg-slate-900 text-white hover:bg-slate-800'
        )}
      >
        {ocupado ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (icono ?? <Download className="w-3.5 h-3.5" />)}
        {etiqueta}
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      {abierto && (
        <div role="menu" className={cn('absolute mt-1 w-80 max-w-[90vw] bg-white border border-slate-200 rounded-xl shadow-xl z-40 py-1', alinear === 'derecha' ? 'right-0' : 'left-0')}>
          {opciones.map((o) => (
            <button
              key={o.id}
              role="menuitem"
              type="button"
              disabled={!!ocupado}
              onClick={async () => {
                setAbierto(false);
                setOcupado(o.id);
                try {
                  await o.accion();
                } catch (e) {
                  onError(e);
                } finally {
                  setOcupado(null);
                }
              }}
              className="w-full text-left px-3 py-2 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <span className="block text-sm font-semibold text-slate-800">{o.etiqueta}</span>
              <span className="block text-xs text-slate-500">{o.para}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
