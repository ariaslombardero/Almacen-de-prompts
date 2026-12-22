// Servicios de IA externos que ofrece esta versión: Gemini, Claude y los compatibles con OpenAI.
import { Globe2, Plug, Sparkles } from 'lucide-react';
import { useMemo, type ElementType } from 'react';
import { MODELOS_EXTERNOS, SERVICIOS_COMPATIBLES } from '../../lib/ia/externos';
import { ENDPOINTS_POR_DEFECTO, origenDe, type ConfigIa } from '../../lib/ia/tipos';
import type { Idioma } from '../../lib/tipos';
import { cn } from '../../lib/utils';
import { CampoClave, SelectorModelo, enlace, entrada, etiqueta, nota, type Tx } from './Campos';

export interface PestanaExterna {
  id: ConfigIa['proveedor'];
  texto: (tx: Tx) => string;
  Icono: ElementType;
  inicial: ConfigIa;
}

export const PESTANAS_EXTERNAS: PestanaExterna[] = [
  { id: 'gemini', texto: () => 'Google Gemini', Icono: Globe2, inicial: { proveedor: 'gemini', modelo: MODELOS_EXTERNOS.gemini!, clave: '' } },
  { id: 'anthropic', texto: () => 'Claude (Anthropic)', Icono: Sparkles, inicial: { proveedor: 'anthropic', modelo: MODELOS_EXTERNOS.anthropic!, clave: '' } },
  { id: 'compatible', texto: () => 'Compatible con OpenAI', Icono: Plug, inicial: { proveedor: 'compatible', modelo: '', clave: '', endpoint: ENDPOINTS_POR_DEFECTO.compatible } },
];

/** Aviso de que los textos van a un servicio externo y a quién se envía la clave. */
export const AVISO_EXTERNO = {
  es: 'La clave se guarda solo en este navegador (durante la sesión, salvo que marques «Recordar») y se envía únicamente al proveedor elegido. Esta aplicación no tiene servidor propio.',
  gl: 'A chave gárdase só neste navegador (durante a sesión, agás que marques «Lembrar») e envíase unicamente ao provedor elixido. Esta aplicación non ten servidor propio.',
};

export function PanelExterno({ ia, onCambio, idioma, tx }: { ia: ConfigIa; onCambio: (c: ConfigIa) => void; idioma: Idioma; tx: Tx }) {
  const servicio = useMemo(
    () => SERVICIOS_COMPATIBLES.find((s) => s.endpoint && origenDe(s.endpoint) === origenDe(ia.endpoint || '')) ?? SERVICIOS_COMPATIBLES[SERVICIOS_COMPATIBLES.length - 1],
    [ia.endpoint]
  );
  const elegirModelo = (m: string) => onCambio({ ...ia, modelo: m });
  // El selector se vuelve a montar al cambiar de proveedor
  const modelos = (listo: boolean) => <SelectorModelo key={ia.proveedor} ia={ia} listo={listo} idioma={idioma} tx={tx} onElegir={elegirModelo} />;

  if (ia.proveedor === 'gemini')
    return (
      <>
        <CampoClave tx={tx} etiquetaCampo={tx('Clave API (API Key) de Google AI Studio', 'Chave API (API Key) de Google AI Studio')} valor={ia.clave || ''} onCambio={(v) => onCambio({ ...ia, clave: v })} placeholder="AIzaSy..." />
        {nota(
          tx(
            'En el nivel gratuito de la API de Gemini, Google puede usar tus peticiones para mejorar sus productos y someterlas a revisión humana. No envíes datos personales ni información reservada.',
            'No nivel gratuíto da API de Gemini, Google pode usar as túas peticións para mellorar os seus produtos e sometelas a revisión humana. Non envíes datos persoais nin información reservada.'
          ),
          true
        )}
        {modelos((ia.clave?.trim().length ?? 0) >= 30)}
        {enlace('https://aistudio.google.com/app/apikey', tx('Obtener clave en Google AI Studio', 'Obter chave en Google AI Studio'))}
      </>
    );

  if (ia.proveedor === 'anthropic')
    return (
      <>
        <CampoClave tx={tx} etiquetaCampo={tx('Clave API (API Key) de Anthropic', 'Chave API (API Key) de Anthropic')} valor={ia.clave || ''} onCambio={(v) => onCambio({ ...ia, clave: v })} placeholder="sk-ant-..." />
        {modelos((ia.clave?.trim().length ?? 0) > 20)}
        {nota(
          tx(
            'Los textos se procesan en los servidores de Anthropic. Claude Opus es el más preciso; Sonnet y Haiku son más rápidos y baratos.',
            'Os textos procésanse nos servidores de Anthropic. Claude Opus é o máis preciso; Sonnet e Haiku son máis rápidos e baratos.'
          )
        )}
        {enlace('https://console.anthropic.com/settings/keys', tx('Obtener clave en la consola de Anthropic', 'Obter chave na consola de Anthropic'))}
      </>
    );

  const nombreServicio = (id: string, nombre: string) => (id === 'otro' ? tx('Otro servicio (URL propia)', 'Outro servizo (URL propia)') : nombre);
  return (
    <>
      <label className={etiqueta}>
        {tx('Servicio', 'Servizo')}
        <select
          value={servicio.id}
          onChange={(e) => {
            const s = SERVICIOS_COMPATIBLES.find((x) => x.id === e.target.value)!;
            onCambio({ ...ia, endpoint: s.endpoint, clave: '', modelo: '' });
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
          value={ia.endpoint || ''}
          onChange={(e) => {
            // La clave de un servicio no debe acabar en otro
            const cambiaOrigen = origenDe(e.target.value) !== origenDe(ia.endpoint || '');
            onCambio({ ...ia, endpoint: e.target.value, ...(cambiaOrigen ? { clave: '' } : {}) });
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
            {origenDe(ia.endpoint || '') && (
              <span className="font-normal text-slate-500">
                {' '}
                ({tx('solo se envía a', 'só se envía a')} {origenDe(ia.endpoint || '')})
              </span>
            )}
          </>
        }
        valor={ia.clave || ''}
        onCambio={(v) => onCambio({ ...ia, clave: v })}
        placeholder="sk-..."
      />
      {modelos(Boolean(origenDe(ia.endpoint || '')) && Boolean(ia.clave?.trim()))}
      {nota(tx('Algunos servicios no admiten peticiones desde el navegador; si falla la conexión, prueba otro.', 'Algúns servizos non admiten peticións desde o navegador; se falla a conexión, proba outro.'))}
      {servicio.claves && enlace(servicio.claves, `${tx('Obtener clave en', 'Obter chave en')} ${servicio.nombre}`)}
    </>
  );
}
