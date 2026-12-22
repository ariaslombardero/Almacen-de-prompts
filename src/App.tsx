// Almacén de Prompts. Misma estructura visual que la Calculadora LCSP y Monitor BOE: cabecera fija con logotipo,
// configuración de la IA e idioma; tarjeta de bienvenida; barra de búsqueda con las colecciones y, debajo, las tarjetas.
// Sin cuentas ni servidor: los prompts propios se guardan en este navegador.
import { AlertTriangle, BookOpen, FilePlus2, HelpCircle, Key, Plus, Search, Star, Upload, Wand2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfiguracionIa } from './components/ConfiguracionIa';
import { Asistente } from './components/Asistente';
import { EditorPrompt, type Borrador } from './components/EditorPrompt';
import { GuiaUso } from './components/GuiaUso';
import { Importar } from './components/Importar';
import { Menu } from './components/Menu';
import { MenuDescargar, type OpcionDescarga } from './components/MenuDescargar';
import { Segmentado } from './components/Segmentado';
import { TarjetaPrompt, type FormatoDescarga } from './components/TarjetaPrompt';
import { UsarPrompt } from './components/UsarPrompt';
import { Ventana } from './components/Ventana';
import { useIa } from './lib/ia/useIa';
import { MARCA } from './marca';
import { Pie } from './marca/Pie';
import { biblioteca } from './datos/biblioteca';
import { cargar, cargarPreferencias, guardar, guardarPreferencias } from './lib/almacen';
import { codificar, codigoEnDireccion, decodificar, enlace, LONGITUD_SEGURA, type Compartido } from './lib/compartir';
import { textos, type Idioma } from './lib/i18n';
import { aJson, coleccionAMarkdown, promptAMarkdown, type TextosDocumento } from './lib/intercambio';
import { aHtml } from './lib/markdown';
import { normalizar } from './lib/revision';
import { AREAS, esDeBiblioteca, nuevoId, type Area, type Estado, type Prompt } from './lib/tipos';
import { cn, copiarTexto, descargar, hoy, nombreArchivo } from './lib/utils';

// Word y PDF solo se descargan la primera vez que se piden
const exportToDocx: typeof import('./lib/docxExporter').exportToDocx = async (...a) => (await import('./lib/docxExporter')).exportToDocx(...a);
const exportToPdf: typeof import('./lib/pdfExporter').exportToPdf = async (...a) => (await import('./lib/pdfExporter')).exportToPdf(...a);
import { VERSION } from './lib/version';

type Coleccion = 'biblioteca' | 'mios' | 'favoritos' | 'recientes';
type Orden = 'relevancia' | 'alfabetico' | 'usados';

interface Aviso {
  id: number;
  texto: string;
  accion?: { etiqueta: string; fn: () => void };
  error?: boolean;
}

/** Cuánto encaja un prompt con la búsqueda: 0 si falta algún término. */
function puntuar(p: Prompt, terminos: string[], nombreArea: string): number {
  if (!terminos.length) return 1;
  const titulo = normalizar(p.titulo);
  const etiquetas = normalizar(p.etiquetas.join(' '));
  const descripcion = normalizar(`${p.descripcion} ${nombreArea}`);
  const texto = normalizar(p.texto);
  let total = 0;
  for (const t of terminos) {
    const puntos = (titulo.includes(t) ? 6 : 0) + (etiquetas.includes(t) ? 4 : 0) + (descripcion.includes(t) ? 3 : 0) + (texto.includes(t) ? 1 : 0);
    if (!puntos) return 0;
    total += puntos;
  }
  return total;
}

