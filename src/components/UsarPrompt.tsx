// «Usar el prompt»: un campo por cada dato variable, el texto final a la vista, copiar y, si hay modelo configurado,
// probarlo con la IA. Antes de copiar o enviar, avisa si el texto lleva datos personales.
import { AlertTriangle, Check, Copy, Eraser, Loader2, Play, ShieldAlert, Sparkles, Square } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConfigIa } from '../lib/ia/tipos';
import { generar, INSTRUCCION_PRUEBA, mensajeError } from '../lib/ia';
import type { Textos } from '../lib/i18n';
import { aHtml } from '../lib/markdown';
import { datosPersonales } from '../lib/revision';
import type { Prompt } from '../lib/tipos';
import { cn, copiarTexto, etiquetaVariable } from '../lib/utils';
import { fechaATexto, rellenar, sinRellenar, textoAFecha, trozos, variables, type Variable } from '../lib/variables';
import { MenuDescargar, type OpcionDescarga } from './MenuDescargar';
import { claseCampo, claseEtiqueta, Casilla } from './Segmentado';
import { Ventana } from './Ventana';
import type { FormatoDescarga } from './TarjetaPrompt';

interface Props {
  p: Prompt | null;
  onCerrar: () => void;
  T: Textos;
  recordados: Record<string, string>;
  recordar: boolean;
  onRecordar: (v: boolean) => void;
  /** Guarda los valores (ya sin los que tienen datos personales). */
  onGuardarValores: (valores: Record<string, string>) => void;
  onUso: (id: string) => void;
  config: ConfigIa | null;
  onConfigurarIa: () => void;
  onDescargarTexto: (texto: string, titulo: string, formato: FormatoDescarga) => Promise<void> | void;
  onAviso: (texto: string) => void;
  onError: (e: unknown) => void;
}

