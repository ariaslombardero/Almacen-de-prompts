# Manual de usuario: Ágora de prompts (versión 2.0)

Este manual es para el personal de las administraciones públicas que usa la inteligencia artificial en su trabajo. Sirve para tres perfiles:

- **quien nunca ha escrito un prompt** y quiere empezar con algo que funcione;
- **el personal administrativo**, que repite las mismas tareas: resumir, responder consultas, redactar actas;
- **el personal técnico**, que crea y mantiene plantillas para su servicio y las comparte con el equipo.

La aplicación **ayuda a escribir buenas instrucciones** para la IA. **No sustituye a revisar lo que responde la IA**: la respuesta es un borrador, y la decisión es siempre de quien tramita.

No necesita usuario ni contraseña. La interfaz está en galego y castellano; el selector está arriba a la derecha y la aplicación recuerda el idioma elegido.

Los ejemplos de este manual (nombres, datos y textos) son inventados.

Si tiene prisa, empiece por el [apartado 10, «Recetas por tarea»](#10-recetas-por-tarea).

---

## 1. Qué es un prompt y por qué usar plantillas

Un **prompt** es la instrucción o la pregunta que se le escribe a una IA (ChatGPT, Gemini, Claude, Copilot…). La respuesta mejora mucho cuando el prompt dice cuatro cosas:

| Parte | Qué dice | Ejemplo |
|---|---|---|
| **Papel** | Desde qué punto de vista responde la IA | «Actúa como técnico de contratación pública.» |
| **Contexto** | La situación y para quién es el resultado | «La respuesta se enviará por correo a una persona que no conoce la normativa.» |
| **Tarea** | Qué tiene que hacer, empezando por un verbo | «Redacta una respuesta a la consulta…» |
| **Formato** | Cómo quiere la respuesta | «En tres párrafos breves, con los plazos en una lista.» |

Una **plantilla** es un prompt que se reutiliza. Lo que cambia cada vez (el texto que hay que resumir, el nombre del organismo, la fecha) va entre corchetes y en mayúsculas: son los **datos variables**. Al usar la plantilla, la aplicación los pide uno a uno y monta el texto final.

---

## 2. Cómo está organizada la pantalla

De arriba abajo:

- **Cabecera**: el logotipo de Arias Lombardero, el botón **Configurar IA** (con un punto verde si hay un modelo configurado y gris si no) y el idioma.
- **¿Qué hace esta aplicación?**: una frase que la explica y el botón **Guía de uso**, con la versión corta de este manual.
- **Colecciones**: cuatro pestañas con el número de prompts de cada una.
  - **Biblioteca de plantillas**: prompts revisados, listos para usar. No se pueden modificar, pero sí copiar a «Mis prompts» para adaptarlos.
  - **Mis prompts**: los que ha creado, copiado o importado.
  - **Favoritos**: los que ha marcado con la estrella.
  - **Recientes**: los últimos que ha copiado o probado.
- **Barra de acciones**: **Nuevo prompt**, **Importar** y **Descargar**, que descarga la colección que se está viendo.
- **Búsqueda**: la caja de texto, el área y el orden.
- **Tarjetas**: una por prompt, con su área, título, para qué sirve, etiquetas y cuántos datos pide.

Los botones **«?»** pequeños abren una explicación corta; se cierran al pulsar fuera o con Escape.

---

## 3. Buscar un prompt

- Escriba en la caja de búsqueda cualquier palabra del título, de «Para qué sirve», del texto o de las etiquetas. No hace falta poner tildes: «contratacion» encuentra «contratación».
- **Ctrl+K** o la tecla **/** llevan directamente a la caja de búsqueda.
- Pulse una etiqueta de una tarjeta (por ejemplo, **#contratación**) para buscar por ella.
- **Todas las áreas** filtra por área: Contratación pública, Recursos humanos, Jurídico / Normativa, etc.
- El orden puede ser **Más adecuados**, **Alfabético** o **Más usados**. En «Mis prompts», el primero se llama **Últimos cambios** y pone arriba los que ha modificado hace menos.
- **Quitar filtros** vacía la búsqueda y el área.

---

## 4. Usar un prompt

Pulse **Usar** en la tarjeta. Se abre una ventana con dos partes.

**A la izquierda, «Datos para rellenar».** Un campo por cada dato variable del prompt:

| Cómo está escrito en el prompt | Qué campo aparece |
|---|---|
| `[NOMBRE DEL ORGANISMO]` | Una línea de texto |
| `[ÓRGANO\|Pleno]` | Una línea de texto que ya trae «Pleno» escrito |
| `[EXTENSIÓN\|breve\|media\|larga]` | Una lista para elegir, con «Otro…» para escribir otra cosa |
| Un nombre con FECHA (p. ej. `[FECHA DE LA SESIÓN]`) | Una fecha, que se puede escribir o elegir en el calendario |
| Un nombre con TEXTO, DOCUMENTO, NOTAS… (p. ej. `[TEXTO DEL DOCUMENTO]`) | Un cuadro grande para pegar el texto |

**A la derecha, «Texto final».** El prompt tal como se va a copiar, con lo que ha escrito en verde y lo que falta en ámbar.

Al pulsar **Copiar**, el texto final pasa al portapapeles. Péguelo en el chat de la IA que use.

**Si falta algún dato**, la aplicación avisa («Falta 1 dato por rellenar») y lo copia entre corchetes, para que lo complete después.

**Recordar lo escrito en este navegador.** Si la casilla está marcada, la próxima vez que use un prompt con el mismo dato (por ejemplo, `[ORGANISMO]`), aparecerá ya rellenado. **Vaciar los campos** borra lo escrito. Lo que contenga datos personales no se recuerda nunca.

### Aviso de datos personales

Antes de copiar o de probar con la IA, la aplicación revisa el texto final y avisa si encuentra:

- un DNI o NIE con la letra de control correcta;
- un IBAN válido;
- una dirección de correo electrónico;
- un número de teléfono español.

El aviso dice qué ha encontrado. Puede corregir el texto, sustituir los datos por expresiones genéricas (por ejemplo, «la persona interesada» en lugar del nombre y el DNI, o «el correo de la persona interesada»), o seguir adelante con **Enviar igualmente** si su organización lo permite.

> No introduzca datos personales en herramientas de IA que no haya autorizado su organización. La detección es una ayuda: no encuentra nombres, direcciones postales ni otros datos que identifiquen a una persona.

---

## 5. Probar con la IA sin salir de la aplicación

Con un modelo configurado (apartado 8), el botón **Probar con IA** envía el texto final al modelo y muestra la respuesta debajo, según se va escribiendo. **Detener** la corta.

Con la respuesta puede:

- **Copiar la respuesta**;
- descargarla en **Word**, **PDF**, **Markdown** o **TXT**.

> Revise siempre la respuesta: la IA puede equivocarse o inventar datos. Lo marcado con **{REVISAR}** debe comprobarlo una persona.

Los prompts de la Biblioteca piden a la IA que marque así, entre llaves, lo que no sabe: **{REVISAR}**, **{DATO PENDIENTE}**, **{ARTÍCULO}** o **{REFERENCIA NORMATIVA}**. Las llaves sirven para que la aplicación no las confunda con datos que hay que rellenar.

---

## 6. Crear un prompt

**Nuevo prompt** ofrece dos caminos.

### Con el asistente (recomendado si empieza)

Cinco preguntas, una por pantalla:

1. **¿Para qué lo vas a usar?** Un título que le ayude a encontrarlo y el área.
2. **¿Qué papel debe adoptar la IA?** Puede elegir una sugerencia (técnico de contratación pública, persona de atención a la ciudadanía…) o escribir el suyo.
3. **¿Qué tiene que hacer?** La tarea, empezando por un verbo.
4. **¿Qué contexto y qué datos cambian cada vez?** El contexto es opcional. Cada dato que añada (por ejemplo, «Consulta recibida») se convertirá en `[CONSULTA RECIBIDA]` y se pedirá al usarlo.
5. **¿Cómo quieres la respuesta?** La forma (texto breve, lista, tabla, correo, informe con apartados), la extensión máxima y la casilla **Pedir que no invente datos**.

Debajo, **Así quedará el prompt** enseña el resultado. **Crear el prompt** lo abre en el editor para revisarlo y guardarlo.

### En blanco

Abre el editor vacío, para quien ya sabe lo que quiere escribir.

### El editor

- **Título**, **Para qué sirve**, **Área** y **Etiquetas** (escriba una y pulse Intro o coma).
- **Texto del prompt**, con dos pestañas: **Escribir** y **Vista previa**. El texto admite Markdown: `# título`, `**negrita**`, `- lista`.
- Bajo el texto, escriba el nombre de un dato (por ejemplo, «nombre del solicitante») y pulse **Insertar dato**: aparece `[NOMBRE DEL SOLICITANTE]` donde estaba el cursor.

A la derecha, cuatro paneles:

- **Datos que se pedirán al usarlo**: los datos variables que ha encontrado y el tipo de campo de cada uno (texto, texto largo, lista, fecha).
- **Revisión rápida**: cinco comprobaciones sobre lo que suele faltar (papel, contexto, tarea, formato y datos variables), con una puntuación de 0 a 5. No sustituyen a leer el prompt: uno puede estar bien sin cumplirlas todas.
- **Mejorar con IA** (con un modelo configurado): **Optimizar**, **Estructurar como plantilla**, **Revisar** y **Traducir** al otro idioma. La propuesta aparece junto al texto actual; **Usar la propuesta** la acepta y **Descartar** la olvida. Nada cambia sin que usted lo acepte.
- **Versiones**: cada vez que guarda un cambio en el título o el texto, la versión anterior queda aquí (las 10 últimas). **Recuperar** la vuelve a poner en el editor.

Si cierra el editor con cambios sin guardar, la aplicación pregunta antes de perderlos.

---

## 7. Copiar, compartir y organizar

En el menú **«…»** (Más acciones) de cada tarjeta:

- **Copiar a mis prompts**: hace una copia de un prompt de la Biblioteca para adaptarla. La copia indica «Adaptado de la Biblioteca de plantillas».
- **Editar**, **Duplicar** y **Borrar**, en los prompts de «Mis prompts». Después de borrar, el aviso inferior ofrece **Deshacer** durante unos segundos.
- **Compartir enlace**: copia un enlace que lleva el prompt dentro. Quien lo abra verá el prompt y podrá **Usar** o **Guardar en mis prompts**. No hace falta servidor ni cuenta. Si el prompt es muy largo, el enlace también lo es: la aplicación avisa, y entonces es mejor enviar el prompt como archivo (**Descargar → JSON**).
- **Descargar** el prompt en Word, PDF, Markdown o JSON.

La **estrella** de cada tarjeta lo añade o lo quita de **Favoritos**.

---

## 8. Configurar la IA

**Configurar IA**, en la cabecera, abre la configuración. Primero se elige el proveedor:

| Pestaña | Qué hay que poner |
|---|---|
| **Google Gemini** | La clave de Google AI Studio (https://aistudio.google.com/app/apikey), que tiene un nivel gratuito con límites de uso |
| **Claude (Anthropic)** | La clave de la consola de Anthropic (https://console.anthropic.com/settings/keys) |
| **Compatible con OpenAI** | El servicio (OpenAI, Mistral AI, OpenRouter, DeepSeek, Groq u otro con su URL) y su clave |
| **Modelo local** | El tipo de servidor (Ollama, llama.cpp o vLLM) y su URL; la clave, solo si la pide |

Después se elige el **modelo** de la lista que envía el propio proveedor, o se escribe su identificador con **Otro / escribir manualmente**. **Probar y guardar** comprueba la conexión antes de guardar.

La clave se guarda solo en este navegador y se borra al cerrar la pestaña, salvo que marque **Recordar la configuración en este equipo**. No marque esa casilla en un equipo compartido. Lo que prueba se envía directamente desde su navegador al proveedor elegido; con un modelo local, no sale a internet.

En el nivel gratuito de la API de Gemini, Google puede usar las peticiones para mejorar sus productos y someterlas a revisión humana.

Sin clave, la aplicación funciona igual para buscar, rellenar, copiar, crear y compartir prompts. Solo faltan **Probar con IA** y **Mejorar con IA**.

---

## 9. Sus datos: dónde se guardan, copias e importación

**Todo se guarda en este navegador.** No hay cuentas, base de datos ni servidor. Si borra los datos del navegador, usa otro equipo u otro navegador, sus prompts no estarán.

**Copia de seguridad.** En «Mis prompts», si hay cambios desde la última copia, un aviso ofrece **Descargar copia**: un archivo JSON con todos sus prompts. Guárdelo en su carpeta de trabajo de vez en cuando.

**Descargar una colección.** **Descargar** en la barra de acciones descarga la colección que está viendo (o solo los prompts que coinciden con la búsqueda):

| Formato | Para qué |
|---|---|
| **JSON** | Copia de seguridad, o pasar los prompts a otro navegador. Se puede volver a importar. |
| **Word** | Documentar, revisar o imprimir los prompts. |
| **PDF** | Compartir o archivar una versión que no se modifica. |
| **Markdown** | Pegarlos en un wiki, en un repositorio o en otra herramienta. |

El texto final de un prompt rellenado y la respuesta de la IA también se descargan en **TXT**.

**Importar.** **Importar** admite:

- una copia de seguridad de esta aplicación (JSON);
- una hoja de Excel (.xlsx) con las columnas **Título** y **Texto** en la primera fila y, si quiere, **Área**, **Etiquetas** (separadas por comas) y **Para qué sirve**.

Antes de añadir nada, la aplicación enseña qué prompts va a añadir y cuáles ya tiene (mismo título y texto), que se omiten. **Importar nunca borra ni cambia sus prompts: solo añade.**

---

## 10. Recetas por tarea

### Primera vez: resumir un documento (cualquier perfil)

1. En **Biblioteca de plantillas**, busque «resumir».
2. En **Resumir un documento administrativo**, pulse **Usar**.
3. Elija para quién es el resumen y su extensión, y pegue el texto del documento en el cuadro grande.
4. Si aparece el aviso de datos personales, sustituya los datos por otros genéricos.
5. Pulse **Copiar** y péguelo en el chat de la IA que use su organización.
6. Lea el resumen comparándolo con el documento: compruebe todo lo marcado con {REVISAR}.

### La consulta de cada día: responder a la ciudadanía (personal administrativo)

1. La primera vez, marque con la estrella **Responder a una consulta de la ciudadanía**.
2. Rellene el organismo y el canal. Con **Recordar lo escrito en este navegador** marcado, no tendrá que volver a escribirlos.
3. Cada día, abra **Favoritos**, pulse **Usar**, pegue la consulta y copie.

### Adaptar un prompt de la Biblioteca a su servicio (personal administrativo o técnico)

1. En la tarjeta, **«…» → Copiar a mis prompts**. Se abre el editor con la copia.
2. Cambie el título y añada lo propio de su servicio: el nombre de la unidad, la normativa que aplica, el tono de sus escritos.
3. Pulse **Guardar**. La copia queda en **Mis prompts** y el original de la Biblioteca no cambia.

### Crear una plantilla para el equipo (personal técnico)

1. **Nuevo prompt → Con el asistente**, o en blanco si ya sabe lo que quiere escribir.
2. Escriba los datos que cambian entre corchetes. Use opciones para limitar las respuestas: `[TIPO|obras|servicios|suministros]`.
3. Mire la **Revisión rápida** y, si tiene un modelo configurado, pruebe **Mejorar con IA → Estructurar como plantilla**. Acepte solo lo que mejore el texto.
4. Pruebe la plantilla con **Usar → Probar con IA** y datos inventados.
5. Guárdela y envíela al equipo con **Compartir enlace**, o descargue varias en JSON para que las importen.

### Pasar sus prompts a otro equipo o navegador

1. En **Mis prompts**, **Descargar → JSON**.
2. En el otro navegador, **Importar** y elija el archivo.
3. Revise la lista de lo que se va a añadir y pulse **Añadir N prompts**.

---

## 11. Preguntas frecuentes

**¿Puede el autor de la aplicación ver mis prompts?** No. Están solo en su navegador. Solo salen de él cuando los envía a la IA con **Probar con IA** o **Mejorar con IA**, o cuando comparte un enlace o un archivo.

**He cambiado de ordenador y no veo mis prompts.** Están en el navegador donde los creó. Descargue allí una copia JSON e impórtela en el nuevo (apartado 9).

**¿Por qué no puedo editar un prompt de la Biblioteca?** Para que todos tengan la misma versión revisada. Cópielo a «Mis prompts» y adapte la copia.

**¿Qué IA debo usar?** La que haya autorizado su organización. La aplicación prepara el texto para cualquier chat de IA; la prueba integrada usa el proveedor que configure (apartado 8).

**La IA ha respondido algo incorrecto.** Puede pasar con cualquier modelo. Revise siempre la respuesta y, si el error se repite, añada al prompt el contexto o la indicación que falta.

---

## 12. Glosario

- **Prompt**: la instrucción o pregunta que se le escribe a una IA.
- **Plantilla**: un prompt preparado para reutilizarlo, con datos variables.
- **Dato variable**: la parte del prompt que cambia cada vez, entre corchetes y en mayúsculas.
- **Papel (rol)**: el punto de vista desde el que debe responder la IA («Actúa como…»).
- **Modelo**: la IA concreta que responde (por ejemplo, Gemini Flash o Claude Opus).
- **API Key**: la clave personal que permite a la aplicación usar el modelo del proveedor elegido.
- **Markdown**: una forma sencilla de dar formato al texto (# título, \*\*negrita\*\*, - lista).
