// Piezas de los formularios de conexión con la IA.
import { AlertTriangle, CheckCircle2, ExternalLink, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { mensajeError } from '../../lib/ia';
import { listarModelos, type ModeloIa } from '../../lib/ia/conectores';
import { MODELO_POR_DEFECTO, type ConfigIa } from '../../lib/ia/tipos';
import type { Idioma } from '../../lib/tipos';
import { cn } from '../../lib/utils';

export type Tx = (es: string, gl: string) => string;

export const etiqueta = 'block text-xs font-bold text-slate-700 mb-1.5';
export const entrada = 'w-full px-3 py-2 text-[13px] rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-marca';

export function CampoClave({ etiquetaCampo, valor, onCambio, placeholder, tx }: { etiquetaCampo: ReactNode; valor: string; onCambio: (v: string) => void; placeholder: string; tx: Tx }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label className={etiqueta}>
        {etiquetaCampo}
        <span className="relative block mt-1.5">
          <input type={visible ? 'text' : 'password'} value={valor} onChange={(e) => onCambio(e.target.value)} placeholder={placeholder} autoComplete="off" className={cn(entrada, 'pr-10 font-normal')} />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={tx('Mostrar u ocultar la clave', 'Amosar ou ocultar a chave')}
            aria-pressed={visible}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-marca cursor-pointer"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </span>
      </label>
    </div>
  );
}

/** Lista de modelos pedida al proveedor con la configuración actual; permite escribir el identificador a mano. */
export function SelectorModelo({ ia, listo, idioma, tx, onElegir }: { ia: ConfigIa; listo: boolean; idioma: Idioma; tx: Tx; onElegir: (m: string) => void }) {
  const [modelos, setModelos] = useState<ModeloIa[]>([]);
  const [estado, setEstado] = useState<'esperando' | 'cargando' | 'cargada' | 'vacia'>('esperando');
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const conexion = `${ia.proveedor}|${ia.endpoint ?? ''}|${ia.clave ?? ''}`;

  useEffect(() => {
    setError(null);
    setModelos([]);
    if (!listo) {
      setEstado('esperando');
      return;
    }
    let vigente = true;
    setEstado('cargando');
    const t = setTimeout(async () => {
      try {
        const lista = await listarModelos(ia);
        if (!vigente) return;
        setModelos(lista);
        setEstado(lista.length ? 'cargada' : 'vacia');
        if (lista.length && !manual && !lista.some((m) => m.id === ia.modelo)) onElegir(lista.find((m) => m.id === MODELO_POR_DEFECTO[ia.proveedor])?.id ?? lista[0].id);
      } catch (e) {
        if (!vigente) return;
        setEstado('vacia');
        setError(mensajeError(e, idioma));
      }
    }, 500);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
    // Solo al cambiar la conexión: elegir un modelo no vuelve a pedir la lista
  }, [conexion, listo, recarga]);

  const modoManual = manual || estado === 'vacia';
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-700">{tx('Modelo', 'Modelo')}</span>
        <button type="button" onClick={() => setRecarga((n) => n + 1)} disabled={!listo || estado === 'cargando'} className="inline-flex items-center gap-1 text-[11px] font-semibold text-marca disabled:opacity-50 cursor-pointer">
          <RefreshCw className={cn('w-3 h-3', estado === 'cargando' && 'animate-spin')} />
          {tx('Actualizar lista', 'Actualizar lista')}
        </button>
      </div>
      {estado === 'cargada' && (
        <div className="flex items-center gap-1 text-[11px] text-emerald-700">
          <CheckCircle2 className="w-3 h-3" />
          {modelos.length === 1 ? tx('1 modelo disponible', '1 modelo dispoñible') : `${modelos.length} ${tx('modelos disponibles', 'modelos dispoñibles')}`}
        </div>
      )}
      {error && (
        <div className="flex items-start gap-1.5 text-[11px] text-amber-700">
          <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {modoManual ? (
        <div className="flex gap-2">
          <input aria-label={tx('Identificador del modelo', 'Identificador do modelo')} value={ia.modelo} onChange={(e) => onElegir(e.target.value)} className={cn(entrada, 'font-mono')} placeholder={tx('Identificador del modelo', 'Identificador do modelo')} />
          {estado === 'cargada' && (
            <button type="button" onClick={() => setManual(false)} className="px-2.5 text-xs font-semibold rounded-lg border border-slate-200 whitespace-nowrap cursor-pointer">
              {tx('Ver lista', 'Ver lista')}
            </button>
          )}
        </div>
      ) : (
        <select
          aria-label={tx('Modelo', 'Modelo')}
          value={estado === 'cargada' ? ia.modelo : ''}
          onChange={(e) => (e.target.value === '__manual__' ? setManual(true) : onElegir(e.target.value))}
          disabled={estado !== 'cargada'}
          className={cn(entrada, 'disabled:bg-slate-50 disabled:text-slate-400')}
        >
          {estado !== 'cargada' && <option value="">{estado === 'cargando' ? tx('Cargando modelos…', 'Cargando modelos…') : tx('Pon la clave o la URL para ver los modelos', 'Pon a chave ou a URL para ver os modelos')}</option>}
          {modelos.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
          {estado === 'cargada' && <option value="__manual__">{tx('Otro / escribir manualmente', 'Outro / escribir manualmente')}</option>}
        </select>
      )}
    </div>
  );
}

export const enlace = (href: string, texto: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100">
    <span className="text-xs font-semibold text-slate-900">{texto}</span>
    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
  </a>
);

export const nota = (texto: string, ambar = false) => (
  <div className={cn('rounded-lg border px-3 py-2 text-[11px] leading-snug', ambar ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-600')}>{texto}</div>
);
