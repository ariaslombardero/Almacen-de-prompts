// Editor de un prompt propio: texto en Markdown con vista previa, datos variables detectados, revisión rápida,
// mejora con IA (la propuesta se ve junto al texto actual y se acepta o se descarta) e historial de versiones.
import { CheckCircle2, Circle, History, Loader2, Pencil, Plus, Sparkles, Square, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConfigIa } from '../lib/ia/tipos';
import { generar, instrucciones, limpiarRespuesta, mensajeError, type Accion } from '../lib/ia';
import type { Textos } from '../lib/i18n';
import { aHtml } from '../lib/markdown';
import { calidad, type Comprobacion } from '../lib/revision';
import { AREAS, type Area, type Version } from '../lib/tipos';
import { cn } from '../lib/utils';
import { variables } from '../lib/variables';
import { Ayuda } from './Ayuda';
import { claseCampo, claseEtiqueta, Segmentado } from './Segmentado';
import { Ventana } from './Ventana';

export interface Borrador {
  id?: string;
  titulo: string;
  descripcion: string;
  texto: string;
  area: Area;
  etiquetas: string[];
  versiones?: Version[];
  origen?: string;
  creado?: string;
}

interface Props {
  borrador: Borrador | null;
  onGuardar: (b: Borrador) => void;
  onCerrar: () => void;
  T: Textos;
  config: ConfigIa | null;
  onConfigurarIa: () => void;
}

type Propuesta = { accion: Accion; texto: string; listo: boolean; error?: string };

const igual = (a: Borrador, b: Borrador) =>
  a.titulo === b.titulo && a.descripcion === b.descripcion && a.texto === b.texto && a.area === b.area && a.etiquetas.join('\u0000') === b.etiquetas.join('\u0000');

