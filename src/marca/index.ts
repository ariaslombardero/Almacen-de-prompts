// Marca de la aplicación: todo lo que cambia con la identidad (logotipo, colores, enlaces y textos) está en esta
// carpeta. Los colores de la pantalla, en marca.css; el pie de página, en Pie.tsx. El icono y los metadatos, en index.html.

type PorIdioma = Record<'castellano' | 'gallego', string>;
const igual = (t: string): PorIdioma => ({ castellano: t, gallego: t });

export const MARCA = {
  /** Nombre de la aplicación: cabecera, título de la pestaña y de los documentos. */
  aplicacion: 'Ágora de prompts',
  /** Nombre corto de la marca: texto que sale si no se puede cargar el logotipo. */
  nombre: 'Arias Lombardero',
  enlace: 'https://ariaslombardero.es/',
  logo: '/brand/logo.svg',
  logoAlt: 'Arias Lombardero · Aplicaciones',
  /** Alto del logotipo en la cabecera (móvil, tableta y escritorio). */
  logoClase: 'h-[18px] min-[400px]:h-[22px] @min-[40rem]:h-[34px]',
  subtitulo: { castellano: 'Biblioteca de prompts para la Administración Pública', gallego: 'Biblioteca de prompts para a Administración Pública' } as PorIdioma,
  /** Lo que acompaña al nombre de la aplicación en el título de la pestaña. */
  tituloPestana: igual('Arias Lombardero'),
  /** Pie de página, antes de la versión. */
  pie: igual('Ágora de prompts'),
  /** Autoría en las propiedades del Word y del PDF. */
  creador: igual('Ágora de prompts · Arias Lombardero'),
  /** Nombre de la colección de plantillas que viene con la aplicación y etiqueta de sus tarjetas. */
  biblioteca: igual('Biblioteca de plantillas'),
  etiquetaTarjeta: 'Plantilla',
  /** Organismo que aparece por defecto en la plantilla de respuesta a consultas. */
  organismo: { castellano: 'el organismo', gallego: 'o organismo' } as PorIdioma,
  /** Entre paréntesis, a quién sirve el asistente de «Mejorar con IA» (vacío: solo «la Administración pública»). */
  entidadIa: '',
  /** Colores del Word y el PDF (hexadecimal sin #). */
  documento: {
    oscuro: '1E3A8A', // banda de título, títulos y cabeceras de tabla
    acento: '1D4ED8', // filetes y enlaces
    suave: 'DBEAFE', // texto secundario sobre la banda
  },
  /** Textos que dependen de los proveedores de IA que ofrece esta versión. */
  ia: {
    guia: {
      castellano: 'En «Configurar IA» elige el proveedor (Gemini, Claude, un servicio compatible con OpenAI o un modelo local), pon la clave si la pide y elige el modelo.',
      gallego: 'En «Configurar IA» escolle o provedor (Gemini, Claude, un servizo compatible con OpenAI ou un modelo local), pon a chave se a pide e escolle o modelo.',
    } as PorIdioma,
    introConfiguracion: {
      castellano: 'Elige el modelo con el que probar y mejorar los prompts. Sin configurarlo puedes buscar, rellenar, copiar y descargar igualmente.',
      gallego: 'Escolle o modelo co que probar e mellorar os prompts. Sen configuralo podes buscar, cubrir, copiar e descargar igual.',
    } as PorIdioma,
    privacidad: {
      castellano:
        'La clave se guarda solo en este navegador (durante la sesión, salvo que marques «Recordar») y se envía únicamente al proveedor elegido. Esta aplicación no tiene servidor propio. El código es público: puedes comprobar cómo se trata tu clave.',
      gallego:
        'A chave gárdase só neste navegador (durante a sesión, agás que marques «Lembrar») e envíase unicamente ao provedor elixido. Esta aplicación non ten servidor propio. O código é público: podes comprobar como se trata a túa chave.',
    } as PorIdioma,
    notaLocal: {
      castellano: 'El modelo se ejecuta en tu equipo o en un servidor de tu organización: los textos no salen a internet. Ollama debe admitir peticiones del navegador (variable OLLAMA_ORIGINS).',
      gallego: 'O modelo execútase no teu equipo ou nun servidor da túa organización: os textos non saen a internet. Ollama debe admitir peticións do navegador (variable OLLAMA_ORIGINS).',
    } as PorIdioma,
  },
};
