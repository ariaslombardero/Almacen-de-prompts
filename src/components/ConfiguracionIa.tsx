// Selector del proveedor de IA, el mismo que el del Analizador de ayudas y subvenciones (Gemini, Claude,
// compatibles con OpenAI y modelo local), en gallego y castellano. La conexión se prueba antes de guardarla.
import { AlertTriangle, CheckCircle2, ExternalLink, Eye, EyeOff, Globe2, Key, Loader2, Plug, RefreshCw, Server, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { mensajeError } from '../lib/ia';
import { listarModelos, probarConexion, type ModeloIa } from '../lib/ia/conectores';
import { ENDPOINTS_POR_DEFECTO, MODELO_POR_DEFECTO, NOMBRE_PROVEEDOR, SERVICIOS_COMPATIBLES, SERVIDORES_LOCALES, destinoDe, origenDe, type ConfigIa, type ProveedorIa } from '../lib/ia/tipos';
import { useIa } from '../lib/ia/useIa';
import type { Textos } from '../lib/i18n';
import type { Idioma } from '../lib/tipos';
import { cn } from '../lib/utils';
import { Ventana } from './Ventana';

type Pestana = 'gemini' | 'anthropic' | 'compatible' | 'local';
type Tx = (es: string, gl: string) => string;

const etiqueta = 'block text-xs font-bold text-slate-700 mb-1.5';
const entrada = 'w-full px-3 py-2 text-[13px] rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#da291c]';

function CampoClave({ etiquetaCampo, valor, onCambio, placeholder, tx }: { etiquetaCampo: React.ReactNode; valor: string; onCambio: (v: string) => void; placeholder: string; tx: Tx }) {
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
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#da291c] cursor-pointer"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </span>
      </label>
    </div>
  );
}