export function EditorPrompt({ borrador, onGuardar, onCerrar, T, config, onConfigurarIa }: Props) {
  const [b, setB] = useState<Borrador | null>(borrador);
  const [pestana, setPestana] = useState<'escribir' | 'vista'>('escribir');
  const [etiqueta, setEtiqueta] = useState('');
  const [nombreDato, setNombreDato] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preguntarCierre, setPreguntarCierre] = useState(false);
  const [propuesta, setPropuesta] = useState<Propuesta | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cancelar = useRef<AbortController | null>(null);
  const areaTexto = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setB(borrador);
    setPestana('escribir');
    setError(null);
    setPreguntarCierre(false);
    setPropuesta(null);
    setAviso(null);
    setEtiqueta('');
  }, [borrador]);

  useEffect(() => () => cancelar.current?.abort(), []);

  const vars = useMemo(() => (b ? variables(b.texto) : []), [b]);
  if (!b || !borrador) return null;

  // Un prompt nuevo con texto (p. ej. el del asistente) aún no está guardado: cerrar sin preguntar lo perdería
  const cambiado = !igual(b, borrador) || (!b.id && !!(b.texto.trim() || b.titulo.trim()));
  const q = calidad(b.texto, vars.length);
  const poner = (cambios: Partial<Borrador>) => setB((o) => (o ? { ...o, ...cambios } : o));

  const cerrar = (forzar = false) => {
    if (cambiado && !forzar) return setPreguntarCierre(true);
    cancelar.current?.abort();
    onCerrar();
  };

  const guardar = () => {
    if (!b.titulo.trim()) return setError(T.faltaTitulo);
    if (!b.texto.trim()) return setError(T.faltaTexto);
    onGuardar({ ...b, titulo: b.titulo.trim(), descripcion: b.descripcion.trim() });
  };

  const anadirEtiqueta = (texto: string) => {
    const nuevas = texto
      .split(',')
      .map((e) => e.trim())
      .filter((e) => e && !b.etiquetas.some((x) => x.toLowerCase() === e.toLowerCase()));
    if (nuevas.length) poner({ etiquetas: [...b.etiquetas, ...nuevas].slice(0, 20) });
    setEtiqueta('');
  };

  /** Inserta «[NOMBRE]» donde está el cursor. */
  const insertarDato = () => {
    const nombre = nombreDato.toLocaleUpperCase('es').replace(/[[\]|]/g, '').replace(/\s+/g, ' ').trim();
    if (!nombre) return;
    const ta = areaTexto.current;
    const ini = ta?.selectionStart ?? b.texto.length;
    const fin = ta?.selectionEnd ?? b.texto.length;
    const marca = `[${nombre}]`;
    poner({ texto: b.texto.slice(0, ini) + marca + b.texto.slice(fin) });
    setNombreDato('');
    setPestana('escribir');
    requestAnimationFrame(() => {
      ta?.focus();
      ta?.setSelectionRange(ini + marca.length, ini + marca.length);
    });
  };

  const pedirIa = async (accion: Accion) => {
    if (!config) return onConfigurarIa();
    if (!b.texto.trim()) return setError(T.faltaTexto);
    cancelar.current?.abort();
    const ctrl = new AbortController();
    cancelar.current = ctrl;
    setPropuesta({ accion, texto: '', listo: false });
    const destino = T.gl ? 'castellano' : 'gallego';
    try {
      const texto = await generar(config, b.texto, instrucciones(accion, destino), (t) => setPropuesta({ accion, texto: t, listo: false }), ctrl.signal);
      setPropuesta({ accion, texto: accion === 'revisar' ? texto : limpiarRespuesta(texto), listo: true });
    } catch (e) {
      if (!ctrl.signal.aborted) setPropuesta({ accion, texto: '', listo: true, error: mensajeError(e, T.gl ? 'gallego' : 'castellano') });
      else setPropuesta(null);
    }
  };

  const titulo = b.id ? T.editorEditar : T.editorNuevo;

  return (
    <Ventana
      abierta
      onCambiar={(v) => !v && cerrar()}
      titulo={titulo}
      icono={<Pencil className="w-5 h-5 text-[#da291c] shrink-0" />}
      cerrar={T.cerrar}
      ancho="max-w-6xl"
      pie={
        preguntarCierre ? (
          <div role="alertdialog" aria-label={T.sinGuardarTitulo} className="flex flex-wrap items-center justify-end gap-2 w-full">
            <p className="text-sm text-slate-700 mr-auto">
              <strong>{T.sinGuardarTitulo}.</strong> {T.sinGuardarTexto}
            </p>
            <button type="button" onClick={() => cerrar(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-red-700 hover:bg-red-50 cursor-pointer">
              {T.cerrarSinGuardar}
            </button>
            <button type="button" onClick={() => setPreguntarCierre(false)} className="px-4 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer">
              {T.seguirEditando}
            </button>
          </div>
        ) : (
          <>
            {error && (
              <p role="alert" className="text-sm text-red-700 mr-auto">
                {error}
              </p>
            )}
            <button type="button" onClick={() => cerrar()} className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer">
              {T.cancelar}
            </button>
            <button type="button" onClick={guardar} className="px-6 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer">
              {T.guardar}
            </button>
          </>
        )
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_20rem] gap-6">
        {/* Columna principal */}
        <div className="space-y-4 min-w-0">
          <div>
            <label htmlFor="ed-titulo" className={claseEtiqueta}>
              {T.campoTitulo}
            </label>
            <input
              id="ed-titulo"
              value={b.titulo}
              onChange={(e) => {
                poner({ titulo: e.target.value });
                setError(null);
              }}
              className={claseCampo}
              placeholder={T.campoTituloEj}
              maxLength={200}
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="ed-desc" className={claseEtiqueta}>
              {T.campoDescripcion}
            </label>
            <input id="ed-desc" value={b.descripcion} onChange={(e) => poner({ descripcion: e.target.value })} className={claseCampo} placeholder={T.campoDescripcionEj} maxLength={400} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ed-area" className={claseEtiqueta}>
                {T.areaEtiqueta}
              </label>
              <select id="ed-area" value={b.area} onChange={(e) => poner({ area: e.target.value as Area })} className={claseCampo}>
                {AREAS.map((a) => (
                  <option key={a} value={a}>
                    {T.areas[a]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ed-etiquetas" className={claseEtiqueta}>
                {T.etiquetas}
              </label>
              <div className="flex flex-wrap items-center gap-1 p-1.5 bg-white border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-[#da291c]/30 focus-within:border-[#da291c]">
                {b.etiquetas.map((e) => (
                  <span key={e} className="flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md bg-slate-100 text-xs text-slate-700">
                    {e}
                    <button type="button" onClick={() => poner({ etiquetas: b.etiquetas.filter((x) => x !== e) })} aria-label={T.quitarEtiqueta(e)} className="p-0.5 rounded hover:bg-slate-200 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  id="ed-etiquetas"
                  value={etiqueta}
                  onChange={(e) => (e.target.value.includes(',') ? anadirEtiqueta(e.target.value) : setEtiqueta(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      anadirEtiqueta(etiqueta);
                    } else if (e.key === 'Backspace' && !etiqueta && b.etiquetas.length) poner({ etiquetas: b.etiquetas.slice(0, -1) });
                  }}
                  onBlur={() => etiqueta && anadirEtiqueta(etiqueta)}
                  className="flex-1 min-w-24 px-1.5 py-1 text-sm outline-none bg-transparent"
                  aria-describedby="ed-etiquetas-ayuda"
                />
              </div>
              <p id="ed-etiquetas-ayuda" className="text-[11px] text-slate-500 mt-1">
                {T.campoEtiquetasAyuda}
              </p>
            </div>
          </div>

          {/* Propuesta de la IA */}
          {propuesta && (
            <section aria-live="polite" className="border border-red-100 bg-red-50/40 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-[#da291c] uppercase tracking-widest flex items-center gap-2">
                  {!propuesta.listo && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {propuesta.accion === 'revisar' ? T.revisionIa : T.propuesta} · {T.accionesIa[propuesta.accion][0]}
                </h4>
                {!propuesta.listo && (
                  <button type="button" onClick={() => cancelar.current?.abort()} className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer">
                    <Square className="w-3 h-3" />
                    {T.detener}
                  </button>
                )}
              </div>
              {propuesta.error ? (
                <p role="alert" className="text-sm text-red-700">
                  {propuesta.error}
                </p>
              ) : propuesta.accion === 'revisar' ? (
                <div className="output-prose bg-white border border-slate-200 rounded-lg p-3 max-h-80 overflow-y-auto" dangerouslySetInnerHTML={{ __html: aHtml(propuesta.texto || '…') }} />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 mb-1">{T.textoActual}</p>
                    <pre className="text-xs whitespace-pre-wrap break-words bg-white border border-slate-200 rounded-lg p-3 max-h-80 overflow-y-auto font-sans text-slate-600">{b.texto}</pre>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 mb-1">{T.propuesta}</p>
                    <pre className="text-xs whitespace-pre-wrap break-words bg-white border border-emerald-200 rounded-lg p-3 max-h-80 overflow-y-auto font-sans text-slate-800">{propuesta.texto || '…'}</pre>
                  </div>
                </div>
              )}
              {propuesta.listo && (
                <div className="flex flex-wrap items-center gap-2">
                  {propuesta.accion !== 'revisar' && !propuesta.error && propuesta.texto && (
                    <button
                      type="button"
                      onClick={() => {
                        poner({ texto: propuesta.texto });
                        setPropuesta(null);
                        setPestana('escribir');
                      }}
                      className="px-4 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                    >
                      {T.aceptar}
                    </button>
                  )}
                  <button type="button" onClick={() => setPropuesta(null)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer">
                    {propuesta.accion === 'revisar' || propuesta.error ? T.cerrar : T.descartar}
                  </button>
                  {propuesta.accion !== 'revisar' && !propuesta.error && <p className="text-xs text-slate-500 basis-full">{T.propuestaAviso}</p>}
                </div>
              )}
            </section>
          )}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="flex items-center gap-1.5">
                <label htmlFor="ed-texto" className="text-xs font-semibold text-slate-600">
                  {T.campoTexto}
                </label>
                <Ayuda etiqueta={T.ayudaVariablesEtiqueta}>
                  <span className="block font-semibold mb-1">{T.ayudaVariablesEtiqueta}</span>
                  {T.ayudaVariables.map((l) => (
                    <span key={l} className="block mt-1">
                      {l}
                    </span>
                  ))}
                </Ayuda>
              </span>
              <Segmentado
                valor={pestana}
                onCambiar={setPestana}
                etiqueta={T.campoTexto}
                opciones={[
                  { id: 'escribir', texto: T.escribir },
                  { id: 'vista', texto: T.vistaPrevia },
                ]}
              />
            </div>
            {pestana === 'escribir' ? (
              <textarea
                id="ed-texto"
                ref={areaTexto}
                value={b.texto}
                onChange={(e) => {
                  poner({ texto: e.target.value });
                  setError(null);
                }}
                rows={16}
                spellCheck
                className={cn(claseCampo, 'font-mono text-[13px] leading-relaxed resize-y min-h-64')}
              />
            ) : (
              <div className="output-prose min-h-64 p-4 bg-white border border-slate-200 rounded-lg" dangerouslySetInnerHTML={{ __html: aHtml(b.texto || '…', true) }} />
            )}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <input
                value={nombreDato}
                onChange={(e) => setNombreDato(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    insertarDato();
                  }
                }}
                aria-label={T.nombreDato}
                placeholder={T.nombreDato}
                className={cn(claseCampo, 'flex-1 min-w-48 py-1.5 text-xs')}
              />
              <button
                type="button"
                onClick={insertarDato}
                disabled={!nombreDato.trim()}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" />
                {T.insertarDato}
              </button>
            </div>
          </div>
        </div>

        {/* Columna lateral */}
        <aside className="space-y-5">
          <section className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <h4 className="text-xs font-bold text-[#da291c] uppercase tracking-widest mb-2">{T.datosDetectados}</h4>
            {vars.length === 0 ? (
              <p className="text-xs text-slate-500">{T.ningunDato}</p>
            ) : (
              <ul className="space-y-1">
                {vars.map((v) => (
                  <li key={v.nombre} className="flex items-center justify-between gap-2 text-xs">
                    <mark className="variable truncate">{v.nombre}</mark>
                    <span className="text-slate-500 shrink-0">
                      {T.tiposVariable[v.tipo]}
                      {v.tipo === 'lista' ? ` (${v.opciones.length})` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="p-4 bg-white border border-slate-200 rounded-xl">
            <h4 className="text-xs font-bold text-[#da291c] uppercase tracking-widest mb-2 flex items-center gap-1.5">
              {T.calidadTitulo} · {q.total}/5
              <Ayuda etiqueta={T.calidadTitulo}>{T.calidadAyuda}</Ayuda>
            </h4>
            <ul className="space-y-2">
              {(Object.keys(q.cumple) as Comprobacion[]).map((c) => (
                <li key={c} className="flex items-start gap-2 text-xs">
                  {q.cumple[c] ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <Circle className="w-4 h-4 text-slate-300 shrink-0" />}
                  <span>
                    <span className={cn('font-semibold', q.cumple[c] ? 'text-slate-800' : 'text-slate-600')}>{T.comprobaciones[c][0]}</span>
                    {!q.cumple[c] && <span className="block text-slate-500">{T.comprobaciones[c][1]}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-4 bg-white border border-slate-200 rounded-xl">
            <h4 className="text-xs font-bold text-[#da291c] uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {T.mejorarIa}
            </h4>
            {!config && (
              <p className="text-xs text-slate-500 mb-2">
                {T.iaSinConfigurar2}{' '}
                <button type="button" onClick={onConfigurarIa} className="font-semibold text-[#b8102a] underline cursor-pointer">
                  {T.configurarIa}
                </button>
              </p>
            )}
            <div className="space-y-1.5">
              {(['optimizar', 'estructurar', 'revisar', 'traducir'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  disabled={!!propuesta && !propuesta.listo}
                  onClick={() => pedirIa(a)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="block text-sm font-semibold text-slate-800">{T.accionesIa[a][0]}</span>
                  <span className="block text-[11px] text-slate-500">{T.accionesIa[a][1]}</span>
                </button>
              ))}
            </div>
          </section>

          {!!b.versiones?.length && (
            <section className="p-4 bg-white border border-slate-200 rounded-xl">
              <h4 className="text-xs font-bold text-[#da291c] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                {T.versiones}
              </h4>
              {aviso && <p className="text-[11px] text-emerald-700 mb-2">{aviso}</p>}
              <ul className="space-y-1.5">
                {b.versiones.map((v) => (
                  <li key={v.fecha} className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0">
                      <span className="block text-slate-700 truncate" title={v.titulo}>
                        {v.titulo}
                      </span>
                      <span className="block text-slate-500">{new Date(v.fecha).toLocaleString(T.gl ? 'gl-ES' : 'es-ES', { dateStyle: 'short', timeStyle: 'short' })}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        poner({ titulo: v.titulo, texto: v.texto });
                        setAviso(T.versionRecuperada);
                      }}
                      className="px-2 py-1 rounded-md border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                    >
                      {T.recuperar}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </Ventana>
  );
}
