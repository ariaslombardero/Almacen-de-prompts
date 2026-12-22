// Biblioteca de plantillas: prompts de ejemplo, revisados, que van con la aplicación. Cada uno en castellano y en gallego.
// Para añadir uno: copiar una entrada, darle un id nuevo que empiece por «biblioteca-» y escribir las dos versiones.
import { MARCA } from '../marca';
import type { Area, Idioma, Prompt } from '../lib/tipos';

interface Texto {
  titulo: string;
  descripcion: string;
  etiquetas: string[];
  texto: string;
}

interface Entrada {
  id: string;
  area: Area;
  es: Texto;
  gl: Texto;
}

const FECHA = '2026-12-14T00:00:00.000Z';

const ENTRADAS: Entrada[] = [
  {
    id: 'biblioteca-resumen-documento',
    area: 'general',
    es: {
      titulo: 'Resumir un documento administrativo',
      descripcion: 'Resumen fiel de un informe, resolución o expediente, con lo que hay que hacer y los plazos.',
      etiquetas: ['resumen', 'documentos'],
      texto: `Actúa como técnico de administración general con experiencia en la lectura de expedientes.

Resume el documento que copio al final para [DESTINATARIO|una persona que no conoce el expediente|el órgano que debe decidir|la ciudadanía].

El resumen debe tener:
1. Una frase inicial con el asunto del documento.
2. Los puntos clave, en viñetas.
3. Lo que hay que hacer, quién debe hacerlo y en qué plazo, si el documento lo dice.

Extensión máxima: [EXTENSIÓN|media página|una página|diez líneas].
Usa solo la información del documento. Si algo no está claro o falta, indícalo con {REVISAR} en lugar de suponerlo.

Documento:
[TEXTO DEL DOCUMENTO]`,
    },
    gl: {
      titulo: 'Resumir un documento administrativo',
      descripcion: 'Resumo fiel dun informe, resolución ou expediente, co que hai que facer e os prazos.',
      etiquetas: ['resumo', 'documentos'],
      texto: `Actúa como técnico de administración xeral con experiencia na lectura de expedientes.

Resume o documento que copio ao final para [DESTINATARIO|unha persoa que non coñece o expediente|o órgano que debe decidir|a cidadanía].

O resumo debe ter:
1. Unha frase inicial co asunto do documento.
2. Os puntos clave, en viñetas.
3. O que hai que facer, quen debe facelo e en que prazo, se o documento o di.

Extensión máxima: [EXTENSIÓN|media páxina|unha páxina|dez liñas].
Usa só a información do documento. Se algo non está claro ou falta, indícao con {REVISAR} en lugar de supoñelo.

Documento:
[TEXTO DO DOCUMENTO]`,
    },
  },
  {
    id: 'biblioteca-lenguaje-claro',
    area: 'ciudadania',
    es: {
      titulo: 'Reescribir un texto en lenguaje claro',
      descripcion: 'Convierte un texto administrativo en otro que cualquier persona entienda a la primera, sin perder el contenido.',
      etiquetas: ['lenguaje claro', 'ciudadanía'],
      texto: `Actúa como especialista en lenguaje claro en la Administración pública.

Reescribe el texto siguiente para que lo entienda a la primera [PÚBLICO|cualquier persona adulta|una persona mayor|una persona joven|una empresa pequeña].

Reglas:
- Frases cortas (máximo 25 palabras) y en voz activa.
- Dirígete a la persona de «usted».
- Sustituye los tecnicismos por palabras comunes; si un término legal es imprescindible, explícalo entre paréntesis.
- Pon primero lo que la persona tiene que hacer y el plazo.
- No cambies ni quites ningún dato, plazo, importe o requisito.

Después del texto, añade una lista con los términos que has sustituido y por qué.

Texto original:
[TEXTO ORIGINAL]`,
    },
    gl: {
      titulo: 'Reescribir un texto en linguaxe clara',
      descripcion: 'Converte un texto administrativo noutro que calquera persoa entenda á primeira, sen perder o contido.',
      etiquetas: ['linguaxe clara', 'cidadanía'],
      texto: `Actúa como especialista en linguaxe clara na Administración pública.

Reescribe o texto seguinte para que o entenda á primeira [PÚBLICO|calquera persoa adulta|unha persoa maior|unha persoa nova|unha empresa pequena].

Regras:
- Frases curtas (máximo 25 palabras) e en voz activa.
- Diríxete á persoa de «vostede».
- Substitúe os tecnicismos por palabras comúns; se un termo legal é imprescindible, explícao entre parénteses.
- Pon primeiro o que a persoa ten que facer e o prazo.
- Non cambies nin quites ningún dato, prazo, importe ou requisito.

Despois do texto, engade unha lista cos termos que substituíches e por que.

Texto orixinal:
[TEXTO ORIXINAL]`,
    },
  },
  {
    id: 'biblioteca-respuesta-consulta',
    area: 'ciudadania',
    es: {
      titulo: 'Responder a una consulta de la ciudadanía',
      descripcion: 'Borrador de respuesta amable, clara y completa a una pregunta recibida por correo, teléfono o sede.',
      etiquetas: ['atención ciudadana', 'correo'],
      texto: `Actúa como persona de atención a la ciudadanía de [ORGANISMO|${MARCA.organismo.castellano}].

Redacta una respuesta para enviar por [CANAL|correo electrónico|carta|la sede electrónica] a esta consulta:
[CONSULTA RECIBIDA]

Información que puedes usar para responder:
[INFORMACIÓN DISPONIBLE]

La respuesta debe:
- Empezar respondiendo directamente a la pregunta.
- Explicar los pasos que debe dar la persona, en una lista numerada, con plazos y documentos si los hay.
- Indicar dónde puede obtener más información o a quién dirigirse.
- Tener un tono cordial y profesional, en un máximo de 200 palabras.

No des información que no esté en el texto anterior. Si falta algo para responder bien, márcalo con {REVISAR}.`,
    },
    gl: {
      titulo: 'Responder a unha consulta da cidadanía',
      descripcion: 'Borrador de resposta amable, clara e completa a unha pregunta recibida por correo, teléfono ou sede.',
      etiquetas: ['atención cidadá', 'correo'],
      texto: `Actúa como persoa de atención á cidadanía de [ORGANISMO|${MARCA.organismo.gallego}].

Redacta unha resposta para enviar por [CANAL|correo electrónico|carta|a sede electrónica] a esta consulta:
[CONSULTA RECIBIDA]

Información que podes usar para responder:
[INFORMACIÓN DISPOÑIBLE]

A resposta debe:
- Comezar respondendo directamente á pregunta.
- Explicar os pasos que debe dar a persoa, nunha lista numerada, con prazos e documentos se os hai.
- Indicar onde pode obter máis información ou a quen dirixirse.
- Ter un ton cordial e profesional, nun máximo de 200 palabras.

Non deas información que non estea no texto anterior. Se falta algo para responder ben, márcao con {REVISAR}.`,
    },
  },
  {
    id: 'biblioteca-informe-tecnico',
    area: 'general',
    es: {
      titulo: 'Borrador de informe técnico',
      descripcion: 'Estructura y primera redacción de un informe a partir de los antecedentes y las conclusiones del técnico.',
      etiquetas: ['informes', 'redacción'],
      texto: `Actúa como técnico de la Administración local con experiencia en redactar informes para expedientes.

Redacta un borrador de informe técnico sobre: [ASUNTO].

Antecedentes (lo que ha pasado hasta ahora):
[ANTECEDENTES]

Conclusión a la que he llegado:
[CONCLUSIÓN DEL TÉCNICO]

Estructura del informe:
1. Objeto del informe.
2. Antecedentes.
3. Análisis, en párrafos breves.
4. Conclusión y propuesta, dirigida a [ÓRGANO|la Presidencia|la Junta de Gobierno|el Pleno|la jefatura del servicio].

Estilo administrativo, claro y sin adornos. No cites normas ni artículos concretos salvo que aparezcan en los antecedentes; donde haga falta una referencia normativa, escribe {REFERENCIA NORMATIVA} para que la complete yo.`,
    },
    gl: {
      titulo: 'Borrador de informe técnico',
      descripcion: 'Estrutura e primeira redacción dun informe a partir dos antecedentes e das conclusións do técnico.',
      etiquetas: ['informes', 'redacción'],
      texto: `Actúa como técnico da Administración local con experiencia en redactar informes para expedientes.

Redacta un borrador de informe técnico sobre: [ASUNTO].

Antecedentes (o que pasou ata agora):
[ANTECEDENTES]

Conclusión á que cheguei:
[CONCLUSIÓN DO TÉCNICO]

Estrutura do informe:
1. Obxecto do informe.
2. Antecedentes.
3. Análise, en parágrafos breves.
4. Conclusión e proposta, dirixida a [ÓRGANO|a Presidencia|a Xunta de Goberno|o Pleno|a xefatura do servizo].

Estilo administrativo, claro e sen adornos. Non cites normas nin artigos concretos salvo que aparezan nos antecedentes; onde faga falta unha referencia normativa, escribe {REFERENCIA NORMATIVA} para que a complete eu.`,
    },
  },
  {
    id: 'biblioteca-acta-reunion',
    area: 'general',
    es: {
      titulo: 'Acta o resumen de una reunión',
      descripcion: 'Pasa las notas tomadas en una reunión a un acta ordenada con acuerdos, responsables y plazos.',
      etiquetas: ['reuniones', 'actas'],
      texto: `Actúa como secretario o secretaria de una reunión de trabajo en la Administración.

Contexto: tomé las notas durante la reunión y pueden estar incompletas o desordenadas.

Con las notas que copio al final, redacta [DOCUMENTO|un acta|un resumen para enviar por correo].

Incluye:
- Fecha, asistentes y orden del día, si aparecen en las notas.
- Un apartado por cada punto tratado, con lo que se dijo en dos o tres frases.
- Una tabla final de acuerdos con tres columnas: acuerdo, responsable y plazo.

No añadas acuerdos, nombres ni fechas que no estén en las notas. Si un acuerdo no tiene responsable o plazo, escribe «sin asignar».

Notas de la reunión:
[NOTAS DE LA REUNIÓN]`,
    },
    gl: {
      titulo: 'Acta ou resumo dunha reunión',
      descripcion: 'Pasa as notas tomadas nunha reunión a unha acta ordenada con acordos, responsables e prazos.',
      etiquetas: ['reunións', 'actas'],
      texto: `Actúa como secretario ou secretaria dunha reunión de traballo na Administración.

Contexto: tomei as notas durante a reunión e poden estar incompletas ou desordenadas.

Coas notas que copio ao final, redacta [DOCUMENTO|unha acta|un resumo para enviar por correo].

Inclúe:
- Data, asistentes e orde do día, se aparecen nas notas.
- Un apartado por cada punto tratado, co que se dixo en dúas ou tres frases.
- Unha táboa final de acordos con tres columnas: acordo, responsable e prazo.

Non engadas acordos, nomes nin datas que non estean nas notas. Se un acordo non ten responsable ou prazo, escribe «sen asignar».

Notas da reunión:
[NOTAS DA REUNIÓN]`,
    },
  },
  {
    id: 'biblioteca-traducir',
    area: 'general',
    es: {
      titulo: 'Traducir un texto administrativo entre castellano y gallego',
      descripcion: 'Traducción con el vocabulario propio de la Administración y una lista de términos que conviene revisar.',
      etiquetas: ['traducción', 'gallego'],
      texto: `Actúa como traductor especializado en textos de la Administración pública en Galicia.

Contexto: el texto va dirigido a la ciudadanía o a otra Administración, así que debe sonar natural en el idioma de destino.

Traduce el texto siguiente al [IDIOMA DE DESTINO|gallego|castellano].

- En gallego, sigue la normativa de la Real Academia Galega y usa la terminología administrativa habitual.
- Mantén el formato (títulos, listas y tablas), los nombres propios, las cifras y las referencias a normas tal como están.
- No resumas ni añadas nada.

Al final, añade una lista breve con los términos cuya traducción conviene revisar y la alternativa que propones.

Texto:
[TEXTO A TRADUCIR]`,
    },
    gl: {
      titulo: 'Traducir un texto administrativo entre galego e castelán',
      descripcion: 'Tradución co vocabulario propio da Administración e unha lista de termos que convén revisar.',
      etiquetas: ['tradución', 'galego'],
      texto: `Actúa como tradutor especializado en textos da Administración pública en Galicia.

Contexto: o texto vai dirixido á cidadanía ou a outra Administración, así que debe soar natural no idioma de destino.

Traduce o texto seguinte ao [IDIOMA DE DESTINO|galego|castelán].

- En galego, segue a normativa da Real Academia Galega e usa a terminoloxía administrativa habitual.
- Mantén o formato (títulos, listas e táboas), os nomes propios, as cifras e as referencias a normas tal como están.
- Non resumas nin engadas nada.

Ao final, engade unha lista breve cos termos cuxa tradución convén revisar e a alternativa que propós.

Texto:
[TEXTO PARA TRADUCIR]`,
    },
  },
  {
    id: 'biblioteca-memoria-necesidad',
    area: 'contratacion',
    es: {
      titulo: 'Borrador de la memoria que justifica la necesidad de un contrato',
      descripcion: 'Primera redacción de la justificación de la necesidad y de las decisiones del expediente de contratación.',
      etiquetas: ['contratación', 'memoria', 'LCSP'],
      texto: `Actúa como técnico de contratación pública de una entidad local, conocedor de la Ley 9/2017, de Contratos del Sector Público.

Redacta un borrador de memoria justificativa para este contrato:
- Objeto: [OBJETO DEL CONTRATO]
- Tipo de contrato: [TIPO|servicios|suministro|obras]
- Necesidad que se quiere cubrir: [DESCRIPCIÓN DE LA NECESIDAD]
- Presupuesto estimado y duración: [PRESUPUESTO Y DURACIÓN]

Apartados:
1. Necesidad e idoneidad del contrato.
2. Insuficiencia de medios propios, si procede.
3. Justificación del procedimiento y de la división o no en lotes.
4. Criterios de solvencia y de adjudicación que se proponen, con su motivación.
5. Valor estimado y su cálculo, con los datos facilitados.

Lenguaje técnico y preciso. No inventes importes ni datos del expediente: donde falten, escribe {DATO PENDIENTE}. No cites artículos concretos de la ley si no estás seguro de su número; en ese caso, escribe {ARTÍCULO} para que lo compruebe.`,
    },
    gl: {
      titulo: 'Borrador da memoria que xustifica a necesidade dun contrato',
      descripcion: 'Primeira redacción da xustificación da necesidade e das decisións do expediente de contratación.',
      etiquetas: ['contratación', 'memoria', 'LCSP'],
      texto: `Actúa como técnico de contratación pública dunha entidade local, coñecedor da Lei 9/2017, de contratos do sector público.

Redacta un borrador de memoria xustificativa para este contrato:
- Obxecto: [OBXECTO DO CONTRATO]
- Tipo de contrato: [TIPO|servizos|subministración|obras]
- Necesidade que se quere cubrir: [DESCRICIÓN DA NECESIDADE]
- Orzamento estimado e duración: [ORZAMENTO E DURACIÓN]

Apartados:
1. Necesidade e idoneidade do contrato.
2. Insuficiencia de medios propios, se procede.
3. Xustificación do procedemento e da división ou non en lotes.
4. Criterios de solvencia e de adxudicación que se propoñen, coa súa motivación.
5. Valor estimado e o seu cálculo, cos datos facilitados.

Linguaxe técnica e precisa. Non inventes importes nin datos do expediente: onde falten, escribe {DATO PENDENTE}. Non cites artigos concretos da lei se non estás seguro do seu número; nese caso, escribe {ARTIGO} para que o comprobe.`,
    },
  },
  {
    id: 'biblioteca-revisar-pliego',
    area: 'contratacion',
    es: {
      titulo: 'Revisar la coherencia de un pliego',
      descripcion: 'Busca contradicciones, datos que no cuadran y cláusulas poco claras en un pliego antes de publicarlo.',
      etiquetas: ['contratación', 'pliegos', 'revisión'],
      texto: `Actúa como técnico de contratación que revisa un pliego antes de su publicación.

Revisa el texto del pliego que copio al final y detecta:
1. Contradicciones entre apartados (plazos, importes, criterios, solvencia).
2. Datos que no cuadran entre sí (por ejemplo, sumas de lotes o porcentajes).
3. Cláusulas ambiguas que puedan dar lugar a dudas o recursos.
4. Información que suele exigirse y que no aparece.

Presenta el resultado en una tabla con estas columnas: apartado, problema detectado, por qué es un problema y propuesta de redacción.
Ordena las filas de más a menos importante. No reescribas el pliego completo y no des por hecho nada que no esté en el texto.

Pliego:
[TEXTO DEL PLIEGO]`,
    },
    gl: {
      titulo: 'Revisar a coherencia dun prego',
      descripcion: 'Busca contradicións, datos que non cadran e cláusulas pouco claras nun prego antes de publicalo.',
      etiquetas: ['contratación', 'pregos', 'revisión'],
      texto: `Actúa como técnico de contratación que revisa un prego antes da súa publicación.

Revisa o texto do prego que copio ao final e detecta:
1. Contradicións entre apartados (prazos, importes, criterios, solvencia).
2. Datos que non cadran entre si (por exemplo, sumas de lotes ou porcentaxes).
3. Cláusulas ambiguas que poidan dar lugar a dúbidas ou recursos.
4. Información que adoita esixirse e que non aparece.

Presenta o resultado nunha táboa con estas columnas: apartado, problema detectado, por que é un problema e proposta de redacción.
Ordena as filas de máis a menos importante. Non reescribas o prego completo e non deas por feito nada que non estea no texto.

Prego:
[TEXTO DO PREGO]`,
    },
  },
  {
    id: 'biblioteca-preguntas-test',
    area: 'rrhh',
    es: {
      titulo: 'Preguntas tipo test a partir de un tema',
      descripcion: 'Preguntas de opción múltiple con la respuesta correcta y su justificación, para preparar o revisar un temario.',
      etiquetas: ['formación', 'oposiciones', 'test'],
      texto: `Actúa como persona experta en la elaboración de pruebas selectivas para la Administración pública.

Contexto: las preguntas servirán para preparar o repasar el temario de un proceso selectivo.

A partir del texto del tema que copio al final, elabora [NÚMERO DE PREGUNTAS|10|20|30] preguntas tipo test de dificultad [DIFICULTAD|media|alta|variada].

Preséntalas en una lista numerada. Cada pregunta debe tener:
- Cuatro opciones (a, b, c y d) y solo una correcta.
- Opciones incorrectas verosímiles, sin trampas de redacción.
- Debajo, la respuesta correcta y la frase del texto que la justifica.

Usa solo el contenido del tema. No hagas preguntas sobre datos que no aparezcan en él.

Texto del tema:
[TEXTO DEL TEMA]`,
    },
    gl: {
      titulo: 'Preguntas tipo test a partir dun tema',
      descripcion: 'Preguntas de opción múltiple coa resposta correcta e a súa xustificación, para preparar ou revisar un temario.',
      etiquetas: ['formación', 'oposicións', 'test'],
      texto: `Actúa como persoa experta na elaboración de probas selectivas para a Administración pública.

Contexto: as preguntas servirán para preparar ou repasar o temario dun proceso selectivo.

A partir do texto do tema que copio ao final, elabora [NÚMERO DE PREGUNTAS|10|20|30] preguntas tipo test de dificultade [DIFICULTADE|media|alta|variada].

Preséntaas nunha lista numerada. Cada pregunta debe ter:
- Catro opcións (a, b, c e d) e só unha correcta.
- Opcións incorrectas verosímiles, sen trampas de redacción.
- Debaixo, a resposta correcta e a frase do texto que a xustifica.

Usa só o contido do tema. Non fagas preguntas sobre datos que non aparezan nel.

Texto do tema:
[TEXTO DO TEMA]`,
    },
  },
  {
    id: 'biblioteca-comparar-normas',
    area: 'juridico',
    es: {
      titulo: 'Comparar dos versiones de una norma',
      descripcion: 'Tabla con lo que cambia entre dos redacciones de una ordenanza, unas bases o un artículo.',
      etiquetas: ['normativa', 'comparación'],
      texto: `Actúa como técnico jurídico de la Administración local.

Contexto: necesito saber qué cambia entre las dos redacciones para informar sobre ellas o para aplicarlas.

Compara las dos versiones de [NORMA|la ordenanza|las bases|el reglamento|el artículo] que copio a continuación.

Presenta el resultado en una tabla con estas columnas: apartado, redacción anterior, redacción nueva y efecto práctico del cambio.
Incluye solo los apartados que cambian. Al final, resume en tres viñetas los cambios más importantes.

No valores la legalidad de los cambios ni añadas normas que no aparezcan en los textos.

Versión anterior:
[TEXTO ANTERIOR]

Versión nueva:
[TEXTO NUEVO]`,
    },
    gl: {
      titulo: 'Comparar dúas versións dunha norma',
      descripcion: 'Táboa co que cambia entre dúas redaccións dunha ordenanza, unhas bases ou un artigo.',
      etiquetas: ['normativa', 'comparación'],
      texto: `Actúa como técnico xurídico da Administración local.

Contexto: preciso saber que cambia entre as dúas redaccións para informar sobre elas ou para aplicalas.

Compara as dúas versións de [NORMA|a ordenanza|as bases|o regulamento|o artigo] que copio a continuación.

Presenta o resultado nunha táboa con estas columnas: apartado, redacción anterior, redacción nova e efecto práctico do cambio.
Inclúe só os apartados que cambian. Ao final, resume en tres viñetas os cambios máis importantes.

Non valores a legalidade dos cambios nin engadas normas que non aparezan nos textos.

Versión anterior:
[TEXTO ANTERIOR]

Versión nova:
[TEXTO NOVO]`,
    },
  },
  {
    id: 'biblioteca-explicar-norma',
    area: 'juridico',
    es: {
      titulo: 'Explicar una norma o una resolución con palabras sencillas',
      descripcion: 'Qué dice, a quién afecta, qué hay que hacer y en qué plazo, sin tecnicismos.',
      etiquetas: ['normativa', 'lenguaje claro'],
      texto: `Actúa como técnico jurídico que explica normas a personas sin formación jurídica.

Explica el texto siguiente a [PÚBLICO|el personal de un servicio|una persona interesada|un cargo electo].

Responde a estas preguntas, cada una con un título breve:
1. ¿Qué dice, en dos frases?
2. ¿A quién afecta?
3. ¿Qué hay que hacer y en qué plazo?
4. ¿Qué pasa si no se hace?

Usa frases cortas y ejemplos sencillos. Si el texto no responde a alguna pregunta, dilo así en lugar de suponer la respuesta.

Texto:
[TEXTO DE LA NORMA]`,
    },
    gl: {
      titulo: 'Explicar unha norma ou unha resolución con palabras sinxelas',
      descripcion: 'Que di, a quen afecta, que hai que facer e en que prazo, sen tecnicismos.',
      etiquetas: ['normativa', 'linguaxe clara'],
      texto: `Actúa como técnico xurídico que explica normas a persoas sen formación xurídica.

Explica o texto seguinte a [PÚBLICO|o persoal dun servizo|unha persoa interesada|un cargo electo].

Responde a estas preguntas, cada unha cun título breve:
1. Que di, en dúas frases?
2. A quen afecta?
3. Que hai que facer e en que prazo?
4. Que pasa se non se fai?

Usa frases curtas e exemplos sinxelos. Se o texto non responde a algunha pregunta, dio así en lugar de supoñer a resposta.

Texto:
[TEXTO DA NORMA]`,
    },
  },
  {
    id: 'biblioteca-justificacion-subvencion',
    area: 'economia',
    es: {
      titulo: 'Lista de comprobación de la justificación de una subvención',
      descripcion: 'A partir de las bases, qué documentos y requisitos hay que comprobar en la cuenta justificativa.',
      etiquetas: ['subvenciones', 'justificación', 'intervención'],
      texto: `Actúa como técnico de intervención que revisa la justificación de subvenciones.

A partir de las bases de la convocatoria que copio al final, elabora una lista de comprobación para revisar la justificación presentada por [BENEFICIARIO|una entidad sin ánimo de lucro|un ayuntamiento|una empresa|una persona física].

Organiza la lista en apartados:
1. Plazo y forma de presentación.
2. Documentos que deben aportarse.
3. Gastos subvencionables y límites.
4. Requisitos de pago y de acreditación de los gastos.
5. Obligaciones de publicidad y otras obligaciones de la persona beneficiaria.

Cada punto debe poder marcarse como «cumple», «no cumple» o «no procede» e indicar entre paréntesis el apartado de las bases del que sale. No añadas requisitos que no estén en las bases.

Bases:
[TEXTO DE LAS BASES]`,
    },
    gl: {
      titulo: 'Lista de comprobación da xustificación dunha subvención',
      descripcion: 'A partir das bases, que documentos e requisitos hai que comprobar na conta xustificativa.',
      etiquetas: ['subvencións', 'xustificación', 'intervención'],
      texto: `Actúa como técnico de intervención que revisa a xustificación de subvencións.

A partir das bases da convocatoria que copio ao final, elabora unha lista de comprobación para revisar a xustificación presentada por [BENEFICIARIO|unha entidade sen ánimo de lucro|un concello|unha empresa|unha persoa física].

Organiza a lista en apartados:
1. Prazo e forma de presentación.
2. Documentos que deben achegarse.
3. Gastos subvencionables e límites.
4. Requisitos de pagamento e de acreditación dos gastos.
5. Obrigas de publicidade e outras obrigas da persoa beneficiaria.

Cada punto debe poder marcarse como «cumpre», «non cumpre» ou «non procede» e indicar entre parénteses o apartado das bases do que sae. Non engadas requisitos que non estean nas bases.

Bases:
[TEXTO DAS BASES]`,
    },
  },
  {
    id: 'biblioteca-alegaciones',
    area: 'urbanismo',
    es: {
      titulo: 'Agrupar y resumir alegaciones',
      descripcion: 'Ordena por temas las alegaciones presentadas en una información pública y resume lo que pide cada una.',
      etiquetas: ['alegaciones', 'información pública', 'urbanismo'],
      texto: `Actúa como técnico que tramita un periodo de información pública sobre [PROCEDIMIENTO|un instrumento de planeamiento|un proyecto|una ordenanza].

A partir de las alegaciones que copio al final:
1. Agrúpalas por temas y pon a cada tema un título breve.
2. Dentro de cada tema, resume en una o dos frases lo que pide cada alegación, citando su número o referencia.
3. Señala las alegaciones que piden lo mismo y las que se contradicen.

Termina con una tabla resumen con estas columnas: tema, número de alegaciones y referencias.

No valores si las alegaciones deben estimarse ni añadas argumentos. Para proteger los datos personales, identifica cada alegación solo por su número, no por el nombre de quien la presenta.

Alegaciones:
[TEXTO DE LAS ALEGACIONES]`,
    },
    gl: {
      titulo: 'Agrupar e resumir alegacións',
      descripcion: 'Ordena por temas as alegacións presentadas nunha información pública e resume o que pide cada unha.',
      etiquetas: ['alegacións', 'información pública', 'urbanismo'],
      texto: `Actúa como técnico que tramita un período de información pública sobre [PROCEDEMENTO|un instrumento de planeamento|un proxecto|unha ordenanza].

A partir das alegacións que copio ao final:
1. Agrúpaas por temas e pon a cada tema un título breve.
2. Dentro de cada tema, resume nunha ou dúas frases o que pide cada alegación, citando o seu número ou referencia.
3. Sinala as alegacións que piden o mesmo e as que se contradín.

Remata cunha táboa resumo con estas columnas: tema, número de alegacións e referencias.

Non valores se as alegacións deben estimarse nin engadas argumentos. Para protexer os datos persoais, identifica cada alegación só polo seu número, non polo nome de quen a presenta.

Alegacións:
[TEXTO DAS ALEGACIÓNS]`,
    },
  },
  {
    id: 'biblioteca-formula-excel',
    area: 'tic',
    es: {
      titulo: 'Crear o explicar una fórmula de hoja de cálculo',
      descripcion: 'La fórmula que necesitas para Excel o LibreOffice Calc, explicada paso a paso.',
      etiquetas: ['Excel', 'hojas de cálculo', 'ofimática'],
      texto: `Actúa como formador o formadora en ofimática para el personal de la Administración.

Trabajo con [PROGRAMA|Microsoft Excel|LibreOffice Calc] en [IDIOMA DEL PROGRAMA|castellano|gallego].

Lo que necesito: [QUÉ QUIERO CONSEGUIR]

Así están organizados mis datos (columnas, filas y un ejemplo de valores, sin datos personales reales):
[DESCRIPCIÓN DE LOS DATOS]

Responde con:
1. La fórmula lista para copiar, con los nombres de funciones en el idioma del programa.
2. Una explicación paso a paso de qué hace cada parte.
3. Un ejemplo con los valores que te he dado y el resultado que debería salir.
4. Los errores más habituales al usarla y cómo evitarlos.`,
    },
    gl: {
      titulo: 'Crear ou explicar unha fórmula de folla de cálculo',
      descripcion: 'A fórmula que precisas para Excel ou LibreOffice Calc, explicada paso a paso.',
      etiquetas: ['Excel', 'follas de cálculo', 'ofimática'],
      texto: `Actúa como formador ou formadora en ofimática para o persoal da Administración.

Traballo con [PROGRAMA|Microsoft Excel|LibreOffice Calc] en [IDIOMA DO PROGRAMA|castelán|galego].

O que preciso: [QUE QUERO CONSEGUIR]

Así están organizados os meus datos (columnas, filas e un exemplo de valores, sen datos persoais reais):
[DESCRICIÓN DOS DATOS]

Responde con:
1. A fórmula lista para copiar, cos nomes de funcións no idioma do programa.
2. Unha explicación paso a paso do que fai cada parte.
3. Un exemplo cos valores que che dei e o resultado que debería saír.
4. Os erros máis habituais ao usala e como evitalos.`,
    },
  },
];

/** La biblioteca de plantillas en el idioma de la interfaz. */
export function biblioteca(idioma: Idioma): Prompt[] {
  return ENTRADAS.map((e) => {
    const t = idioma === 'gallego' ? e.gl : e.es;
    return { id: e.id, titulo: t.titulo, descripcion: t.descripcion, texto: t.texto, area: e.area, etiquetas: t.etiquetas, creado: FECHA, actualizado: FECHA };
  });
}
