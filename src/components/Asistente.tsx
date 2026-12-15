// Asistente para quien nunca ha escrito un prompt: cinco preguntas y, al final, el prompt montado, que se abre en el
// editor para revisarlo y guardarlo.
import { ChevronLeft, ChevronRight, Plus, Wand2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Textos } from '../lib/i18n';
import { AREAS, type Area } from '../lib/tipos';
import { cn } from '../lib/utils';
import { Casilla, claseCampo, claseEtiqueta } from './Segmentado';
import { Ventana } from './Ventana';
import type { Borrador } from './EditorPrompt';

interface Datos {
  titulo: string;
  area: Area;
  rol: string;
  tarea: string;
  contexto: string;
  datos: string[];
  forma: string;
  extension: string;
  noInventar: boolean;
}

const PASOS = ['uso', 'rol', 'tarea', 'datos', 'formato'] as const;

/** El prompt que sale de las respuestas. */
export function montarPrompt(d: Datos, T: Textos): string {
  const p = T.plantilla;
  const frase = (s: string) => {
    const t = s.trim();
    return t && !/[.!?:…]$/.test(t) ? `${t}.` : t;
  };
  const partes: string[] = [];
  if (d.rol.trim()) partes.push(`${p.actua} ${frase(d.rol.trim().replace(/^(act[úu]a (como|coma)\s+)/i, ''))}`);
  if (d.contexto.trim()) partes.push(frase(d.contexto));
  if (d.tarea.trim()) partes.push(frase(d.tarea));
  if (d.datos.length) partes.push(`${p.datos}:\n${d.datos.map((x) => `- ${x.charAt(0).toLocaleUpperCase('es')}${x.slice(1).toLocaleLowerCase('es')}: [${x.toLocaleUpperCase('es')}]`).join('\n')}`);
  const sinLimite = d.extension === T.extensiones[0];
  if (d.forma) partes.push(`${p.formato}: ${d.forma}${sinLimite ? '' : `, ${p.extension}: ${d.extension}`}.`);
  if (d.noInventar) partes.push(p.noInventar);
  return partes.join('\n\n');
}

