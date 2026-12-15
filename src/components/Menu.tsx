// Menú desplegable de acciones (el botón «⋯» de cada tarjeta). Se cierra al pulsar fuera, con Escape o al elegir.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';

export interface Opcion {
  id: string;
  etiqueta: string;
  para?: string;
  icono?: ReactNode;
  peligro?: boolean;
  accion: () => void;
}

export function Menu({ boton, etiqueta, opciones, className, alinear = 'derecha' }: { boton: ReactNode; etiqueta: string; opciones: Opcion[]; className?: string; alinear?: 'derecha' | 'izquierda' }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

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
      <button type="button" onClick={() => setAbierto(!abierto)} aria-haspopup="menu" aria-expanded={abierto} aria-label={etiqueta} title={etiqueta} className={className}>
        {boton}
      </button>
      {abierto && (
        <div role="menu" className={cn('absolute mt-1 min-w-56 max-w-[90vw] bg-white border border-slate-200 rounded-xl shadow-xl z-40 py-1', alinear === 'derecha' ? 'right-0' : 'left-0')}>
          {opciones.map((o) => (
            <button
              key={o.id}
              role="menuitem"
              type="button"
              onClick={() => {
                setAbierto(false);
                o.accion();
              }}
              className={cn('w-full text-left px-3 py-2 hover:bg-slate-50 cursor-pointer flex items-start gap-2.5', o.peligro ? 'text-red-700' : 'text-slate-800')}
            >
              {o.icono && <span className="mt-0.5 shrink-0 text-slate-500">{o.icono}</span>}
              <span>
                <span className="block text-sm font-semibold">{o.etiqueta}</span>
                {o.para && <span className="block text-xs text-slate-500 font-normal">{o.para}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
