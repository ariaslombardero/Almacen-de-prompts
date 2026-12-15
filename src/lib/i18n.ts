// Textos de la interfaz en gallego y castellano, y contenido de la «Guía de uso».
import type { Area, Idioma } from './tipos';
import type { Comprobacion, TipoDato } from './revision';

export type { Idioma };

const fecha = (iso: string, gl: boolean) => new Date(iso).toLocaleDateString(gl ? 'gl-ES' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

export function textos(idioma: Idioma) {
  const gl = idioma === 'gallego';
  const n = (num: number, uno: string, varios: string) => `${num.toLocaleString(gl ? 'gl-ES' : 'es-ES')} ${num === 1 ? uno : varios}`;

  return {
    gl,
    titulo: 'Almacén de Prompts',
    subtitulo: gl ? 'Biblioteca de prompts para a Administración' : 'Biblioteca de prompts para la Administración',
    idiomaAria: gl ? 'Idioma da aplicación' : 'Idioma de la aplicación',
    guia: 'Guía de uso',
    cerrar: gl ? 'Pechar' : 'Cerrar',
    configurarIa: 'Configurar IA',
    iaConfigurada: (modelo: string) => (gl ? `IA configurada: ${modelo}` : `IA configurada: ${modelo}`),
    iaSinConfigurar: gl ? 'IA sen configurar' : 'IA sin configurar',

    bienvenidaTitulo: gl ? 'Que fai esta aplicación?' : '¿Qué hace esta aplicación?',
    bienvenidaTexto: gl
      ? 'Reúne prompts listos para usar con ChatGPT, Gemini, Claude, Copilot ou calquera outra IA no traballo da Administración. Busca un na Biblioteca MencIA ou crea os teus, cubre os seus datos e cópiao. Se configuras un modelo de IA, tamén podes probalos e melloralos aquí. Os teus prompts gárdanse só neste navegador.'
      : 'Reúne prompts listos para usar con ChatGPT, Gemini, Claude, Copilot o cualquier otra IA en el trabajo de la Administración. Busca uno en la Biblioteca MencIA o crea los tuyos, rellena sus datos y cópialo. Si configuras un modelo de IA, también puedes probarlos y mejorarlos aquí. Tus prompts se guardan solo en este navegador.',

    // Colecciones y filtros
    colecciones: {
      biblioteca: 'Biblioteca MencIA',
      mios: gl ? 'Os meus prompts' : 'Mis prompts',
      favoritos: 'Favoritos',
      recientes: gl ? 'Recentes' : 'Recientes',
    },
    coleccionAria: gl ? 'Que prompts ver' : 'Qué prompts ver',
    buscar: gl ? 'Buscar por título, texto ou etiqueta…' : 'Buscar por título, texto o etiqueta…',
    buscarAria: gl ? 'Buscar prompts (Ctrl+K)' : 'Buscar prompts (Ctrl+K)',
    todasAreas: gl ? 'Todas as áreas' : 'Todas las áreas',
    areaEtiqueta: 'Área',
    etiquetas: gl ? 'Etiquetas' : 'Etiquetas',
    para: gl ? 'Para que serve' : 'Para qué sirve',
    areas: (gl
      ? {
          general: 'Xeral / Administrativo',
          contratacion: 'Contratación pública',
          rrhh: 'Recursos humanos',
          juridico: 'Xurídico / Normativa',
          economia: 'Intervención / Tesouraría',
          urbanismo: 'Urbanismo / Medio ambiente',
          ciudadania: 'Atención á cidadanía',
          tic: 'Informática / Tecnoloxía',
          otros: 'Outros',
        }
      : {
          general: 'General / Administrativo',
          contratacion: 'Contratación pública',
          rrhh: 'Recursos humanos',
          juridico: 'Jurídico / Normativa',
          economia: 'Intervención / Tesorería',
          urbanismo: 'Urbanismo / Medio ambiente',
          ciudadania: 'Atención a la ciudadanía',
          tic: 'Informática / Tecnología',
          otros: 'Otros',
        }) as Record<Area, string>,
    ordenAria: gl ? 'Orde' : 'Orden',
    orden: {
      relevancia: gl ? 'Máis axeitados' : 'Más adecuados',
      recientes: gl ? 'Últimos cambios' : 'Últimos cambios',
      alfabetico: gl ? 'Alfabética' : 'Alfabético',
      usados: gl ? 'Máis usados' : 'Más usados',
    },
    resultados: (num: number) => n(num, 'prompt', 'prompts'),
    limpiarFiltros: gl ? 'Quitar filtros' : 'Quitar filtros',
    vacio: {
      busqueda: gl ? 'Ningún prompt coincide coa busca.' : 'Ningún prompt coincide con la búsqueda.',
      mios: gl
        ? 'Aínda non tes prompts propios. Crea un novo ou copia un da Biblioteca MencIA para adaptalo.'
        : 'Aún no tienes prompts propios. Crea uno nuevo o copia uno de la Biblioteca MencIA para adaptarlo.',
      favoritos: gl ? 'Marca coa estrela os prompts que uses a miúdo e aparecerán aquí.' : 'Marca con la estrella los prompts que uses a menudo y aparecerán aquí.',
      recientes: gl ? 'Aquí aparecerán os prompts que copies ou probes.' : 'Aquí aparecerán los prompts que copies o pruebes.',
    },

    // Crear, importar, copia de seguridad
    nuevo: gl ? 'Novo prompt' : 'Nuevo prompt',
    conAsistente: gl ? 'Co asistente' : 'Con el asistente',
    conAsistentePara: gl ? 'Cinco preguntas sinxelas para escribir un bo prompt.' : 'Cinco preguntas sencillas para escribir un buen prompt.',
    enBlanco: gl ? 'En branco' : 'En blanco',
    enBlancoPara: gl ? 'Para quen xa sabe o que quere escribir.' : 'Para quien ya sabe lo que quiere escribir.',
    importar: 'Importar',
    descargar: gl ? 'Descargar' : 'Descargar',
    formatos: {
      json: {
        etiqueta: gl ? 'Copia de seguranza (JSON)' : 'Copia de seguridad (JSON)',
        para: gl ? 'Para gardala ou pasala a outro navegador. Pódese volver importar.' : 'Para guardarla o pasarla a otro navegador. Se puede volver a importar.',
      },
      docx: { etiqueta: 'Word', para: gl ? 'Para documentar, revisar ou imprimir os prompts.' : 'Para documentar, revisar o imprimir los prompts.' },
      pdf: { etiqueta: 'PDF', para: gl ? 'Para compartir ou arquivar unha versión que non se modifica.' : 'Para compartir o archivar una versión que no se modifica.' },
      md: { etiqueta: 'Markdown', para: gl ? 'Para pegar nunha wiki, nun repositorio ou noutra ferramenta.' : 'Para pegar en un wiki, en un repositorio o en otra herramienta.' },
      txt: { etiqueta: gl ? 'Texto (TXT)' : 'Texto (TXT)', para: gl ? 'Só o texto, para pegar onde queiras.' : 'Solo el texto, para pegar donde quieras.' },
    },
    descargarColeccion: (num: number) => (gl ? `Descargar (${num})` : `Descargar (${num})`),
    avisoCopia: (ultima: string | undefined) =>
      gl
        ? `Os teus prompts só están neste navegador: se se borran os datos do navegador, pérdense. Última copia de seguranza: ${ultima ? fecha(ultima, gl) : 'nunca'}.`
        : `Tus prompts solo están en este navegador: si se borran los datos del navegador, se pierden. Última copia de seguridad: ${ultima ? fecha(ultima, gl) : 'nunca'}.`,
    descargarCopia: gl ? 'Descargar copia' : 'Descargar copia',

    // Tarjeta
    usar: 'Usar',
    anadirFavorito: gl ? 'Engadir a favoritos' : 'Añadir a favoritos',
    quitarFavorito: gl ? 'Quitar de favoritos' : 'Quitar de favoritos',
    masAcciones: gl ? 'Máis accións' : 'Más acciones',
    editar: 'Editar',
    copiarAMios: gl ? 'Copiar aos meus prompts' : 'Copiar a mis prompts',
    duplicar: 'Duplicar',
    copiarAMiosPara: gl ? 'Para adaptalo ás túas necesidades.' : 'Para adaptarlo a tus necesidades.',
    jsonPara: gl ? 'Para envialo como arquivo ou importalo noutro navegador.' : 'Para enviarlo como archivo o importarlo en otro navegador.',
    compartir: gl ? 'Compartir ligazón' : 'Compartir enlace',
    borrar: 'Borrar',
    datosN: (num: number) => n(num, gl ? 'dato para cubrir' : 'dato para rellenar', gl ? 'datos para cubrir' : 'datos para rellenar'),
    usadoN: (num: number) => (gl ? `Usado ${n(num, 'vez', 'veces')}` : `Usado ${n(num, 'vez', 'veces')}`),
    adaptado: gl ? 'Adaptado da Biblioteca MencIA' : 'Adaptado de la Biblioteca MencIA',

    // Usar
    usarTitulo: gl ? 'Usar o prompt' : 'Usar el prompt',
    datosRellenar: gl ? 'Datos para cubrir' : 'Datos para rellenar',
    sinDatos: gl ? 'Este prompt non ten datos para cubrir: podes copialo tal como está.' : 'Este prompt no tiene datos para rellenar: puedes copiarlo tal cual.',
    textoFinal: 'Texto final',
    faltanN: (num: number) =>
      gl
        ? `${num === 1 ? 'Falta' : 'Faltan'} ${n(num, 'dato', 'datos')} por cubrir: ${num === 1 ? 'copiarase' : 'copiaranse'} entre corchetes.`
        : `${num === 1 ? 'Falta' : 'Faltan'} ${n(num, 'dato', 'datos')} por rellenar: se ${num === 1 ? 'copiará' : 'copiarán'} entre corchetes.`,
    copiar: 'Copiar',
    copiado: gl ? 'Copiado' : 'Copiado',
    copiadoAviso: gl ? 'Copiado. Pégao no chat da IA que uses.' : 'Copiado. Pégalo en el chat de la IA que uses.',
    probar: gl ? 'Probar con IA' : 'Probar con IA',
    probarSinConfig: gl ? 'Configura un modelo de IA para probar o prompt aquí.' : 'Configura un modelo de IA para probar el prompt aquí.',
    recordar: gl ? 'Lembrar o escrito neste navegador' : 'Recordar lo escrito en este navegador',
    recordarAyuda: gl ? 'Non se gardan os datos persoais que se detecten.' : 'No se guardan los datos personales que se detecten.',
    vaciar: gl ? 'Baleirar os campos' : 'Vaciar los campos',
    elegirFecha: gl ? 'Escoller data' : 'Elegir fecha',
    escribirAqui: gl ? 'Escribe aquí…' : 'Escribe aquí…',
    respuesta: gl ? 'Resposta da IA' : 'Respuesta de la IA',
    generando: gl ? 'Xerando…' : 'Generando…',
    detener: gl ? 'Deter' : 'Detener',
    copiarRespuesta: gl ? 'Copiar a resposta' : 'Copiar la respuesta',
    descargarRespuesta: gl ? 'Descargar a resposta' : 'Descargar la respuesta',
    respuestaAviso: gl
      ? 'Revisa sempre a resposta: a IA pode equivocarse ou inventar datos. O marcado con {REVISAR} debe comprobalo unha persoa.'
      : 'Revisa siempre la respuesta: la IA puede equivocarse o inventar datos. Lo marcado con {REVISAR} debe comprobarlo una persona.',
    avisoDatosTitulo: gl ? 'O texto contén posibles datos persoais' : 'El texto contiene posibles datos personales',
    avisoDatosTexto: gl
      ? 'Non introduzas datos persoais en ferramentas de IA que non autorizase a túa organización. Substitúeos por datos ficticios ou xenéricos.'
      : 'No introduzcas datos personales en herramientas de IA que no haya autorizado tu organización. Sustitúyelos por datos ficticios o genéricos.',
    enviarIgualmente: gl ? 'Enviar igualmente' : 'Enviar igualmente',
    tiposDato: (gl
      ? { dni: 'DNI/NIE', iban: 'IBAN', correo: 'Correo electrónico', telefono: 'Teléfono' }
      : { dni: 'DNI/NIE', iban: 'IBAN', correo: 'Correo electrónico', telefono: 'Teléfono' }) as Record<TipoDato, string>,
    respuestaDe: (titulo: string) => (gl ? `Resposta: ${titulo}` : `Respuesta: ${titulo}`),

    // Editor
    editorNuevo: gl ? 'Novo prompt' : 'Nuevo prompt',
    editorEditar: gl ? 'Editar o prompt' : 'Editar el prompt',
    campoTitulo: 'Título',
    campoTituloEj: gl ? 'P. ex.: Responder a consultas sobre o padrón' : 'P. ej.: Responder a consultas sobre el padrón',
    campoDescripcion: gl ? 'Para que serve' : 'Para qué sirve',
    campoDescripcionEj: gl ? 'Unha frase que axude a atopalo e a saber cando usalo.' : 'Una frase que ayude a encontrarlo y a saber cuándo usarlo.',
    campoEtiquetasAyuda: gl ? 'Escribe e preme Intro ou coma.' : 'Escribe y pulsa Intro o coma.',
    quitarEtiqueta: (e: string) => (gl ? `Quitar a etiqueta ${e}` : `Quitar la etiqueta ${e}`),
    campoTexto: gl ? 'Texto do prompt' : 'Texto del prompt',
    escribir: gl ? 'Escribir' : 'Escribir',
    vistaPrevia: gl ? 'Vista previa' : 'Vista previa',
    ayudaVariablesEtiqueta: gl ? 'Como se escriben os datos variables' : 'Cómo se escriben los datos variables',
    ayudaVariables: gl
      ? [
          'Escribe entre corchetes e en MAIÚSCULAS o que cambie cada vez: [NOME DO ORGANISMO].',
          'Cun valor por defecto: [ÓRGANO|Xunta de Goberno].',
          'Cunha lista de opcións: [EXTENSIÓN|unha páxina|media páxina].',
          'Se o nome inclúe DATA, pedirase cun calendario; se inclúe TEXTO, DOCUMENTO ou NOTAS, cun campo grande.',
          'Para que a IA marque algo que debe revisar unha persoa, usa chaves: {REVISAR}.',
        ]
      : [
          'Escribe entre corchetes y en MAYÚSCULAS lo que cambie cada vez: [NOMBRE DEL ORGANISMO].',
          'Con un valor por defecto: [ÓRGANO|Junta de Gobierno].',
          'Con una lista de opciones: [EXTENSIÓN|una página|media página].',
          'Si el nombre incluye FECHA, se pedirá con un calendario; si incluye TEXTO, DOCUMENTO o NOTAS, con un campo grande.',
          'Para que la IA marque algo que debe revisar una persona, usa llaves: {REVISAR}.',
        ],
    insertarDato: gl ? 'Inserir dato' : 'Insertar dato',
    nombreDato: gl ? 'Nome do dato (p. ex.: NOME DO SOLICITANTE)' : 'Nombre del dato (p. ej.: NOMBRE DEL SOLICITANTE)',
    datosDetectados: gl ? 'Datos que se pedirán ao usalo' : 'Datos que se pedirán al usarlo',
    ningunDato: gl
      ? 'Ningún. Escribe entre corchetes e en maiúsculas o que cambie cada vez, por exemplo [NOME DO ORGANISMO].'
      : 'Ninguno. Escribe entre corchetes y en mayúsculas lo que cambie cada vez, por ejemplo [NOMBRE DEL ORGANISMO].',
    tiposVariable: gl ? { corto: 'texto', largo: 'texto longo', fecha: 'data', lista: 'lista' } : { corto: 'texto', largo: 'texto largo', fecha: 'fecha', lista: 'lista' },
    calidadTitulo: gl ? 'Revisión rápida' : 'Revisión rápida',
    calidadAyuda: gl
      ? 'Cinco comprobacións automáticas sobre o que adoita faltar nun prompt. Non substitúen a lelo: un prompt pode estar ben aínda que non as cumpra todas.'
      : 'Cinco comprobaciones automáticas sobre lo que suele faltar en un prompt. No sustituyen a leerlo: un prompt puede estar bien aunque no las cumpla todas.',
    comprobaciones: (gl
      ? {
          rol: ['Papel da IA', 'Di que papel debe adoptar: «Actúa como técnico de…».'],
          contexto: ['Contexto', 'Explica a situación, para quen é ou de que se parte.'],
          tarea: ['Tarefa', 'Pide algo concreto cun verbo: redacta, resume, revisa…'],
          formato: ['Formato da resposta', 'Indica como queres a resposta: lista, táboa, extensión máxima…'],
          variables: ['Datos variables', 'Se o vas reutilizar, pon entre corchetes o que cambie cada vez.'],
        }
      : {
          rol: ['Papel de la IA', 'Di qué papel debe adoptar: «Actúa como técnico de…».'],
          contexto: ['Contexto', 'Explica la situación, para quién es o de qué se parte.'],
          tarea: ['Tarea', 'Pide algo concreto con un verbo: redacta, resume, revisa…'],
          formato: ['Formato de la respuesta', 'Indica cómo quieres la respuesta: lista, tabla, extensión máxima…'],
          variables: ['Datos variables', 'Si lo vas a reutilizar, pon entre corchetes lo que cambie cada vez.'],
        }) as Record<Comprobacion, [string, string]>,
    mejorarIa: gl ? 'Mellorar con IA' : 'Mejorar con IA',
    accionesIa: {
      optimizar: [gl ? 'Optimizar' : 'Optimizar', gl ? 'Corrixe e completa o prompt.' : 'Corrige y completa el prompt.'],
      estructurar: [gl ? 'Estruturar como modelo' : 'Estructurar como plantilla', gl ? 'Papel, contexto, tarefa e formato, con datos variables.' : 'Rol, contexto, tarea y formato, con datos variables.'],
      revisar: [gl ? 'Revisar' : 'Revisar', gl ? 'Valoración, melloras e riscos, sen cambiar o texto.' : 'Valoración, mejoras y riesgos, sin cambiar el texto.'],
      traducir: [gl ? 'Traducir ao castelán' : 'Traducir al gallego', gl ? 'Mantén os datos variables, traducidos.' : 'Mantiene los datos variables, traducidos.'],
    } as Record<'optimizar' | 'estructurar' | 'revisar' | 'traducir', [string, string]>,
    iaSinConfigurar2: gl ? 'Para usar estas funcións, configura antes un modelo de IA.' : 'Para usar estas funciones, configura antes un modelo de IA.',
    propuesta: gl ? 'Proposta da IA' : 'Propuesta de la IA',
    textoActual: gl ? 'Texto actual' : 'Texto actual',
    revisionIa: gl ? 'Revisión da IA' : 'Revisión de la IA',
    aceptar: gl ? 'Usar a proposta' : 'Usar la propuesta',
    descartar: gl ? 'Descartar' : 'Descartar',
    propuestaAviso: gl
      ? 'Compara antes de aceptar: se a IA engadiu datos que non estaban, quítaos. Despois de aceptar podes seguir editando ou desfacer co historial de versións ao gardar.'
      : 'Compara antes de aceptar: si la IA ha añadido datos que no estaban, quítalos. Después de aceptar puedes seguir editando, y al guardar la versión anterior queda en el historial.',
    versiones: gl ? 'Versións anteriores' : 'Versiones anteriores',
    recuperar: gl ? 'Recuperar' : 'Recuperar',
    versionRecuperada: gl ? 'Versión cargada no editor. Garda para conservala.' : 'Versión cargada en el editor. Guarda para conservarla.',
    guardar: gl ? 'Gardar' : 'Guardar',
    cancelar: 'Cancelar',
    sinGuardarTitulo: gl ? 'Hai cambios sen gardar' : 'Hay cambios sin guardar',
    sinGuardarTexto: gl ? 'Se pechas agora, perderanse.' : 'Si cierras ahora, se perderán.',
    seguirEditando: gl ? 'Seguir editando' : 'Seguir editando',
    cerrarSinGuardar: gl ? 'Pechar sen gardar' : 'Cerrar sin guardar',
    faltaTitulo: gl ? 'Escribe un título.' : 'Escribe un título.',
    faltaTexto: gl ? 'Escribe o texto do prompt.' : 'Escribe el texto del prompt.',

    // Asistente
    asistenteTitulo: gl ? 'Asistente para crear un prompt' : 'Asistente para crear un prompt',
    pasoDe: (paso: number, total: number) => (gl ? `Paso ${paso} de ${total}` : `Paso ${paso} de ${total}`),
    anterior: 'Anterior',
    siguiente: gl ? 'Seguinte' : 'Siguiente',
    crearPrompt: gl ? 'Crear o prompt' : 'Crear el prompt',
    pasos: gl
      ? {
          uso: ['Para que o vas usar?', 'Dálle un nome que che axude a atopalo e escolle a área.'],
          rol: ['Que papel debe adoptar a IA?', 'A IA responde mellor se sabe desde que punto de vista ten que traballar.'],
          tarea: ['Que ten que facer?', 'Comeza cun verbo e sé concreto: que queres obter?'],
          datos: ['Que contexto e que datos cambian cada vez?', 'O contexto axuda a IA a entender a situación. Os datos que cambian pediranse cada vez que uses o prompt.'],
          formato: ['Como queres a resposta?', 'Escolle a forma e a extensión. Así non terás que pedirllo cada vez.'],
        }
      : {
          uso: ['¿Para qué lo vas a usar?', 'Dale un nombre que te ayude a encontrarlo y elige el área.'],
          rol: ['¿Qué papel debe adoptar la IA?', 'La IA responde mejor si sabe desde qué punto de vista tiene que trabajar.'],
          tarea: ['¿Qué tiene que hacer?', 'Empieza con un verbo y sé concreto: ¿qué quieres obtener?'],
          datos: ['¿Qué contexto y qué datos cambian cada vez?', 'El contexto ayuda a la IA a entender la situación. Los datos que cambian se pedirán cada vez que uses el prompt.'],
          formato: ['¿Cómo quieres la respuesta?', 'Elige la forma y la extensión. Así no tendrás que pedírselo cada vez.'],
        },
    rolSugerencias: gl
      ? ['técnico de administración xeral', 'técnico de contratación pública', 'persoa de atención á cidadanía', 'técnico xurídico', 'especialista en linguaxe clara', 'técnico de recursos humanos']
      : ['técnico de administración general', 'técnico de contratación pública', 'persona de atención a la ciudadanía', 'técnico jurídico', 'especialista en lenguaje claro', 'técnico de recursos humanos'],
    rolEj: gl ? 'P. ex.: técnico de administración xeral cun estilo claro e próximo' : 'P. ej.: técnico de administración general con un estilo claro y cercano',
    tareaEj: gl
      ? 'P. ex.: Redacta unha resposta á consulta dunha persoa sobre como solicitar a axuda, explicando os pasos e os prazos.'
      : 'P. ej.: Redacta una respuesta a la consulta de una persona sobre cómo solicitar la ayuda, explicando los pasos y los plazos.',
    contextoEtiqueta: gl ? 'Contexto (opcional)' : 'Contexto (opcional)',
    contextoEj: gl ? 'P. ex.: As respostas envíanse por correo electrónico a persoas que non coñecen a normativa.' : 'P. ej.: Las respuestas se envían por correo electrónico a personas que no conocen la normativa.',
    datosEtiqueta: gl ? 'Datos que cambian cada vez' : 'Datos que cambian cada vez',
    datosEj: gl ? 'P. ex.: Consulta recibida' : 'P. ej.: Consulta recibida',
    anadir: gl ? 'Engadir' : 'Añadir',
    formaEtiqueta: gl ? 'Forma da resposta' : 'Forma de la respuesta',
    formas: gl
      ? ['un texto breve', 'unha lista de puntos', 'unha táboa', 'un correo electrónico', 'un informe con apartados']
      : ['un texto breve', 'una lista de puntos', 'una tabla', 'un correo electrónico', 'un informe con apartados'],
    extensionEtiqueta: gl ? 'Extensión máxima' : 'Extensión máxima',
    extensiones: gl ? ['sen límite', '100 palabras', '300 palabras', 'unha páxina'] : ['sin límite', '100 palabras', '300 palabras', 'una página'],
    noInventar: gl ? 'Pedir que non invente datos' : 'Pedir que no invente datos',
    noInventarAyuda: gl
      ? 'Engade unha instrución para que a IA marque con {REVISAR} o que non saiba, en lugar de inventalo.'
      : 'Añade una instrucción para que la IA marque con {REVISAR} lo que no sepa, en lugar de inventarlo.',
    asistenteResultado: gl ? 'Así quedará o prompt' : 'Así quedará el prompt',
    plantilla: gl
      ? { actua: 'Actúa como', datos: 'Datos', formato: 'Formato da resposta', extension: 'extensión máxima', noInventar: 'Usa só a información que che dou. Se falta algo, indícao con {REVISAR} en lugar de inventalo.' }
      : { actua: 'Actúa como', datos: 'Datos', formato: 'Formato de la respuesta', extension: 'extensión máxima', noInventar: 'Usa solo la información que te doy. Si falta algo, indícalo con {REVISAR} en lugar de inventarlo.' },

    // Importar
    importarTitulo: gl ? 'Importar prompts' : 'Importar prompts',
    elegirArchivo: gl ? 'Escoller arquivo' : 'Elegir archivo',
    formatosAdmitidos: gl
      ? 'Copia de seguranza desta aplicación (JSON) ou folla de cálculo (Excel) coas columnas Título e Texto e, se queres, Área, Etiquetas e Para que serve.'
      : 'Copia de seguridad de esta aplicación (JSON) u hoja de cálculo (Excel) con las columnas Título y Texto y, si quieres, Área, Etiquetas y Para qué sirve.',
    importarNota: gl ? 'Importar non borra nin cambia ningún dos teus prompts: só engade os novos.' : 'Importar no borra ni cambia ninguno de tus prompts: solo añade los nuevos.',
    seAnadiran: (num: number) => (gl ? `Engadiranse ${n(num, 'prompt novo', 'prompts novos')}.` : `Se añadirán ${n(num, 'prompt nuevo', 'prompts nuevos')}.`),
    yaTienes: (num: number) => (gl ? `Xa tes ${n(num, 'deles', 'deles')} (mesmo título e texto): omítense.` : `Ya tienes ${n(num, 'de ellos', 'de ellos')} (mismo título y texto): se omiten.`),
    noLeidos: (num: number) => (gl ? `Non se puideron ler ${n(num, 'elemento', 'elementos')} do arquivo.` : `No se han podido leer ${n(num, 'elemento', 'elementos')} del archivo.`),
    nadaQueImportar: gl ? 'Non hai nada novo que importar.' : 'No hay nada nuevo que importar.',
    confirmarImportar: (num: number) => (gl ? `Engadir ${n(num, 'prompt', 'prompts')}` : `Añadir ${n(num, 'prompt', 'prompts')}`),
    erroresImportar: {
      json: gl ? 'O arquivo non é un JSON válido.' : 'El archivo no es un JSON válido.',
      formato: gl ? 'O arquivo non é unha copia de seguranza do Almacén de Prompts.' : 'El archivo no es una copia de seguridad del Almacén de Prompts.',
      columnas: gl ? 'A folla debe ter na primeira fila as columnas «Título» e «Texto».' : 'La hoja debe tener en la primera fila las columnas «Título» y «Texto».',
      vacio: gl ? 'A folla está baleira.' : 'La hoja está vacía.',
      tipo: gl ? 'Ese tipo de arquivo non se admite. Usa JSON ou Excel (.xlsx).' : 'Ese tipo de archivo no se admite. Usa JSON o Excel (.xlsx).',
    } as Record<string, string>,

    // Compartido
    compartidoTitulo: gl ? 'Prompt compartido' : 'Prompt compartido',
    compartidoTexto: gl ? 'Alguén enviouche este prompt. Podes usalo agora ou gardalo nos teus prompts.' : 'Alguien te ha enviado este prompt. Puedes usarlo ahora o guardarlo en tus prompts.',
    compartidoInvalido: gl ? 'A ligazón está incompleta ou danada: non se pode ler o prompt.' : 'El enlace está incompleto o dañado: no se puede leer el prompt.',
    guardarEnMios: gl ? 'Gardar nos meus prompts' : 'Guardar en mis prompts',
    enlaceCopiado: gl ? 'Ligazón copiada. Quen a abra verá o prompt e poderá gardalo.' : 'Enlace copiado. Quien lo abra verá el prompt y podrá guardarlo.',
    enlaceLargo: (num: number) =>
      gl
        ? `Ligazón copiada, pero é longa (${num.toLocaleString('gl-ES')} caracteres) e algúns correos poden cortala. Se pasa, envía o prompt como arquivo (Descargar → JSON).`
        : `Enlace copiado, pero es largo (${num.toLocaleString('es-ES')} caracteres) y algunos correos pueden cortarlo. Si pasa, envía el prompt como archivo (Descargar → JSON).`,

    // Avisos
    guardado: gl ? 'Prompt gardado.' : 'Prompt guardado.',
    copiadoAMios: gl ? 'Copiado a «Os meus prompts». Xa podes adaptalo.' : 'Copiado a «Mis prompts». Ya puedes adaptarlo.',
    borrado: (titulo: string) => (gl ? `Borrouse «${titulo}».` : `Se ha borrado «${titulo}».`),
    deshacer: gl ? 'Desfacer' : 'Deshacer',
    importados: (num: number) => (gl ? `Engadíronse ${n(num, 'prompt', 'prompts')}.` : `Se han añadido ${n(num, 'prompt', 'prompts')}.`),
    noGuarda: gl
      ? 'O navegador non deixa gardar os cambios (espazo cheo ou navegación privada). Descarga unha copia de seguranza para non perdelos.'
      : 'El navegador no deja guardar los cambios (espacio lleno o navegación privada). Descarga una copia de seguridad para no perderlos.',
    noCopia: gl ? 'Non se puido copiar. Selecciona o texto e cópiao á man.' : 'No se ha podido copiar. Selecciona el texto y cópialo a mano.',
    errorDescarga: gl ? 'Non se puido xerar a descarga.' : 'No se ha podido generar la descarga.',

    pie: gl ? 'Almacén de Prompts · MencIA · Deputación de Lugo' : 'Almacén de Prompts · MencIA · Diputación de Lugo',
    privacidad: gl
      ? 'Os teus prompts e os datos que escribas gárdanse só neste navegador. Só se envían ao modelo de IA cando premes «Probar con IA» ou «Mellorar con IA».'
      : 'Tus prompts y los datos que escribas se guardan solo en este navegador. Solo se envían al modelo de IA cuando pulsas «Probar con IA» o «Mejorar con IA».',
    avisoApoyo: gl
      ? 'Os prompts son un punto de partida: revisa sempre o que responda a IA antes de usalo nun expediente.'
      : 'Los prompts son un punto de partida: revisa siempre lo que responda la IA antes de usarlo en un expediente.',
    version: (v: string) => (gl ? `Versión ${v}` : `Versión ${v}`),
  };
}

export type Textos = ReturnType<typeof textos>;

/** Contenido de la «Guía de uso», con el formato de la de la Calculadora LCSP. */
export function guia(idioma: Idioma) {
  const gl = idioma === 'gallego';
  return gl
    ? {
        recetas: {
          titulo: 'Consulta rápida: usar un prompt en tres pasos',
          puntos: [
            '1. Busca: escribe o que necesitas (por exemplo, «resumo» ou «contrato») ou escolle unha área.',
            '2. Usa: preme «Usar», cubre os datos que pide e mira o texto final á dereita.',
            '3. Copia: preme «Copiar» e pégao no chat da IA que uses (ChatGPT, Gemini, Claude, Copilot…).',
          ],
        },
        secciones: [
          {
            titulo: 'Se nunca escribiches un prompt',
            puntos: [
              'Un prompt é a instrución que lle das a unha IA. Canto máis clara, mellor a resposta.',
              'Comeza pola Biblioteca MencIA: son prompts revisados, listos para usar.',
              'Para crear o teu, usa «Novo prompt → Co asistente»: cinco preguntas e listo.',
              'A «Revisión rápida» do editor avisa do que adoita faltar: papel, contexto, tarefa e formato.',
            ],
          },
          {
            titulo: 'Para o uso diario',
            puntos: [
              'Marca coa estrela os que uses a miúdo: estarán en «Favoritos».',
              'En «Recentes» tes os últimos que copiaches ou probaches.',
              'Os datos que escribas lémbranse para a próxima vez (podes desactivalo).',
              'Ctrl+K leva directamente á caixa de busca.',
            ],
          },
          {
            titulo: 'Para crear e manter modelos',
            puntos: [
              'Escribe en Markdown e comproba o resultado en «Vista previa».',
              'Datos variables: [NOME], con valor por defecto [ÓRGANO|Pleno] ou con opcións [EXTENSIÓN|breve|longa].',
              '«Mellorar con IA» ensina a proposta xunto ao texto actual: ti decides se a aceptas.',
              'Cada vez que gardas, a versión anterior queda no historial e podes recuperala.',
            ],
          },
          {
            titulo: 'Compartir e gardar',
            puntos: [
              '«Compartir ligazón» copia unha ligazón co prompt dentro: quen a abra pode usalo ou gardalo.',
              'Descarga os teus prompts en JSON (copia de seguranza), Word, PDF ou Markdown.',
              'Importar só engade: nunca borra nin cambia os teus prompts. Admite copias en JSON e follas de Excel.',
              'Os teus prompts están só neste navegador: fai copia de seguranza de vez en cando.',
            ],
          },
          {
            titulo: 'Probar co modelo de IA',
            puntos: [
              'En «Configurar IA» escolle o provedor (Gemini, Claude, un servizo compatible con OpenAI ou un modelo local), pon a clave se a pide e escolle o modelo.',
              '«Probar con IA» envía o prompt xa cuberto e amosa a resposta aquí mesmo.',
              'Antes de enviar ou copiar, a app avisa se detecta DNI, IBAN, correos ou teléfonos.',
              'Revisa sempre a resposta: o marcado con {REVISAR} debe comprobalo unha persoa.',
            ],
          },
          {
            titulo: 'Protección de datos',
            puntos: [
              'Non hai contas nin servidor: nada do que escribes sae do navegador salvo cando o envías á IA.',
              'Non introduzas datos persoais en ferramentas de IA que non autorizase a túa organización.',
              'Substitúe nomes, DNI ou enderezos por datos ficticios ou xenéricos.',
            ],
          },
        ],
        glosario: {
          titulo: 'Glosario',
          puntos: [
            'Prompt: a instrución ou pregunta que se lle escribe a unha IA.',
            'Dato variable: a parte do prompt que cambia cada vez, entre corchetes e en maiúsculas.',
            'Papel (rol): o punto de vista desde o que debe responder a IA («Actúa como…»).',
            'Modelo: a IA concreta que responde (por exemplo, Gemini Flash ou Claude Opus).',
            'API Key: a clave persoal que permite á aplicación usar o modelo do provedor elixido.',
            'Markdown: forma sinxela de dar formato ao texto (# título, **negra**, - lista).',
          ],
        },
      }
    : {
        recetas: {
          titulo: 'Consulta rápida: usar un prompt en tres pasos',
          puntos: [
            '1. Busca: escribe lo que necesitas (por ejemplo, «resumen» o «contrato») o elige un área.',
            '2. Usa: pulsa «Usar», rellena los datos que pide y mira el texto final a la derecha.',
            '3. Copia: pulsa «Copiar» y pégalo en el chat de la IA que uses (ChatGPT, Gemini, Claude, Copilot…).',
          ],
        },
        secciones: [
          {
            titulo: 'Si nunca has escrito un prompt',
            puntos: [
              'Un prompt es la instrucción que le das a una IA. Cuanto más clara, mejor la respuesta.',
              'Empieza por la Biblioteca MencIA: son prompts revisados, listos para usar.',
              'Para crear el tuyo, usa «Nuevo prompt → Con el asistente»: cinco preguntas y listo.',
              'La «Revisión rápida» del editor avisa de lo que suele faltar: papel, contexto, tarea y formato.',
            ],
          },
          {
            titulo: 'Para el uso diario',
            puntos: [
              'Marca con la estrella los que uses a menudo: estarán en «Favoritos».',
              'En «Recientes» tienes los últimos que has copiado o probado.',
              'Los datos que escribas se recuerdan para la próxima vez (puedes desactivarlo).',
              'Ctrl+K lleva directamente a la caja de búsqueda.',
            ],
          },
          {
            titulo: 'Para crear y mantener plantillas',
            puntos: [
              'Escribe en Markdown y comprueba el resultado en «Vista previa».',
              'Datos variables: [NOMBRE], con valor por defecto [ÓRGANO|Pleno] o con opciones [EXTENSIÓN|breve|larga].',
              '«Mejorar con IA» enseña la propuesta junto al texto actual: tú decides si la aceptas.',
              'Cada vez que guardas, la versión anterior queda en el historial y puedes recuperarla.',
            ],
          },
          {
            titulo: 'Compartir y guardar',
            puntos: [
              '«Compartir enlace» copia un enlace con el prompt dentro: quien lo abra puede usarlo o guardarlo.',
              'Descarga tus prompts en JSON (copia de seguridad), Word, PDF o Markdown.',
              'Importar solo añade: nunca borra ni cambia tus prompts. Admite copias en JSON y hojas de Excel.',
              'Tus prompts están solo en este navegador: haz copia de seguridad de vez en cuando.',
            ],
          },
          {
            titulo: 'Probar con el modelo de IA',
            puntos: [
              'En «Configurar IA» elige el proveedor (Gemini, Claude, un servicio compatible con OpenAI o un modelo local), pon la clave si la pide y elige el modelo.',
              '«Probar con IA» envía el prompt ya rellenado y muestra la respuesta aquí mismo.',
              'Antes de enviar o copiar, la app avisa si detecta DNI, IBAN, correos o teléfonos.',
              'Revisa siempre la respuesta: lo marcado con {REVISAR} debe comprobarlo una persona.',
            ],
          },
          {
            titulo: 'Protección de datos',
            puntos: [
              'No hay cuentas ni servidor: nada de lo que escribes sale del navegador salvo cuando lo envías a la IA.',
              'No introduzcas datos personales en herramientas de IA que no haya autorizado tu organización.',
              'Sustituye nombres, DNI o direcciones por datos ficticios o genéricos.',
            ],
          },
        ],
        glosario: {
          titulo: 'Glosario',
          puntos: [
            'Prompt: la instrucción o pregunta que se le escribe a una IA.',
            'Dato variable: la parte del prompt que cambia cada vez, entre corchetes y en mayúsculas.',
            'Papel (rol): el punto de vista desde el que debe responder la IA («Actúa como…»).',
            'Modelo: la IA concreta que responde (por ejemplo, Gemini Flash o Claude Opus).',
            'API Key: la clave personal que permite a la aplicación usar el modelo del proveedor elegido.',
            'Markdown: forma sencilla de dar formato al texto (# título, **negrita**, - lista).',
          ],
        },
      };
}
