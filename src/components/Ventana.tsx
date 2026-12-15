// Ventana modal con el mismo diseño que la «Guía de uso» del Analizador de ayudas. Escape y el fondo la cierran.
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/utils';

export function Ventana({
  abierta,
  onCambiar,
  titulo,
  icono,
  cerrar,
  ancho = 'max-w-2xl',
  pie,
  children,
}: {
  abierta: boolean;
  onCambiar: (v: boolean) => void;
  titulo: ReactNode;
  icono?: ReactNode;
  cerrar: string;
  ancho?: string;
  /** Botones fijos abajo, fuera de la zona que se desplaza. */
  pie?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={abierta} onOpenChange={onCambiar}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 animate-in fade-in duration-200" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            // Con ratón, el cursor va al primer campo para escribir sin más; en el móvil no, para no abrir el teclado
            if (!matchMedia('(pointer: fine)').matches) return;
            const campo = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(
              '[data-cuerpo] :is(input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([disabled]), textarea:not([disabled]), select:not([disabled]))'
            );
            if (campo) {
              e.preventDefault();
              campo.focus();
            }
          }}
          className={cn(
            'fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] w-[95%] max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl z-50 overflow-hidden outline-none animate-in zoom-in-95 duration-200',
            ancho
          )}
        >
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center gap-4 bg-slate-50/50 shrink-0">
            <Dialog.Title className="text-lg font-bold text-slate-900 flex items-center gap-2 min-w-0">
              {icono}
              <span className="truncate">{titulo}</span>
            </Dialog.Title>
            <Dialog.Close className="p-2 hover:bg-slate-200 rounded-full transition-colors cursor-pointer shrink-0" aria-label={cerrar}>
              <X className="w-5 h-5 text-slate-500" />
            </Dialog.Close>
          </div>
          <div data-cuerpo className="p-6 overflow-y-auto min-h-0 flex-1">{children}</div>
          {pie && <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0 flex flex-wrap items-center justify-end gap-2">{pie}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