export function Asistente({ abierto, onCerrar, onCrear, T }: { abierto: boolean; onCerrar: () => void; onCrear: (b: Borrador) => void; T: Textos }) {
  const inicial = (): Datos => ({ titulo: '', area: 'general', rol: '', tarea: '', contexto: '', datos: [], forma: T.formas[0], extension: T.extensiones[0], noInventar: true });
  const [paso, setPaso] = useState(0);
  const [d, setD] = useState<Datos>(inicial);
  const [dato, setDato] = useState('');

  useEffect(() => {
    if (abierto) {
      setPaso(0);
      setD(inicial());
      setDato('');
    }
  }, [abierto]);

  const poner = (c: Partial<Datos>) => setD((o) => ({ ...o, ...c }));
  const anadirDato = () => {
    const x = dato.replace(/[[\]|{}]/g, '').replace(/\s+/g, ' ').trim();
    if (x && !d.datos.some((y) => y.toLowerCase() === x.toLowerCase())) poner({ datos: [...d.datos, x] });
    setDato('');
  };

  const nombrePaso = PASOS[paso];
  const [pregunta, explicacion] = T.pasos[nombrePaso];
  const puedeSeguir = nombrePaso === 'uso' ? !!d.titulo.trim() : nombrePaso === 'tarea' ? !!d.tarea.trim() : true;
  const texto = montarPrompt(d, T);

  const Chip = ({ texto: t, activo, onClick }: { texto: string; activo: boolean; onClick: () => void }) => (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn('px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer transition-colors', activo ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400')}
    >
      {t}
    </button>
  );

  return (
    <Ventana
      abierta={abierto}
      onCambiar={(v) => !v && onCerrar()}
      titulo={T.asistenteTitulo}
      icono={<Wand2 className="w-5 h-5 text-[#da291c] shrink-0" />}
      cerrar={T.cerrar}
      ancho="max-w-3xl"
      pie={
        <>
          <span className="text-xs text-slate-500 mr-auto">{T.pasoDe(paso + 1, PASOS.length)}</span>
          {paso > 0 && (
            <button type="button" onClick={() => setPaso(paso - 1)} className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
              {T.anterior}
            </button>
          )}
          {paso < PASOS.length - 1 ? (
            <button
              type="button"
              disabled={!puedeSeguir}
              onClick={() => setPaso(paso + 1)}
              className="flex items-center gap-1 px-6 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
            >
              {T.siguiente}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onCrear({ titulo: d.titulo.trim(), descripcion: '', texto, area: d.area, etiquetas: [] })}
              className="flex items-center gap-1.5 px-6 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              {T.crearPrompt}
            </button>
          )}
        </>
      }
    >
      {/* Progreso */}
      <ol className="flex gap-1.5 mb-6" aria-label={T.pasoDe(paso + 1, PASOS.length)}>
        {PASOS.map((p, i) => (
          <li key={p} className={cn('h-1.5 flex-1 rounded-full', i <= paso ? 'bg-[#da291c]' : 'bg-slate-200')} aria-current={i === paso ? 'step' : undefined} />
        ))}
      </ol>

      <h3 className="text-lg font-bold text-slate-900">{pregunta}</h3>
      <p className="text-sm text-slate-600 mt-1 mb-5">{explicacion}</p>

      {nombrePaso === 'uso' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="as-titulo" className={claseEtiqueta}>
              {T.campoTitulo}
            </label>
            <input id="as-titulo" value={d.titulo} onChange={(e) => poner({ titulo: e.target.value })} className={claseCampo} placeholder={T.campoTituloEj} autoFocus maxLength={200} />
          </div>
          <div>
            <label htmlFor="as-area" className={claseEtiqueta}>
              {T.areaEtiqueta}
            </label>
            <select id="as-area" value={d.area} onChange={(e) => poner({ area: e.target.value as Area })} className={claseCampo}>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {T.areas[a]}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {nombrePaso === 'rol' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {T.rolSugerencias.map((r) => (
              <Chip key={r} texto={r} activo={d.rol === r} onClick={() => poner({ rol: r })} />
            ))}
          </div>
          <div>
            <label htmlFor="as-rol" className={claseEtiqueta}>
              {T.plantilla.actua}…
            </label>
            <input id="as-rol" value={d.rol} onChange={(e) => poner({ rol: e.target.value })} className={claseCampo} placeholder={T.rolEj} />
          </div>
        </div>
      )}

      {nombrePaso === 'tarea' && (
        <textarea aria-label={pregunta} value={d.tarea} onChange={(e) => poner({ tarea: e.target.value })} rows={5} className={cn(claseCampo, 'resize-y')} placeholder={T.tareaEj} autoFocus />
      )}

      {nombrePaso === 'datos' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="as-contexto" className={claseEtiqueta}>
              {T.contextoEtiqueta}
            </label>
            <textarea id="as-contexto" value={d.contexto} onChange={(e) => poner({ contexto: e.target.value })} rows={3} className={cn(claseCampo, 'resize-y')} placeholder={T.contextoEj} />
          </div>
          <div>
            <label htmlFor="as-dato" className={claseEtiqueta}>
              {T.datosEtiqueta}
            </label>
            <div className="flex gap-2">
              <input
                id="as-dato"
                value={dato}
                onChange={(e) => setDato(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    anadirDato();
                  }
                }}
                className={claseCampo}
                placeholder={T.datosEj}
              />
              <button type="button" onClick={anadirDato} disabled={!dato.trim()} className="flex items-center gap-1 px-3 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50">
                <Plus className="w-4 h-4" />
                {T.anadir}
              </button>
            </div>
            {d.datos.length > 0 && (
              <ul className="flex flex-wrap gap-1.5 mt-2">
                {d.datos.map((x) => (
                  <li key={x} className="flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    [{x.toLocaleUpperCase('es')}]
                    <button type="button" onClick={() => poner({ datos: d.datos.filter((y) => y !== x) })} aria-label={T.quitarEtiqueta(x)} className="p-0.5 rounded hover:bg-amber-100 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {nombrePaso === 'formato' && (
        <div className="space-y-5">
          <div>
            <p className={claseEtiqueta}>{T.formaEtiqueta}</p>
            <div className="flex flex-wrap gap-2">
              {T.formas.map((f) => (
                <Chip key={f} texto={f} activo={d.forma === f} onClick={() => poner({ forma: f })} />
              ))}
            </div>
          </div>
          <div>
            <p className={claseEtiqueta}>{T.extensionEtiqueta}</p>
            <div className="flex flex-wrap gap-2">
              {T.extensiones.map((x) => (
                <Chip key={x} texto={x} activo={d.extension === x} onClick={() => poner({ extension: x })} />
              ))}
            </div>
          </div>
          <Casilla marcada={d.noInventar} onCambiar={(v) => poner({ noInventar: v })} texto={T.noInventar} ayuda={T.noInventarAyuda} />
          <div>
            <p className={claseEtiqueta}>{T.asistenteResultado}</p>
            <pre className="text-sm whitespace-pre-wrap break-words bg-slate-50 border border-slate-200 rounded-xl p-4 font-sans text-slate-800">{texto}</pre>
          </div>
        </div>
      )}
    </Ventana>
  );
}