function Campo({ v, valor, onCambiar, T }: { v: Variable; valor: string; onCambiar: (s: string) => void; T: Textos }) {
  const id = `var-${v.nombre.replace(/\W/g, '_')}`;
  const [otro, setOtro] = useState(v.tipo === 'lista' && !!valor && !v.opciones.includes(valor));
  const etiqueta = (
    <label htmlFor={id} className={claseEtiqueta}>
      {etiquetaVariable(v.nombre)}
    </label>
  );

  if (v.tipo === 'lista' && !otro)
    return (
      <div>
        {etiqueta}
        <select
          id={id}
          value={v.opciones.includes(valor) ? valor : ''}
          onChange={(e) => (e.target.value === '\u0000otro' ? (setOtro(true), onCambiar('')) : onCambiar(e.target.value))}
          className={claseCampo}
        >
          {!valor && <option value="">—</option>}
          {v.opciones.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
          <option value={'\u0000otro'}>{T.gl ? 'Outro…' : 'Otro…'}</option>
        </select>
      </div>
    );
  if (v.tipo === 'fecha')
    return (
      <div>
        {etiqueta}
        <div className="flex gap-2">
          <input id={id} type="text" value={valor} onChange={(e) => onCambiar(e.target.value)} className={claseCampo} placeholder="dd/mm/aaaa" />
          <input
            type="date"
            aria-label={`${T.elegirFecha}: ${etiquetaVariable(v.nombre)}`}
            value={textoAFecha(valor)}
            onChange={(e) => onCambiar(fechaATexto(e.target.value))}
            className="w-11 shrink-0 px-2 py-2 bg-white border border-slate-200 rounded-lg text-sm text-transparent cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </div>
      </div>
    );
  if (v.tipo === 'largo')
    return (
      <div>
        {etiqueta}
        <textarea id={id} value={valor} onChange={(e) => onCambiar(e.target.value)} rows={5} className={cn(claseCampo, 'resize-y')} placeholder={T.escribirAqui} />
      </div>
    );
  return (
    <div>
      {etiqueta}
      <input id={id} type="text" value={valor} onChange={(e) => onCambiar(e.target.value)} className={claseCampo} placeholder={v.porDefecto || T.escribirAqui} />
    </div>
  );
}

export function UsarPrompt({ p, onCerrar, T, recordados, recordar, onRecordar, onGuardarValores, onUso, config, onConfigurarIa, onDescargarTexto, onAviso, onError }: Props) {
  const vars = useMemo(() => (p ? variables(p.texto) : []), [p]);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [copiado, setCopiado] = useState(false);
  const [respuesta, setRespuesta] = useState('');
  const [generando, setGenerando] = useState(false);
  const [errorIa, setErrorIa] = useState<string | null>(null);
  const [confirmarEnvio, setConfirmarEnvio] = useState(false);
  const cancelar = useRef<AbortController | null>(null);
  const zonaRespuesta = useRef<HTMLDivElement>(null);

  // Al abrir otro prompt: valores recordados o los de por defecto, y sin respuesta anterior
  useEffect(() => {
    if (!p) return;
    const iniciales: Record<string, string> = {};
    for (const v of variables(p.texto)) iniciales[v.nombre] = (recordar ? recordados[v.nombre] : undefined) ?? v.porDefecto;
    setValores(iniciales);
    setRespuesta('');
    setErrorIa(null);
    setConfirmarEnvio(false);
    setCopiado(false);
  }, [p?.id, p?.texto]);

  useEffect(() => () => cancelar.current?.abort(), []);

  if (!p) return null;

  const final = rellenar(p.texto, valores);
  const faltan = sinRellenar(p.texto, valores);
  const datos = datosPersonales(vars.map((v) => valores[v.nombre] ?? '').join('\n'));

  const guardarValores = () => {
    if (!recordar) return;
    const limpios: Record<string, string> = {};
    for (const [k, v] of Object.entries(valores)) if (v.trim() && !datosPersonales(v).length) limpios[k] = v;
    onGuardarValores(limpios);
  };

  const copiar = async () => {
    if (await copiarTexto(final)) {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
      onAviso(T.copiadoAviso);
      onUso(p.id);
      guardarValores();
    } else onAviso(T.noCopia);
  };

  const probar = async (forzar = false) => {
    if (!config) return onConfigurarIa();
    if (datos.length && !forzar) return setConfirmarEnvio(true);
    setConfirmarEnvio(false);
    cancelar.current?.abort();
    const ctrl = new AbortController();
    cancelar.current = ctrl;
    setGenerando(true);
    setErrorIa(null);
    setRespuesta('');
    onUso(p.id);
    guardarValores();
    setTimeout(() => zonaRespuesta.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    try {
      await generar(config, final, INSTRUCCION_PRUEBA, setRespuesta, ctrl.signal);
    } catch (e) {
      if (!ctrl.signal.aborted) setErrorIa(mensajeError(e, T.gl ? 'gallego' : 'castellano'));
    } finally {
      if (cancelar.current === ctrl) setGenerando(false);
    }
  };

  const descargasTexto = (texto: string, titulo: string): OpcionDescarga[] =>
    (['docx', 'pdf', 'md', 'txt'] as const).map((f) => ({ id: f, etiqueta: T.formatos[f].etiqueta, para: T.formatos[f].para, accion: () => onDescargarTexto(texto, titulo, f) }));

  return (
    <Ventana
      abierta={!!p}
      onCambiar={(v) => {
        if (!v) {
          cancelar.current?.abort();
          onCerrar();
        }
      }}
      titulo={p.titulo}
      icono={<Play className="w-5 h-5 text-[#da291c] shrink-0" />}
      cerrar={T.cerrar}
      ancho="max-w-6xl"
      pie={
        <>
          <MenuDescargar opciones={descargasTexto(final, p.titulo)} etiqueta={T.descargar} onError={onError} secundario alinear="derecha" />
          <button
            type="button"
            onClick={() => (generando ? cancelar.current?.abort() : probar())}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {generando ? <Square className="w-4 h-4" /> : <Sparkles className="w-4 h-4 text-[#da291c]" />}
            {generando ? T.detener : T.probar}
          </button>
          <button type="button" onClick={copiar} className="flex items-center gap-1.5 px-6 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer">
            {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiado ? T.copiado : T.copiar}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6">
        <section aria-labelledby="titulo-datos" className="space-y-4">
          <h3 id="titulo-datos" className="text-xs font-bold text-[#da291c] uppercase tracking-widest">
            {T.datosRellenar}
          </h3>
          {p.descripcion && <p className="text-sm text-slate-600 -mt-2">{p.descripcion}</p>}
          {vars.length === 0 ? (
            <p className="text-sm text-slate-500">{T.sinDatos}</p>
          ) : (
            <>
              {vars.map((v) => (
                <Campo key={`${p.id}-${v.nombre}`} v={v} T={T} valor={valores[v.nombre] ?? ''} onCambiar={(s) => setValores((o) => ({ ...o, [v.nombre]: s }))} />
              ))}
              <div className="flex flex-wrap items-start justify-between gap-3 pt-1">
                <Casilla marcada={recordar} onCambiar={onRecordar} texto={T.recordar} ayuda={T.recordarAyuda} />
                <button
                  type="button"
                  onClick={() => setValores(Object.fromEntries(vars.map((v) => [v.nombre, ''])))}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  {T.vaciar}
                </button>
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="titulo-final" className="space-y-3 min-w-0">
          <h3 id="titulo-final" className="text-xs font-bold text-[#da291c] uppercase tracking-widest">
            {T.textoFinal}
          </h3>
          {faltan.length > 0 && (
            <p className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              {T.faltanN(faltan.length)}
            </p>
          )}
          {datos.length > 0 && (
            <div role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2 space-y-1">
              <p className="flex items-center gap-2 font-bold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {T.avisoDatosTitulo}: {datos.map((d) => `${T.tiposDato[d.tipo]} (${d.valor})`).join(', ')}
              </p>
              <p>{T.avisoDatosTexto}</p>
              {confirmarEnvio && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => probar(true)} className="px-3 py-1.5 rounded-md bg-red-700 text-white font-semibold cursor-pointer hover:bg-red-800">
                    {T.enviarIgualmente}
                  </button>
                  <button type="button" onClick={() => setConfirmarEnvio(false)} className="px-3 py-1.5 rounded-md bg-white border border-red-200 font-semibold cursor-pointer">
                    {T.cancelar}
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 whitespace-pre-wrap break-words leading-relaxed max-h-[55vh] overflow-y-auto" aria-live="polite">
            {trozos(p.texto, valores).map((t, i) =>
              'texto' in t ? (
                <span key={i}>{t.texto}</span>
              ) : t.valor ? (
                <mark key={i} className="relleno">
                  {t.valor}
                </mark>
              ) : (
                <mark key={i} className="variable">
                  [{t.variable}]
                </mark>
              )
            )}
          </div>
          {!config && <p className="text-xs text-slate-500">{T.probarSinConfig}</p>}
        </section>
      </div>

      {(respuesta || generando || errorIa) && (
        <section ref={zonaRespuesta} aria-labelledby="titulo-respuesta" className="mt-6 pt-6 border-t border-slate-200 space-y-3 scroll-mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="titulo-respuesta" className="text-xs font-bold text-[#da291c] uppercase tracking-widest flex items-center gap-2">
              {generando && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {T.respuesta}
              {config && <span className="normal-case tracking-normal font-medium text-slate-400">· {config.modelo}</span>}
            </h3>
            {respuesta && !generando && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => onAviso((await copiarTexto(respuesta)) ? T.copiado : T.noCopia)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {T.copiarRespuesta}
                </button>
                <MenuDescargar opciones={descargasTexto(respuesta, T.respuestaDe(p.titulo))} etiqueta={T.descargarRespuesta} onError={onError} secundario />
              </div>
            )}
          </div>
          {errorIa && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorIa}
            </p>
          )}
          {respuesta && <div className="output-prose p-4 bg-white border border-slate-200 rounded-xl" dangerouslySetInnerHTML={{ __html: aHtml(respuesta) }} />}
          {generando && !respuesta && <p className="text-sm text-slate-500">{T.generando}</p>}
          <p className="text-xs text-slate-500">{T.respuestaAviso}</p>
        </section>
      )}
    </Ventana>
  );
}