/** Lista de modelos pedida al proveedor con la configuración actual; permite escribir el identificador a mano. */
function SelectorModelo({ ia, listo, idioma, tx, onElegir }: { ia: ConfigIa; listo: boolean; idioma: Idioma; tx: Tx; onElegir: (m: string) => void }) {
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
        <button type="button" onClick={() => setRecarga((n) => n + 1)} disabled={!listo || estado === 'cargando'} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#da291c] disabled:opacity-50 cursor-pointer">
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

export function ConfiguracionIa({ T, onCerrar }: { T: Textos; onCerrar: () => void }) {
  const idioma: Idioma = T.gl ? 'gallego' : 'castellano';
  const tx: Tx = (es, gl) => (T.gl ? gl : es);
  const { config, recordar: recordarGuardado, guardar } = useIa();
  const inicial: Pestana = !config ? 'gemini' : config.proveedor === 'anthropic' || config.proveedor === 'gemini' || config.proveedor === 'compatible' ? config.proveedor : 'local';
  const [pestana, setPestana] = useState<Pestana>(inicial);
  const [gemini, setGemini] = useState<ConfigIa>(config?.proveedor === 'gemini' ? config : { proveedor: 'gemini', modelo: MODELO_POR_DEFECTO.gemini!, clave: '' });
  const [anthropic, setAnthropic] = useState<ConfigIa>(config?.proveedor === 'anthropic' ? config : { proveedor: 'anthropic', modelo: MODELO_POR_DEFECTO.anthropic!, clave: '' });
  const [compatible, setCompatible] = useState<ConfigIa>(config?.proveedor === 'compatible' ? config : { proveedor: 'compatible', modelo: '', clave: '', endpoint: ENDPOINTS_POR_DEFECTO.compatible });
  const [local, setLocal] = useState<ConfigIa>(inicial === 'local' && config ? config : { proveedor: 'ollama', modelo: '', endpoint: ENDPOINTS_POR_DEFECTO.ollama });
  const [recordar, setRecordar] = useState(recordarGuardado);
  const [probando, setProbando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actual = { gemini, anthropic, compatible, local }[pestana];
  const servicio = useMemo(
    () => SERVICIOS_COMPATIBLES.find((s) => s.endpoint && origenDe(s.endpoint) === origenDe(compatible.endpoint || '')) ?? SERVICIOS_COMPATIBLES[SERVICIOS_COMPATIBLES.length - 1],
    [compatible.endpoint]
  );
  const nombreServicio = (id: string, nombre: string) => (id === 'otro' ? tx('Otro servicio (URL propia)', 'Outro servizo (URL propia)') : nombre);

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

  const enlace = (href: string, texto: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100">
      <span className="text-xs font-semibold text-slate-900">{texto}</span>
      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
    </a>
  );
  const nota = (texto: string, ambar = false) => (
    <div className={cn('rounded-lg border px-3 py-2 text-[11px] leading-snug', ambar ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-600')}>{texto}</div>
  );

  const pestanas: Array<[Pestana, string, LucideIcon]> = [
    ['gemini', 'Google Gemini', Globe2],
    ['anthropic', 'Claude (Anthropic)', Sparkles],
    ['compatible', tx('Compatible con OpenAI', 'Compatible con OpenAI'), Plug],
    ['local', tx('Modelo local', 'Modelo local'), Server],
  ];

  return (
    <Ventana
      abierta
      onCambiar={(v) => !v && onCerrar()}
      titulo={tx('Proveedor de IA', 'Provedor de IA')}
      icono={<Key className="w-5 h-5 text-[#da291c] shrink-0" />}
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
          {tx(
            'Elige el modelo con el que probar y mejorar los prompts. Sin configurarlo puedes buscar, rellenar, copiar y descargar igualmente.',
            'Escolle o modelo co que probar e mellorar os prompts. Sen configuralo podes buscar, cubrir, copiar e descargar igual.'
          )}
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
              className={cn('flex items-center justify-center gap-1 rounded-md px-1.5 py-2 text-[11px] leading-tight font-semibold cursor-pointer', pestana === id ? 'bg-white text-[#da291c] shadow-sm' : 'text-slate-500 hover:text-slate-800')}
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
            {tx(
              'La clave se guarda solo en este navegador (durante la sesión, salvo que marques «Recordar») y se envía únicamente al proveedor elegido. Esta aplicación no tiene servidor propio.',
              'A chave gárdase só neste navegador (durante a sesión, agás que marques «Lembrar») e envíase unicamente ao provedor elixido. Esta aplicación non ten servidor propio.'
            )}
          </p>
        </div>

        {pestana === 'gemini' && (
          <>
            <CampoClave tx={tx} etiquetaCampo={tx('Clave API (API Key) de Google AI Studio', 'Chave API (API Key) de Google AI Studio')} valor={gemini.clave || ''} onCambio={(v) => setGemini({ ...gemini, clave: v })} placeholder="AIzaSy..." />
            {nota(
              tx(
                'En el nivel gratuito de la API de Gemini, Google puede usar tus peticiones para mejorar sus productos y someterlas a revisión humana. No envíes datos personales ni información reservada.',
                'No nivel gratuíto da API de Gemini, Google pode usar as túas peticións para mellorar os seus produtos e sometelas a revisión humana. Non envíes datos persoais nin información reservada.'
              ),
              true
            )}
            <SelectorModelo key="gemini" ia={gemini} listo={(gemini.clave?.trim().length ?? 0) >= 30} idioma={idioma} tx={tx} onElegir={(m) => setGemini((c) => ({ ...c, modelo: m }))} />
            {enlace('https://aistudio.google.com/app/apikey', tx('Obtener clave en Google AI Studio', 'Obter chave en Google AI Studio'))}
          </>
        )}

        {pestana === 'anthropic' && (
          <>
            <CampoClave tx={tx} etiquetaCampo={tx('Clave API (API Key) de Anthropic', 'Chave API (API Key) de Anthropic')} valor={anthropic.clave || ''} onCambio={(v) => setAnthropic({ ...anthropic, clave: v })} placeholder="sk-ant-..." />
            <SelectorModelo key="anthropic" ia={anthropic} listo={(anthropic.clave?.trim().length ?? 0) > 20} idioma={idioma} tx={tx} onElegir={(m) => setAnthropic((c) => ({ ...c, modelo: m }))} />
            {nota(
              tx(
                'Los textos se procesan en los servidores de Anthropic. Claude Opus es el más preciso; Sonnet y Haiku son más rápidos y baratos.',
                'Os textos procésanse nos servidores de Anthropic. Claude Opus é o máis preciso; Sonnet e Haiku son máis rápidos e baratos.'
              )
            )}
            {enlace('https://console.anthropic.com/settings/keys', tx('Obtener clave en la consola de Anthropic', 'Obter chave na consola de Anthropic'))}
          </>
        )}

        {pestana === 'compatible' && (
          <>
            <label className={etiqueta}>
              {tx('Servicio', 'Servizo')}
              <select
                value={servicio.id}
                onChange={(e) => {
                  const s = SERVICIOS_COMPATIBLES.find((x) => x.id === e.target.value)!;
                  setCompatible({ ...compatible, endpoint: s.endpoint, clave: '', modelo: '' });
                }}
                className={cn(entrada, 'mt-1.5 font-normal')}
              >
                {SERVICIOS_COMPATIBLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {nombreServicio(s.id, s.nombre)}
                  </option>
                ))}
              </select>
            </label>
            <label className={etiqueta}>
              {tx('URL del servicio', 'URL do servizo')}
              <input
                value={compatible.endpoint || ''}
                onChange={(e) => {
                  // La clave de un servicio no debe acabar en otro
                  const cambiaOrigen = origenDe(e.target.value) !== origenDe(compatible.endpoint || '');
                  setCompatible({ ...compatible, endpoint: e.target.value, ...(cambiaOrigen ? { clave: '' } : {}) });
                }}
                className={cn(entrada, 'mt-1.5 font-normal font-mono')}
                placeholder="https://…/v1"
              />
            </label>
            <CampoClave
              tx={tx}
              etiquetaCampo={
                <>
                  {tx('Clave API (API Key)', 'Chave API (API Key)')}
                  {origenDe(compatible.endpoint || '') && (
                    <span className="font-normal text-slate-500">
                      {' '}
                      ({tx('solo se envía a', 'só se envía a')} {origenDe(compatible.endpoint || '')})
                    </span>
                  )}
                </>
              }
              valor={compatible.clave || ''}
              onCambio={(v) => setCompatible({ ...compatible, clave: v })}
              placeholder="sk-..."
            />
            <SelectorModelo key="compatible" ia={compatible} listo={Boolean(origenDe(compatible.endpoint || '')) && Boolean(compatible.clave?.trim())} idioma={idioma} tx={tx} onElegir={(m) => setCompatible((c) => ({ ...c, modelo: m }))} />
            {nota(tx('Algunos servicios no admiten peticiones desde el navegador; si falla la conexión, prueba otro.', 'Algúns servizos non admiten peticións desde o navegador; se falla a conexión, proba outro.'))}
            {servicio.claves && enlace(servicio.claves, `${tx('Obtener clave en', 'Obter chave en')} ${servicio.nombre}`)}
          </>
        )}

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
            {nota(
              tx(
                'El modelo se ejecuta en tu equipo o en un servidor de tu organización: los textos no salen a internet. Ollama debe admitir peticiones del navegador (variable OLLAMA_ORIGINS).',
                'O modelo execútase no teu equipo ou nun servidor da túa organización: os textos non saen a internet. Ollama debe admitir peticións do navegador (variable OLLAMA_ORIGINS).'
              )
            )}
          </>
        )}

        <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
          <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} className="mt-0.5 accent-[#da291c]" />
          <span>{tx('Recordar la configuración en este equipo. Si no lo marcas, se borra al cerrar la pestaña.', 'Lembrar a configuración neste equipo. Se non o marcas, bórrase ao pechar a lapela.')}</span>
        </label>
      </div>
    </Ventana>
  );
}