export default function App() {
  const [idioma, setIdioma] = useState<Idioma>(() => cargarPreferencias().idioma ?? 'gallego');
  const T = textos(idioma);
  const { config } = useIa();

  const [estado, setEstado] = useState<Estado>(cargar);
  const [coleccion, setColeccion] = useState<Coleccion>('biblioteca');
  const [busqueda, setBusqueda] = useState('');
  const [area, setArea] = useState<Area | ''>('');
  const [orden, setOrden] = useState<Orden>('relevancia');

  const [usando, setUsando] = useState<Prompt | null>(null);
  const [editando, setEditando] = useState<Borrador | null>(null);
  const [verAsistente, setVerAsistente] = useState(false);
  const [verImportar, setVerImportar] = useState(false);
  const [verGuia, setVerGuia] = useState(false);
  const [verIa, setVerIa] = useState(false);
  const [compartido, setCompartido] = useState<Compartido | 'invalido' | null>(null);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const cajaBusqueda = useRef<HTMLInputElement>(null);
  const avisadoNoGuarda = useRef(false);

  // ── Avisos ──────────────────────────────────────────────────────────────────────────────────────────────────
  const avisar = useCallback((texto: string, extra: Partial<Omit<Aviso, 'id' | 'texto'>> = {}) => {
    const id = Date.now() + Math.random();
    setAvisos((a) => [...a.slice(-2), { id, texto, ...extra }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), extra.accion ? 8000 : 4500);
  }, []);
  const avisarError = useCallback((e: unknown) => {
    console.error(e);
    avisar(T.errorDescarga, { error: true });
  }, [avisar, T.errorDescarga]);

  // ── Idioma y guardado ───────────────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.lang = idioma === 'gallego' ? 'gl' : 'es';
    document.title = `${T.titulo} — ${MARCA.tituloPestana[idioma]}`;
    guardarPreferencias({ idioma });
  }, [idioma, T.titulo]);

  useEffect(() => {
    if (!guardar(estado) && !avisadoNoGuarda.current) {
      avisadoNoGuarda.current = true;
      avisar(T.noGuarda, { error: true });
    }
  }, [estado, avisar, T.noGuarda]);

  // ── Enlace compartido (#p=…) ────────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const leerEnlace = async () => {
      const codigo = codigoEnDireccion();
      if (!location.hash.startsWith('#p=')) return;
      const p = codigo ? await decodificar(codigo) : null;
      setCompartido(p ?? 'invalido');
      history.replaceState(null, '', location.pathname + location.search);
    };
    leerEnlace();
    window.addEventListener('hashchange', leerEnlace);
    return () => window.removeEventListener('hashchange', leerEnlace);
  }, []);

  // ── Ctrl+K o «/» llevan a la búsqueda ───────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const escribiendo = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !escribiendo)) {
        if (document.querySelector('[role="dialog"]')) return;
        e.preventDefault();
        cajaBusqueda.current?.focus();
        cajaBusqueda.current?.select();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  // ── Datos ───────────────────────────────────────────────────────────────────────────────────────────────────
  const libreria = useMemo(() => biblioteca(idioma), [idioma]);
  const todos = useMemo(() => [...estado.prompts, ...libreria], [estado.prompts, libreria]);
  const favoritos = useMemo(() => new Set(estado.favoritos), [estado.favoritos]);

  const deColeccion = useMemo((): Prompt[] => {
    if (coleccion === 'biblioteca') return libreria;
    if (coleccion === 'mios') return [...estado.prompts].sort((a, b) => b.actualizado.localeCompare(a.actualizado));
    if (coleccion === 'favoritos') return todos.filter((p) => favoritos.has(p.id));
    return todos.filter((p) => estado.usos[p.id]).sort((a, b) => estado.usos[b.id].ultimo.localeCompare(estado.usos[a.id].ultimo));
  }, [coleccion, libreria, estado.prompts, estado.usos, todos, favoritos]);

  const terminos = useMemo(() => normalizar(busqueda).split(/\s+/).filter(Boolean), [busqueda]);
  const visibles = useMemo(() => {
    const conPuntos = deColeccion
      .filter((p) => !area || p.area === area)
      .map((p, i) => ({ p, i, puntos: puntuar(p, terminos, T.areas[p.area]) }))
      .filter((x) => x.puntos > 0);
    if (orden === 'alfabetico') conPuntos.sort((a, b) => a.p.titulo.localeCompare(b.p.titulo, idioma === 'gallego' ? 'gl' : 'es'));
    else if (orden === 'usados') conPuntos.sort((a, b) => (estado.usos[b.p.id]?.veces ?? 0) - (estado.usos[a.p.id]?.veces ?? 0) || a.i - b.i);
    else if (terminos.length) conPuntos.sort((a, b) => b.puntos - a.puntos || a.i - b.i);
    return conPuntos.map((x) => x.p);
  }, [deColeccion, area, terminos, orden, estado.usos, T.areas, idioma]);

  const cuentas: Record<Coleccion, number> = {
    biblioteca: libreria.length,
    mios: estado.prompts.length,
    favoritos: todos.filter((p) => favoritos.has(p.id)).length,
    recientes: todos.filter((p) => estado.usos[p.id]).length,
  };

  const hayFiltros = !!busqueda || !!area;
  const quitarFiltros = useCallback(() => {
    setBusqueda('');
    setArea('');
  }, []);
  /** Lleva a «Mis prompts» sin filtros, para que se vea lo que se acaba de añadir. */
  const irAMios = useCallback(() => {
    setColeccion('mios');
    setOrden('relevancia');
    quitarFiltros();
  }, [quitarFiltros]);

  // ── Cambios en «Mis prompts» ────────────────────────────────────────────────────────────────────────────────
  const cambiarPrompts = useCallback((fn: (ps: Prompt[]) => Prompt[]) => setEstado((e) => ({ ...e, prompts: fn(e.prompts), ultimoCambio: new Date().toISOString() })), []);

  const alternarFavorito = useCallback((id: string) => setEstado((e) => ({ ...e, favoritos: e.favoritos.includes(id) ? e.favoritos.filter((x) => x !== id) : [...e.favoritos, id] })), []);

  const anotarUso = useCallback(
    (id: string) => setEstado((e) => ({ ...e, usos: { ...e.usos, [id]: { veces: (e.usos[id]?.veces ?? 0) + 1, ultimo: new Date().toISOString() } } })),
    []
  );

  const editar = useCallback((p: Prompt) => setEditando({ ...p }), []);

  const copiarAMios = useCallback(
    (p: Prompt) => {
      const ahora = new Date().toISOString();
      const copia: Prompt = {
        ...p,
        id: nuevoId(),
        titulo: esDeBiblioteca(p) ? p.titulo : `${p.titulo} (${T.gl ? 'copia' : 'copia'})`,
        creado: ahora,
        actualizado: ahora,
        versiones: undefined,
        origen: esDeBiblioteca(p) ? p.id : p.origen,
      };
      cambiarPrompts((ps) => [copia, ...ps]);
      irAMios();
      avisar(T.copiadoAMios);
      setEditando({ ...copia });
    },
    [cambiarPrompts, avisar, irAMios, T]
  );

  const borrar = useCallback(
    (p: Prompt) => {
      let antes: Prompt[] = [];
      setEstado((e) => {
        antes = e.prompts;
        return { ...e, prompts: e.prompts.filter((x) => x.id !== p.id), ultimoCambio: new Date().toISOString() };
      });
      avisar(T.borrado(p.titulo), { accion: { etiqueta: T.deshacer, fn: () => setEstado((e) => ({ ...e, prompts: antes })) } });
    },
    [avisar, T]
  );

  const guardarBorrador = (b: Borrador) => {
    const ahora = new Date().toISOString();
    if (b.id && estado.prompts.some((p) => p.id === b.id)) {
      cambiarPrompts((ps) =>
        ps.map((p) => {
          if (p.id !== b.id) return p;
          // La versión anterior se guarda si cambia el título o el texto
          const versiones = p.titulo !== b.titulo || p.texto !== b.texto ? [{ fecha: p.actualizado, titulo: p.titulo, texto: p.texto }, ...(p.versiones ?? [])].slice(0, 10) : p.versiones;
          return { ...p, titulo: b.titulo, descripcion: b.descripcion, texto: b.texto, area: b.area, etiquetas: b.etiquetas, actualizado: ahora, versiones };
        })
      );
    } else {
      cambiarPrompts((ps) => [{ id: nuevoId(), titulo: b.titulo, descripcion: b.descripcion, texto: b.texto, area: b.area, etiquetas: b.etiquetas, creado: ahora, actualizado: ahora, origen: b.origen }, ...ps]);
      irAMios();
    }
    setEditando(null);
    avisar(T.guardado);
  };

  // ── Compartir ───────────────────────────────────────────────────────────────────────────────────────────────
  const compartir = useCallback(
    async (p: Prompt) => {
      const url = enlace(await codificar(p));
      if (!(await copiarTexto(url))) return avisar(T.noCopia, { error: true });
      avisar(url.length > LONGITUD_SEGURA ? T.enlaceLargo(url.length) : T.enlaceCopiado);
    },
    [avisar, T]
  );

  // ── Descargas ───────────────────────────────────────────────────────────────────────────────────────────────
  const textosDoc: TextosDocumento = { area: (a) => T.areas[a], areaEtiqueta: T.areaEtiqueta, etiquetas: T.etiquetas, para: T.para };

  const descargarPrompt = useCallback(
    async (p: Prompt, formato: FormatoDescarga) => {
      const base = nombreArchivo(p.titulo);
      try {
        if (formato === 'txt') return descargar(p.texto, `${base}.txt`);
        if (formato === 'md') return descargar(promptAMarkdown(p, textosDoc), `${base}.md`, 'text/markdown;charset=utf-8');
        if (formato === 'json') return descargar(aJson([p], false), `${base}.json`, 'application/json');
        const cuerpo = promptAMarkdown(p, textosDoc, 1, false);
        const op = { titulo: p.titulo, idioma, subtitulo: T.areas[p.area] };
        if (formato === 'docx') descargar(await exportToDocx(cuerpo, op), `${base}.docx`);
        else descargar(await exportToPdf(cuerpo, op), `${base}.pdf`);
      } catch (e) {
        avisarError(e);
      }
    },
    [idioma, avisarError]
  );

  const descargarTexto = async (texto: string, titulo: string, formato: FormatoDescarga) => {
    const base = nombreArchivo(titulo);
    if (formato === 'txt' || formato === 'json') return descargar(texto, `${base}.txt`);
    if (formato === 'md') return descargar(texto, `${base}.md`, 'text/markdown;charset=utf-8');
    const op = { titulo, idioma, subtitulo: T.titulo };
    if (formato === 'docx') descargar(await exportToDocx(texto, op), `${base}.docx`);
    else descargar(await exportToPdf(texto, op), `${base}.pdf`);
  };

  const copiaSeguridad = () => {
    descargar(aJson(estado.prompts), `almacen-de-prompts-${hoy()}.json`, 'application/json');
    setEstado((e) => ({ ...e, ultimaCopia: new Date().toISOString() }));
  };

  const opcionesColeccion = (): OpcionDescarga[] => {
    const lista = visibles;
    const titulo = T.colecciones[coleccion];
    const base = `almacen-${nombreArchivo(titulo)}-${hoy()}`;
    const op = { titulo, idioma, subtitulo: T.resultados(lista.length) };
    return [
      ...(coleccion === 'mios' && !hayFiltros
        ? [{ id: 'json', etiqueta: T.formatos.json.etiqueta, para: T.formatos.json.para, accion: copiaSeguridad }]
        : [{ id: 'json', etiqueta: 'JSON', para: T.jsonPara, accion: () => descargar(aJson(lista, false), `${base}.json`, 'application/json') }]),
      { id: 'docx', etiqueta: T.formatos.docx.etiqueta, para: T.formatos.docx.para, accion: async () => descargar(await exportToDocx(coleccionAMarkdown(lista, textosDoc), op), `${base}.docx`) },
      { id: 'pdf', etiqueta: T.formatos.pdf.etiqueta, para: T.formatos.pdf.para, accion: async () => descargar(await exportToPdf(coleccionAMarkdown(lista, textosDoc), op), `${base}.pdf`) },
      { id: 'md', etiqueta: T.formatos.md.etiqueta, para: T.formatos.md.para, accion: () => descargar(`# ${titulo}\n\n${coleccionAMarkdown(lista, textosDoc)}`, `${base}.md`, 'text/markdown;charset=utf-8') },
    ];
  };

  // Recordatorio de copia de seguridad: hay prompts propios y han cambiado desde la última copia
  const pedirCopia = estado.prompts.length > 0 && (!estado.ultimaCopia || (estado.ultimoCambio ?? '') > estado.ultimaCopia);

  // ── Interfaz ────────────────────────────────────────────────────────────────────────────────────────────────
  const tarjetaComun = {
    T,
    onUsar: setUsando,
    onFavorito: alternarFavorito,
    onEditar: editar,
    onCopiarAMios: copiarAMios,
    onCompartir: compartir,
    onDescargar: descargarPrompt,
    onBorrar: borrar,
    onEtiqueta: (e: string) => setBusqueda(e),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 @container">
      {/* Cabecera */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 @min-[40rem]:px-6 @min-[64rem]:px-8 py-3 @min-[64rem]:h-20 flex flex-col @min-[64rem]:flex-row items-center justify-between gap-3 @min-[64rem]:gap-6">
          <div className="flex items-center gap-3 @min-[40rem]:gap-6 w-full @min-[64rem]:w-auto min-w-0">
            <a href={MARCA.enlace} target="_blank" rel="noreferrer" className={cn('flex items-center overflow-hidden shrink-0', MARCA.logoClase)} aria-label={MARCA.nombre}>
              <img src={MARCA.logo} alt={MARCA.logoAlt} className="h-full w-auto object-contain" />
            </a>
            <div className="border-l border-slate-200 pl-2 @min-[40rem]:pl-6 min-w-0">
              <h1 className="font-bold text-[11px] @min-[40rem]:text-lg leading-tight text-slate-900 @min-[40rem]:truncate">{T.titulo}</h1>
              <p className="text-[8px] @min-[40rem]:text-xs text-slate-500 font-medium truncate">{T.subtitulo}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full @min-[64rem]:w-auto justify-end">
            <button
              type="button"
              onClick={() => setVerIa(true)}
              title={config ? T.iaConfigurada(config.modelo) : T.iaSinConfigurar}
              className="relative flex items-center gap-1.5 px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer text-xs font-semibold shrink-0"
            >
              <Key className="w-4 h-4" />
              <span className="hidden @min-[40rem]:inline">{T.configurarIa}</span>
              <span className={cn('w-2 h-2 rounded-full', config ? 'bg-emerald-500' : 'bg-slate-300')} aria-label={config ? T.iaConfigurada(config.modelo) : T.iaSinConfigurar} role="img" />
            </button>
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 w-full @min-[40rem]:w-auto" role="radiogroup" aria-label={T.idiomaAria}>
              {(
                [
                  ['gallego', 'Galego'],
                  ['castellano', 'Castellano'],
                ] as const
              ).map(([id, texto]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={idioma === id}
                  onClick={() => setIdioma(id)}
                  className={`flex-1 @min-[40rem]:flex-none px-3 py-1.5 text-xs @min-[40rem]:text-sm font-medium rounded-md transition-all cursor-pointer ${idioma === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {texto}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 @min-[40rem]:px-6 @min-[64rem]:px-8 py-8">
        {/* Bienvenida */}
        <div className="mb-8 flex flex-col @min-[48rem]:flex-row items-start @min-[48rem]:items-center justify-between gap-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-marca-suave p-2 rounded-lg shrink-0">
              <HelpCircle className="w-6 h-6 text-marca" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">{T.bienvenidaTitulo}</h2>
              <p className="text-sm text-slate-600 mt-1 max-w-3xl">{T.bienvenidaTexto}</p>
            </div>
          </div>
          <button type="button" onClick={() => setVerGuia(true)} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-sm cursor-pointer shrink-0">
            <HelpCircle className="w-4 h-4" />
            {T.guia}
          </button>
        </div>

        {/* Buscar */}
        <section className="bg-white border border-slate-200 rounded-2xl p-4 @min-[40rem]:p-5 shadow-sm space-y-4" aria-label={T.buscarAria}>
          <div className="flex flex-col @min-[64rem]:flex-row gap-3 @min-[64rem]:items-center justify-between">
            <Segmentado
              valor={coleccion}
              onCambiar={(c) => {
                setColeccion(c);
                setOrden('relevancia');
              }}
              etiqueta={T.coleccionAria}
              className="@min-[64rem]:w-auto @min-[64rem]:grid-flow-col @min-[64rem]:auto-cols-max"
              columnas="grid-cols-2 @min-[36rem]:grid-cols-4 @min-[64rem]:grid-cols-none"
              opciones={(['biblioteca', 'mios', 'favoritos', 'recientes'] as const).map((c) => ({
                id: c,
                texto: (
                  <span className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                    {c === 'biblioteca' ? <BookOpen className="w-3.5 h-3.5 hidden @min-[40rem]:block" /> : c === 'favoritos' ? <Star className="w-3.5 h-3.5 hidden @min-[40rem]:block" /> : null}
                    <span className="truncate">{T.colecciones[c]}</span>
                    <span className="text-[10px] font-medium text-slate-400">{cuentas[c]}</span>
                  </span>
                ),
              }))}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Menu
                boton={
                  <>
                    <Plus className="w-4 h-4" />
                    {T.nuevo}
                  </>
                }
                etiqueta={T.nuevo}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
                opciones={[
                  { id: 'asistente', etiqueta: T.conAsistente, para: T.conAsistentePara, icono: <Wand2 className="w-4 h-4" />, accion: () => setVerAsistente(true) },
                  {
                    id: 'blanco',
                    etiqueta: T.enBlanco,
                    para: T.enBlancoPara,
                    icono: <FilePlus2 className="w-4 h-4" />,
                    accion: () => setEditando({ titulo: '', descripcion: '', texto: '', area: area || 'general', etiquetas: [] }),
                  },
                ]}
              />
              <button type="button" onClick={() => setVerImportar(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {T.importar}
              </button>
              {visibles.length > 0 && <MenuDescargar opciones={opcionesColeccion()} etiqueta={T.descargarColeccion(visibles.length)} onError={avisarError} secundario />}
            </div>
          </div>

          <div className="flex flex-col @min-[48rem]:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                ref={cajaBusqueda}
                type="text"
                enterKeyHint="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setBusqueda('')}
                placeholder={T.buscar}
                aria-label={T.buscarAria}
                className="w-full pl-9 pr-16 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-marca/30 focus:border-marca focus:bg-white"
              />
              {busqueda ? (
                <button type="button" onClick={() => setBusqueda('')} aria-label={T.limpiarFiltros} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <kbd className="hidden @min-[48rem]:block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] text-slate-400 font-sans">Ctrl K</kbd>
              )}
            </div>
            <select value={area} onChange={(e) => setArea(e.target.value as Area | '')} aria-label={T.areaEtiqueta} className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-marca/30 focus:border-marca">
              <option value="">{T.todasAreas}</option>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {T.areas[a]}
                </option>
              ))}
            </select>
            <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} aria-label={T.ordenAria} className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-marca/30 focus:border-marca">
              <option value="relevancia">{coleccion === 'mios' && !terminos.length ? T.orden.recientes : T.orden.relevancia}</option>
              <option value="alfabetico">{T.orden.alfabetico}</option>
              <option value="usados">{T.orden.usados}</option>
            </select>
          </div>
        </section>

        {/* Aviso de copia de seguridad */}
        {coleccion === 'mios' && pedirCopia && (
          <div className="mt-4 flex flex-col @min-[48rem]:flex-row @min-[48rem]:items-center justify-between gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900">
            <p className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              {T.avisoCopia(estado.ultimaCopia)}
            </p>
            <button type="button" onClick={copiaSeguridad} className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold hover:bg-amber-100 cursor-pointer shrink-0">
              {T.descargarCopia}
            </button>
          </div>
        )}

        {/* Resultados */}
        <div className="mt-6 flex items-center justify-between gap-2">
          <p className="text-sm text-slate-500" aria-live="polite">
            {T.resultados(visibles.length)}
          </p>
          {hayFiltros && (
            <button type="button" onClick={quitarFiltros} className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer">
              {T.limpiarFiltros}
            </button>
          )}
        </div>

        {visibles.length === 0 ? (
          <div className="mt-4 p-10 text-center bg-white border border-dashed border-slate-300 rounded-2xl text-sm text-slate-500 space-y-3">
            <p>{hayFiltros ? T.vacio.busqueda : coleccion === 'biblioteca' ? T.vacio.busqueda : T.vacio[coleccion]}</p>
            {coleccion === 'mios' && !hayFiltros && (
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => setVerAsistente(true)} className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer">
                  <Wand2 className="w-3.5 h-3.5" />
                  {T.conAsistente}
                </button>
                <button type="button" onClick={() => setColeccion('biblioteca')} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <BookOpen className="w-3.5 h-3.5" />
                  {T.colecciones.biblioteca}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 @min-[44rem]:grid-cols-2 @min-[72rem]:grid-cols-3 gap-4">
            {visibles.map((p) => (
              <TarjetaPrompt key={p.id} p={p} favorito={favoritos.has(p.id)} veces={estado.usos[p.id]?.veces ?? 0} {...tarjetaComun} />
            ))}
          </div>
        )}
      </main>

      <Pie lang={idioma}>
        <p>
          {T.pie} · {T.version(VERSION)}
        </p>
        <p>{T.privacidad}</p>
        <p>{T.avisoApoyo}</p>
      </Pie>

      {/* Avisos */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 @min-[48rem]:left-4 @min-[48rem]:translate-x-0 z-[60] flex flex-col items-center gap-2 w-[min(28rem,92vw)]" aria-live="polite" role="status">
        {avisos.map((a) => (
          <div key={a.id} className={cn('w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg text-sm animate-in fade-in', a.error ? 'bg-red-700 text-white' : 'bg-slate-900 text-white')}>
            <span>{a.texto}</span>
            {a.accion && (
              <button
                type="button"
                onClick={() => {
                  a.accion!.fn();
                  setAvisos((x) => x.filter((y) => y.id !== a.id));
                }}
                className="font-bold underline shrink-0 cursor-pointer"
              >
                {a.accion.etiqueta}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Ventanas */}
      <UsarPrompt
        p={usando}
        onCerrar={() => setUsando(null)}
        T={T}
        recordados={estado.valores}
        recordar={estado.recordarValores}
        onRecordar={(v) => setEstado((e) => ({ ...e, recordarValores: v, valores: v ? e.valores : {} }))}
        onGuardarValores={(v) => setEstado((e) => ({ ...e, valores: { ...e.valores, ...v } }))}
        onUso={anotarUso}
        config={config}
        onConfigurarIa={() => setVerIa(true)}
        onDescargarTexto={descargarTexto}
        onAviso={(t) => avisar(t)}
        onError={avisarError}
      />
      <EditorPrompt borrador={editando} onGuardar={guardarBorrador} onCerrar={() => setEditando(null)} T={T} config={config} onConfigurarIa={() => setVerIa(true)} />
      <Asistente
        abierto={verAsistente}
        onCerrar={() => setVerAsistente(false)}
        onCrear={(b) => {
          setVerAsistente(false);
          setEditando(b);
        }}
        T={T}
      />
      <Importar
        abierto={verImportar}
        onCerrar={() => setVerImportar(false)}
        actuales={estado.prompts}
        onImportar={(nuevos) => {
          cambiarPrompts((ps) => [...nuevos, ...ps]);
          setVerImportar(false);
          irAMios();
          avisar(T.importados(nuevos.length));
        }}
        T={T}
      />
      <GuiaUso abierta={verGuia} onCambiar={setVerGuia} idioma={idioma} />
      {verIa && <ConfiguracionIa T={T} onCerrar={() => setVerIa(false)} />}

      {/* Prompt recibido por enlace */}
      <Ventana
        abierta={!!compartido}
        onCambiar={(v) => !v && setCompartido(null)}
        titulo={compartido && compartido !== 'invalido' ? compartido.titulo : T.compartidoTitulo}
        cerrar={T.cerrar}
        ancho="max-w-3xl"
        pie={
          compartido && compartido !== 'invalido' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  const ahora = new Date().toISOString();
                  const p: Prompt = { id: nuevoId(), ...compartido, creado: ahora, actualizado: ahora };
                  cambiarPrompts((ps) => [p, ...ps]);
                  setCompartido(null);
                  irAMios();
                  avisar(T.guardado);
                }}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {T.guardarEnMios}
              </button>
              <button
                type="button"
                onClick={() => {
                  const ahora = new Date().toISOString();
                  setUsando({ id: `compartido-${Date.now()}`, ...compartido, creado: ahora, actualizado: ahora });
                  setCompartido(null);
                }}
                className="px-6 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
              >
                {T.usar}
              </button>
            </>
          ) : undefined
        }
      >
        {compartido === 'invalido' ? (
          <p className="text-sm text-red-700">{T.compartidoInvalido}</p>
        ) : compartido ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{T.compartidoTexto}</p>
            <p className="text-xs text-slate-500">
              {T.areaEtiqueta}: {T.areas[compartido.area]}
              {compartido.etiquetas.length ? ` · ${compartido.etiquetas.map((e) => `#${e}`).join(' ')}` : ''}
            </p>
            {compartido.descripcion && <p className="text-sm text-slate-700">{compartido.descripcion}</p>}
            <div className="output-prose p-4 bg-slate-50 border border-slate-200 rounded-xl" dangerouslySetInnerHTML={{ __html: aHtml(compartido.texto, true) }} />
          </div>
        ) : null}
      </Ventana>
    </div>
  );
}
