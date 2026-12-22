// Lo que la aplicación le pide al modelo: las instrucciones de «Mejorar con IA» y «Probar con IA» y los mensajes
// de error. Los proveedores están en ./ia/conectores.ts.
import { ErrorIa, generarTexto, type CodigoError } from './ia/conectores';
import type { ConfigIa } from './ia/tipos';
import { MARCA } from '../marca';
import type { Idioma } from './tipos';

/** Envía el prompt y va llamando a `alRecibir` con el texto acumulado. Devuelve el texto completo. */
export const generar = (config: ConfigIa, prompt: string, sistema: string | undefined, alRecibir: (texto: string) => void, senal?: AbortSignal): Promise<string> =>
  generarTexto(config, { mensaje: prompt, sistema, alAvanzar: alRecibir, senal });

const ERRORES: Record<Exclude<CodigoError, 'otro'>, [string, string]> = {
  clave: ['La clave de la API no es válida, falta o no tiene permiso para ese modelo. Revísala en «Configurar IA».', 'A clave da API non é válida, falta ou non ten permiso para ese modelo. Revísaa en «Configurar IA».'],
  modelo: ['El modelo no existe o ya no está disponible. Elige otro en «Configurar IA».', 'O modelo non existe ou xa non está dispoñible. Escolle outro en «Configurar IA».'],
  cuota: ['Se ha superado el límite de uso del modelo. Espera un minuto o cambia de modelo.', 'Superouse o límite de uso do modelo. Agarda un minuto ou cambia de modelo.'],
  conexion: [
    'No se ha podido conectar con el modelo. Si es un servidor local, comprueba que está en marcha y que admite peticiones desde el navegador (en Ollama, variable OLLAMA_ORIGINS).',
    'Non se puido conectar co modelo. Se é un servidor local, comproba que está en marcha e que admite peticións desde o navegador (en Ollama, variable OLLAMA_ORIGINS).',
  ],
  rechazo: ['El modelo no ha querido responder a este texto.', 'O modelo non quixo responder a este texto.'],
  cortado: ['La respuesta se ha cortado por longitud. Prueba con un texto más corto o con otro modelo.', 'A resposta cortouse por lonxitude. Proba cun texto máis curto ou con outro modelo.'],
  url: ['La URL del servicio no es válida.', 'A URL do servizo non é válida.'],
};

/** Mensaje comprensible para los errores más habituales. */
export function mensajeError(e: unknown, idioma: Idioma): string {
  if (e instanceof DOMException && e.name === 'AbortError') return 'Cancelado.';
  if (e instanceof ErrorIa && e.codigo !== 'otro') return ERRORES[e.codigo][idioma === 'gallego' ? 1 : 0];
  return e instanceof Error ? e.message : String(e);
}

// ── Instrucciones ────────────────────────────────────────────────────────────────────────────────────────────────

export type Accion = 'optimizar' | 'estructurar' | 'revisar' | 'traducir';

const BASE =
  `Eres un especialista en redactar prompts para el personal de la Administración pública${MARCA.entidadIa}. ` +
  'Trabajas sobre el prompt que te dan; no lo ejecutas. ' +
  'Las variables son textos en MAYÚSCULAS entre corchetes, como [NOMBRE] o [EXTENSIÓN|una página|media página]: consérvalas exactamente, con sus opciones. ' +
  'No inventes datos concretos (nombres, importes, fechas, normas o artículos): si los debe aportar quien use el prompt, crea una variable en MAYÚSCULAS entre corchetes; si debe comprobarlos una persona en la respuesta, pide a la IA que los marque entre llaves, como {REVISAR}. ' +
  'Escribe en el mismo idioma que el prompt (castellano o gallego), con lenguaje claro y administrativo, sin saludos ni explicaciones.';

const INSTRUCCIONES: Record<Exclude<Accion, 'traducir'>, string> = {
  optimizar:
    `${BASE}\n\nTarea: mejora el prompt. Corrige la redacción, aclara qué se pide y añade lo que falte para que la IA responda bien ` +
    '(papel que debe adoptar, contexto, tarea concreta, formato y extensión de la respuesta, y la instrucción de no inventar datos). ' +
    'Los datos que cambiarán cada vez que se use deben ser variables. Devuelve solo el prompt mejorado, sin comillas ni bloques de código.',
  estructurar:
    `${BASE}\n\nTarea: convierte el texto en una plantilla reutilizable en Markdown con cuatro apartados de nivel 2: ` +
    'Rol, Contexto, Tarea y Formato de la respuesta (en gallego: Papel, Contexto, Tarefa e Formato da resposta). ' +
    'Pasa a variables todos los datos concretos que cambiarán de un uso a otro. Devuelve solo la plantilla, sin bloques de código.',
  revisar:
    `${BASE}\n\nTarea: revisa el prompt como lo haría una persona experta y responde en Markdown, sin reescribirlo entero, con tres apartados de nivel 3: ` +
    '«Valoración» (una o dos frases), «Mejoras» (de 3 a 6 viñetas concretas, cada una con un ejemplo de redacción) y ' +
    '«Riesgos» (datos personales que se podrían introducir, ambigüedades y puntos donde la IA podría inventar información). ' +
    'En gallego, los apartados son Valoración, Melloras e Riscos.',
};

export function instrucciones(accion: Accion, destino: Idioma = 'gallego'): string {
  if (accion !== 'traducir') return INSTRUCCIONES[accion];
  const lengua = destino === 'gallego' ? 'gallego (normativa de la Real Academia Galega)' : 'castellano';
  return (
    `${BASE.replace('Escribe en el mismo idioma que el prompt (castellano o gallego), con', 'Escribe con')}\n\n` +
    `Tarea: traduce el prompt al ${lengua}, con el vocabulario propio de la Administración. ` +
    'Traduce también el nombre de las variables y sus opciones, manteniéndolas en MAYÚSCULAS entre corchetes. ' +
    'Respeta el formato Markdown. Devuelve solo la traducción.'
  );
}

/** Para «Probar con IA»: la IA responde al prompt ya rellenado, como lo haría en cualquier chat. */
export const INSTRUCCION_PRUEBA =
  'Eres un asistente para el personal de la Administración pública. Responde en el idioma del mensaje. ' +
  'Si te falta información imprescindible, dilo en lugar de inventarla, y señala con {REVISAR} lo que deba comprobar una persona.';

/** Quita los ``` que algunos modelos añaden alrededor de la respuesta. */
export const limpiarRespuesta = (s: string) => s.replace(/^\s*```(?:markdown|md|text)?\s*\n/i, '').replace(/\n```\s*$/, '').trim();
