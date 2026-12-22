// Selector del proveedor de IA: los servicios externos que ofrezca esta versión y el modelo local, en gallego y
// castellano. La conexión se prueba antes de guardarla.
import { Key, Loader2, Server, ShieldCheck } from 'lucide-react';
import { useState, type ElementType } from 'react';
import { mensajeError } from '../lib/ia';
import { probarConexion } from '../lib/ia/conectores';
import { ENDPOINTS_POR_DEFECTO, NOMBRE_PROVEEDOR, SERVIDORES_LOCALES, destinoDe, esLocal, origenDe, type ConfigIa, type ProveedorIa } from '../lib/ia/tipos';
import { useIa } from '../lib/ia/useIa';
import type { Textos } from '../lib/i18n';
import type { Idioma } from '../lib/tipos';
import { MARCA } from '../marca';
import { cn } from '../lib/utils';
import { CampoClave, SelectorModelo, entrada, etiqueta, nota, type Tx } from './ia/Campos';
import { PESTANAS_EXTERNAS, PanelExterno } from './ia/PanelesExternos';
import { Ventana } from './Ventana';

export function ConfiguracionIa({ T, onCerrar }: { T: Textos; onCerrar: () => void }) {
  const idioma: Idioma = T.gl ? 'gallego' : 'castellano';
  const tx: Tx = (es, gl) => (T.gl ? gl : es);
  const { config, recordar: recordarGuardado, guardar } = useIa();
  const inicial: string = !config ? (PESTANAS_EXTERNAS[0]?.id ?? 'local') : esLocal(config.proveedor) ? 'local' : config.proveedor;
  const [pestana, setPestana] = useState<string>(inicial);
  const [externos, setExternos] = useState<Record<string, ConfigIa>>(() => Object.fromEntries(PESTANAS_EXTERNAS.map((p) => [p.id, config?.proveedor === p.id ? config : p.inicial])));
  const [local, setLocal] = useState<ConfigIa>(config && esLocal(config.proveedor) ? config : { proveedor: 'ollama', modelo: '', endpoint: ENDPOINTS_POR_DEFECTO.ollama });
  const [recordar, setRecordar] = useState(recordarGuardado);
  const [probando, setProbando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actual = pestana === 'local' ? local : externos[pestana];

  const guardarConfig = async () => {
    setError(null);
    if (!actual.modelo.trim()) return setError(tx('Indica el modelo.', 'Indica o modelo.'));
    setProbando(true);
    try {
      const limpio: ConfigIa = { ...actual, modelo: actual.modelo.trim(), clave: actual.clave?.trim() || undefined, endpoint: actual.endpoint?.trim() || undefined };
      await probarConexion(limpio);
      guardar(limpio, recordar);
      onCerrar();
    } catch (e) {
      setError(mensajeError(e, idioma));
    } finally {
      setProbando(false);
    }
  };

  const pestanas: Array<[string, string, ElementType]> = [...PESTANAS_EXTERNAS.map((p): [string, string, ElementType] => [p.id, p.texto(tx), p.Icono]), ['local', tx('Modelo local', 'Modelo local'), Server]];

  return (
    <Ventana
      abierta
      onCambiar={(v) => !v && onCerrar()}
      titulo={tx('Proveedor de IA', 'Provedor de IA')}
      icono={<Key className="w-5 h-5 text-marca shrink-0" />}
      cerrar={T.cerrar}
      ancho="max-w-[36rem]"
      pie={
        <div className="w-full flex flex-col gap-2">
          {error && (
            <p role="alert" className="text-xs text-red-600 font-medium">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={guardarConfig}
            disabled={probando || !actual.modelo.trim()}
            className="w-full py-2.5 rounded-xl text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {probando && <Loader2 className="w-4 h-4 animate-spin" />}
            {probando ? tx('Comprobando la conexión…', 'Comprobando a conexión…') : tx('Probar y guardar', 'Probar e gardar')}
          </button>
          {config && (
            <button
              type="button"
              onClick={() => {
                guardar(null, false);
                onCerrar();
              }}
              className="w-full text-slate-500 hover:text-red-600 text-xs font-medium cursor-pointer py-1"
            >
              {tx('Borrar la configuración y la clave', 'Borrar a configuración e a chave')}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-3.5">
        <p className="text-[13px] text-slate-600 leading-snug">
          {MARCA.ia.introConfiguracion[idioma]}
        </p>

        {config && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 flex items-start gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
            <div className="min-w-0 text-[12px] leading-snug">
              <p className="font-bold text-emerald-900">
                {tx('En uso', 'En uso')}: {NOMBRE_PROVEEDOR[config.proveedor]} · <span className="font-mono font-semibold break-all">{config.modelo}</span>
              </p>
              <p className="text-emerald-800">
                {tx('Los textos se envían a', 'Os textos envíanse a')} {destinoDe(config)} ·{' '}
                {recordarGuardado ? tx('clave recordada en este navegador', 'chave lembrada neste navegador') : tx('clave solo para esta sesión', 'chave só para esta sesión')}
              </p>
            </div>
          </div>
        )}

        <div role="tablist" className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-slate-100 border border-slate-200 rounded-lg p-1">
          {pestanas.map(([id, texto, Icono]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pestana === id}
              onClick={() => {
                setPestana(id);
                setError(null);
              }}
              className={cn('flex items-center justify-center gap-1 rounded-md px-1.5 py-2 text-[11px] leading-tight font-semibold cursor-pointer', pestana === id ? 'bg-white text-marca shadow-sm' : 'text-slate-500 hover:text-slate-800')}
            >
              <Icono className="w-3.5 h-3.5 shrink-0" />
              <span>{texto}</span>
              {config && id === inicial && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title={tx('En uso', 'En uso')} />}
            </button>
          ))}
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-blue-800 leading-snug">
            {MARCA.ia.privacidad[idioma]}
          </p>
        </div>

        {pestana !== 'local' && <PanelExterno ia={actual} onCambio={(c) => setExternos({ ...externos, [pestana]: c })} idioma={idioma} tx={tx} />}

        {pestana === 'local' && (
          <>
            <label className={etiqueta}>
              {tx('Tipo de servidor', 'Tipo de servidor')}
              <select
                value={local.proveedor}
                onChange={(e) => {
                  const p = e.target.value as ProveedorIa;
                  setLocal({ proveedor: p, modelo: '', endpoint: ENDPOINTS_POR_DEFECTO[p] });
                }}
                className={cn(entrada, 'mt-1.5 font-normal')}
              >
                {SERVIDORES_LOCALES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className={etiqueta}>
              {tx('URL del servidor', 'URL do servidor')}
              <input value={local.endpoint || ''} onChange={(e) => setLocal({ ...local, endpoint: e.target.value })} className={cn(entrada, 'mt-1.5 font-normal font-mono')} placeholder={ENDPOINTS_POR_DEFECTO.ollama} />
            </label>
            <SelectorModelo key={local.proveedor} ia={local} listo={Boolean(origenDe(local.endpoint || ''))} idioma={idioma} tx={tx} onElegir={(m) => setLocal((c) => ({ ...c, modelo: m }))} />
            <CampoClave tx={tx} etiquetaCampo={tx('Clave API (opcional, si el servidor la pide)', 'Chave API (opcional, se o servidor a pide)')} valor={local.clave || ''} onCambio={(v) => setLocal({ ...local, clave: v })} placeholder={tx('Opcional', 'Opcional')} />
            {nota(MARCA.ia.notaLocal[idioma])}
          </>
        )}

        <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
          <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} className="mt-0.5 accent-marca" />
          <span>{tx('Recordar la configuración en este equipo. Si no lo marcas, se borra al cerrar la pestaña.', 'Lembrar a configuración neste equipo. Se non o marcas, bórrase ao pechar a lapela.')}</span>
        </label>
      </div>
    </Ventana>
  );
}
