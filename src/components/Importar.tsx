// Importar prompts de un archivo: primero se enseña lo que va a pasar y solo se añade al confirmar. Nunca se borra.
import { FileUp, Info, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Textos } from '../lib/i18n';
import { leerFilas, leerJson, planificar, type Lectura, type PlanImportacion } from '../lib/intercambio';
import type { Prompt } from '../lib/tipos';
import { Ventana } from './Ventana';

export function Importar({ abierto, onCerrar, actuales, onImportar, T }: { abierto: boolean; onCerrar: () => void; actuales: Prompt[]; onImportar: (nuevos: Prompt[]) => void; T: Textos }) {
  const [archivo, setArchivo] = useState<string | null>(null);
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [plan, setPlan] = useState<PlanImportacion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto) {
      setArchivo(null);
      setLectura(null);
      setPlan(null);
      setError(null);
    }
  }, [abierto]);

  const leer = async (f: File) => {
    setArchivo(f.name);
    setLectura(null);
    setPlan(null);
    setError(null);
    setLeyendo(true);
    try {
      let l: Lectura;
      if (/\.json$/i.test(f.name) || f.type === 'application/json') l = leerJson(await f.text());
      else if (/\.xlsx$/i.test(f.name)) {
        const { default: leerExcel } = await import('read-excel-file/browser');
        // La primera hoja del libro
        const hojas = await leerExcel(f);
        l = leerFilas((hojas[0]?.data ?? []) as unknown[][]);
      } else throw new Error('tipo');
      setLectura(l);
      setPlan(planificar(actuales, l.prompts));
    } catch (e) {
      const clave = e instanceof Error ? e.message : '';
      setError(T.erroresImportar[clave] ?? T.erroresImportar.formato);
    } finally {
      setLeyendo(false);
    }
  };

  return (
    <Ventana
      abierta={abierto}
      onCambiar={(v) => !v && onCerrar()}
      titulo={T.importarTitulo}
      icono={<Upload className="w-5 h-5 text-[#da291c] shrink-0" />}
      cerrar={T.cerrar}
      ancho="max-w-xl"
      pie={
        <>
          <button type="button" onClick={onCerrar} className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer">
            {T.cancelar}
          </button>
          <button
            type="button"
            disabled={!plan?.nuevos.length}
            onClick={() => plan && onImportar(plan.nuevos)}
            className="px-6 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            {T.confirmarImportar(plan?.nuevos.length ?? 0)}
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-600">{T.formatosAdmitidos}</p>
      <p className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mt-3">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#da291c]" />
        {T.importarNota}
      </p>

      <input
        ref={entrada}
        type="file"
        accept=".json,.xlsx,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) leer(f);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => entrada.current?.click()}
        className="mt-4 w-full flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-slate-300 rounded-xl text-slate-600 hover:border-[#da291c] hover:text-[#b8102a] cursor-pointer"
      >
        <FileUp className="w-6 h-6" />
        <span className="text-sm font-semibold">{archivo ?? T.elegirArchivo}</span>
      </button>

      {leyendo && <p className="text-sm text-slate-500 mt-4">…</p>}
      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-4">
          {error}
        </p>
      )}
      {plan && lectura && (
        <div className="mt-4 space-y-1.5 text-sm text-slate-700" aria-live="polite">
          <p className="font-semibold">{plan.nuevos.length ? T.seAnadiran(plan.nuevos.length) : T.nadaQueImportar}</p>
          {plan.repetidos > 0 && <p>{T.yaTienes(plan.repetidos)}</p>}
          {lectura.descartados > 0 && <p>{T.noLeidos(lectura.descartados)}</p>}
          {plan.nuevos.length > 0 && (
            <ul className="mt-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
              {plan.nuevos.map((p) => (
                <li key={p.id} className="px-3 py-1.5 text-xs flex justify-between gap-2">
                  <span className="truncate">{p.titulo}</span>
                  <span className="text-slate-500 shrink-0">{T.areas[p.area]}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Ventana>
  );
}
