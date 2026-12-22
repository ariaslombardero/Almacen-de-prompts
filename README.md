# 🏛️ Ágora de prompts

<div align="center">

![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=for-the-badge&logo=tailwindcss)
![IA](https://img.shields.io/badge/IA-opcional-8E75B2?style=for-the-badge)
![Vitest](https://img.shields.io/badge/Vitest-pruebas-6E9F18?style=for-the-badge&logo=vitest)
![Versión](https://img.shields.io/badge/Versión-2.0-1D4ED8?style=for-the-badge)
![Estado](https://img.shields.io/badge/Estado-Activo-success?style=for-the-badge)
[![Licencia](https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge)](./LICENSE)

**Biblioteca de prompts para la Administración Pública. Usa la inteligencia artificial con plantillas revisadas, datos que se rellenan en formularios, aviso de datos personales y descargas en Word, PDF, Markdown, TXT y JSON.**

<br/>

### [🚀 Abrir la aplicación](https://agora-prompts.vercel.app) · [▶️ Ver el vídeo de presentación](https://vimeo.com/1257288903)

<br/>

<a href="https://vimeo.com/1257288903"><img src="./docs/capturas/demo.webp" alt="Demostración con datos inventados: se rellena la plantilla para responder a una consulta y cada dato ocupa su sitio en el texto final" width="100%" /></a>

<img src="./docs/capturas/inicio.png" alt="Ágora de prompts al iniciarse: las colecciones, la búsqueda y las tarjetas de la Biblioteca de plantillas" width="100%" />

<br/>

[🎯 Qué es](#-qué-es-ágora-de-prompts) · [📌 Características](#-características) · [📚 Biblioteca](#-la-biblioteca-de-plantillas) · [🧩 Datos variables](#-cómo-se-escriben-los-datos-variables) · [🤖 IA](#-la-ia-dentro-de-la-aplicación) · [🏗️ Arquitectura](#️-arquitectura) · [⚡ Instalación](#-instalación-y-puesta-en-marcha) · [📄 Uso](#-uso) · [📜 Licencia](#-licencia)

</div>

---

> **Nota:** Este proyecto demuestra la viabilidad de crear herramientas de productividad avanzadas utilizando metodologías de **Vibe Coding** (Inteligencia Artificial Generativa), acelerando radicalmente el ciclo de desarrollo desde la idea al despliegue.

---

## 🎯 ¿Qué es Ágora de prompts?

**Ágora de prompts** es una aplicación web para buscar, rellenar, crear y compartir prompts (las instrucciones que se escriben a una IA como ChatGPT, Gemini, Claude o Copilot) pensados para el trabajo de la Administración. Incluye la **Biblioteca de plantillas**, con 14 plantillas revisadas en galego y castellano. Cada plantilla pide sus datos variables en un formulario, avisa si el texto lleva datos personales y genera el prompt listo para copiar. Con un modelo de IA configurado, también permite probarlo y mejorarlo sin salir de la aplicación. Los prompts se descargan en Word, PDF, Markdown, TXT y JSON.

Está pensada para tres perfiles: quien nunca ha escrito un prompt, el personal administrativo que repite las mismas tareas y el personal técnico que crea plantillas para su servicio.

**Nota sobre el uso:** Esta aplicación está pensada como un apoyo para facilitar la labor del personal técnico y administrativo. No pretende sustituir el criterio técnico, la supervisión ni la capacidad de decisión del personal especializado. Lo que responde la IA es un borrador que siempre debe revisar una persona.

> 🏛️ **Versión para la Administración.** Esta es la versión personal y pública. Existe una adaptación para [**MencIA**](https://mencia.deputacionlugo.org/), la estrategia de IA de la Diputación de Lugo, que se mantiene por separado. Esta demo no es un servicio oficial de ninguna entidad.

> [!NOTE]
> **Privacidad:** la aplicación no tiene cuentas, base de datos ni servidor propio. Los prompts, los datos rellenados y la clave de la IA se guardan solo en el navegador. Solo sale algo de él cuando el usuario lo envía a la IA con «Probar con IA» o «Mejorar con IA» (directamente al proveedor elegido), o cuando comparte un enlace o un archivo.

---

## 📌 Características

- 📚 **Biblioteca de plantillas** — 14 plantillas revisadas para tareas habituales: resumir, lenguaje claro, consultas de la ciudadanía, informes, actas, contratación, normativa, subvenciones, alegaciones u hojas de cálculo. No se modifican, pero se copian a «Mis prompts» con un clic para adaptarlas.
- 🗂️ **Cuatro colecciones** — **Biblioteca de plantillas**, **Mis prompts**, **Favoritos** (con la estrella) y **Recientes** (los últimos copiados o probados), cada una con su número de prompts.
- 🔎 **Búsqueda sin tildes** — Por título, «Para qué sirve», texto o etiqueta, con filtro por área y orden por adecuación, alfabético o más usados. **Ctrl+K** o **/** llevan a la caja de búsqueda.
- 📝 **Datos en un formulario** — Cada dato variable del prompt es un campo: texto corto o largo, lista de opciones (con «Otro…») o fecha. El texto final se ve a la vez, con lo rellenado en verde y lo pendiente en ámbar. Lo escrito se puede recordar para la próxima vez.
- 🛡️ **Aviso de datos personales** — Antes de copiar o enviar a la IA, avisa si el texto lleva un DNI o NIE con letra correcta, un IBAN válido, un correo electrónico o un teléfono español. Lo que contiene datos personales no se recuerda nunca.
- 🧭 **Asistente para crear prompts** — Cinco preguntas (para qué, papel, tarea, contexto y datos, formato) y el prompt queda montado, con la instrucción de no inventar datos si se marca.
- ✍️ **Editor** — Markdown con vista previa, inserción de datos variables, la lista de datos que se pedirán y una **Revisión rápida** de cinco comprobaciones: papel, contexto, tarea, formato y datos variables.
- 🤖 **Probar y mejorar con IA (opcional)** — **Probar con IA** envía el prompt rellenado y muestra la respuesta según se escribe. **Mejorar con IA** propone **Optimizar**, **Estructurar como plantilla**, **Revisar** o **Traducir**, junto al texto actual: nada cambia si no se acepta.
- 🕘 **Versiones** — Al guardar un cambio de título o texto, la versión anterior queda en el historial del prompt (las 10 últimas) y se puede recuperar.
- 🔗 **Compartir por enlace** — El enlace lleva el prompt dentro, comprimido: quien lo abre lo ve y puede usarlo o guardarlo, sin servidor ni cuenta.
- 📥 **Importar sin borrar** — Copias de seguridad en JSON y hojas de Excel con las columnas Título y Texto. Primero enseña qué va a añadir; los duplicados se omiten y nunca se borra ni cambia nada.
- 📑 **Descargas** — Un prompt o una colección en Word, PDF, Markdown o JSON, con el diseño de la aplicación; el texto rellenado y la respuesta de la IA, también en TXT. En «Mis prompts», un aviso recuerda descargar una copia de seguridad cuando hay cambios.
- 📘 **Guía de uso** — Consulta rápida en tres pasos y una sección para cada perfil. La versión larga está en [docs/MANUAL_USUARIO.md](docs/MANUAL_USUARIO.md).
- 🌐 **Galego y castellano**, en la interfaz y en la Biblioteca.

---

## 📚 La Biblioteca de plantillas

| Área | Prompts |
|---|---|
| General / Administrativo | Resumir un documento administrativo · Borrador de informe técnico · Acta o resumen de una reunión · Traducir un texto administrativo entre castellano y gallego |
| Atención a la ciudadanía | Reescribir un texto en lenguaje claro · Responder a una consulta de la ciudadanía |
| Contratación pública | Borrador de la memoria que justifica la necesidad de un contrato · Revisar la coherencia de un pliego |
| Recursos humanos | Preguntas tipo test a partir de un tema |
| Jurídico / Normativa | Comparar dos versiones de una norma · Explicar una norma o una resolución con palabras sencillas |
| Intervención / Tesorería | Lista de comprobación de la justificación de una subvención |
| Urbanismo / Medio ambiente | Agrupar y resumir alegaciones |
| Informática / Tecnología | Crear o explicar una fórmula de hoja de cálculo |

Todas indican el papel, el contexto, la tarea y el formato, y piden a la IA que no invente: lo que no sepa lo marca entre llaves, con **{REVISAR}**, **{DATO PENDIENTE}**, **{ARTÍCULO}** o **{REFERENCIA NORMATIVA}**, para que lo compruebe una persona. Las pruebas automáticas verifican que cada plantilla pasa la Revisión rápida, pide los mismos datos en los dos idiomas y no contiene datos personales.

Las plantillas están en [`src/datos/biblioteca.ts`](./src/datos/biblioteca.ts).

---

## 🧩 Cómo se escriben los datos variables

Lo que cambia cada vez va **entre corchetes y en mayúsculas**:

| En el prompt | Campo que aparece al usarlo |
|---|---|
| `[NOMBRE DEL ORGANISMO]` | Texto de una línea |
| `[ÓRGANO\|Pleno]` | Texto con valor por defecto («Pleno») |
| `[EXTENSIÓN\|breve\|media\|larga]` | Lista de opciones, con «Otro…» |
| `[FECHA DE LA SESIÓN]` (el nombre contiene FECHA) | Fecha |
| `[TEXTO DEL DOCUMENTO]` (TEXTO, DOCUMENTO, NOTAS…) | Cuadro de texto grande |

No se toman como datos los corchetes en minúsculas, los números (`[1]`), los enlaces de Markdown ni lo que va entre llaves. Así, una plantilla puede pedir a la IA que escriba `{REVISAR}` sin que la aplicación lo pida como dato.

Las reglas están en [`src/lib/variables.ts`](./src/lib/variables.ts), y las comprobaciones de la Revisión rápida y de datos personales, en [`src/lib/revision.ts`](./src/lib/revision.ts).

---

## 🤖 La IA dentro de la aplicación

La IA es **opcional**: sin ella, la aplicación busca, rellena, copia, crea, comparte y descarga prompts igual. Para probar y mejorar prompts aquí mismo se elige un proveedor en **Configurar IA**. Son los mismos que los del Analizador de ayudas y subvenciones:

| Proveedor | Qué hace falta |
|---|---|
| **Google Gemini** | Clave de [Google AI Studio](https://aistudio.google.com/app/apikey) (tiene nivel gratuito con límites de uso) |
| **Claude (Anthropic)** | Clave de la [consola de Anthropic](https://console.anthropic.com/settings/keys) |
| **Compatible con OpenAI** | OpenAI, Mistral AI (UE), OpenRouter, DeepSeek, Groq u otro servicio con URL propia, y su clave |
| **Modelo local** | Ollama, llama.cpp o vLLM, en el equipo o en un servidor de la organización: los textos no salen a internet |

- La lista de modelos se pide al propio proveedor; también se puede escribir el identificador a mano.
- La conexión se prueba antes de guardar la configuración.
- La clave se guarda solo en el navegador: hasta cerrar la pestaña, o en el equipo si se marca **Recordar**.
- Las peticiones van **directamente del navegador al proveedor**: la aplicación no tiene servidor intermedio. Algunos servicios compatibles con OpenAI no admiten peticiones desde el navegador.
- Ollama debe admitir peticiones del navegador (variable `OLLAMA_ORIGINS`).
- Las respuestas llegan según se generan y se pueden detener.
- Las bibliotecas de Gemini y Claude, y las de Word, PDF y Excel, se descargan solo la primera vez que se usan, para que la aplicación abra rápido.

---

## 🏗️ Arquitectura

```
agora-de-prompts/
├── public/                     # Favicon, logotipo y robots.txt
├── docs/
│   ├── MANUAL_USUARIO.md       # Manual completo, con recetas por perfil
│   └── capturas/               # Capturas del README (datos inventados)
└── src/
    ├── marca/                  # Logotipo, colores, pie y textos de identidad
    ├── App.tsx                 # Cabecera, bienvenida, colecciones, búsqueda, tarjetas, descargas y pie
    ├── main.tsx                # Arranque
    ├── datos/biblioteca.ts     # Biblioteca de plantillas en galego y castellano
    ├── components/
    │   ├── TarjetaPrompt.tsx   # Tarjeta con favorito, etiquetas y menú de acciones
    │   ├── UsarPrompt.tsx      # Formulario de datos, texto final, aviso de datos personales y prueba con IA
    │   ├── EditorPrompt.tsx    # Editor, Revisión rápida, Mejorar con IA y versiones
    │   ├── Asistente.tsx       # Asistente de cinco pasos
    │   ├── Importar.tsx        # Importación con vista previa
    │   ├── ConfiguracionIa.tsx # Configurar IA: proveedor, clave y modelo
    │   ├── GuiaUso.tsx · Menu.tsx · MenuDescargar.tsx
    │   └── Segmentado.tsx · Ventana.tsx · Ayuda.tsx
    └── lib/
        ├── tipos.ts · almacen.ts       # Tipos y guardado en el navegador
        ├── variables.ts                # Datos variables: detección, tipos y relleno
        ├── revision.ts                 # Revisión rápida y detección de datos personales
        ├── intercambio.ts              # JSON, Excel y Markdown
        ├── compartir.ts                # Enlaces con el prompt comprimido
        ├── ia.ts                       # Instrucciones de «Mejorar con IA» y «Probar con IA», y mensajes de error
        ├── ia/                         # Conectores: proveedores, peticiones, lista de modelos y configuración
        ├── markdown.ts                 # Vista previa segura del Markdown
        ├── pdfExporter.ts · docxExporter.ts · marca.ts   # Documentos con el diseño de la aplicación
        ├── i18n.ts · version.ts · utils.ts
        └── logica.test.ts              # Pruebas
```

---

## 🛠️ Stack tecnológico

| Tecnología | Uso |
|---|---|
| React 19 + TypeScript 5 | Interfaz |
| Vite 6 | Desarrollo y compilación |
| Tailwind CSS 4 | Estilos |
| Radix UI Dialog · lucide-react | Ventanas e iconos |
| @anthropic-ai/sdk · @google/genai | Claude y Gemini, para probar y mejorar prompts (opcional) |
| marked · DOMPurify | Vista previa del Markdown, sin código peligroso |
| jsPDF · docx | Descargas en PDF y Word |
| read-excel-file | Importar desde Excel |
| Vitest | Pruebas de los datos variables, la revisión, la importación, los enlaces y la Biblioteca |

---

## ⚡ Instalación y puesta en marcha

### Prerrequisitos

- Node.js 20 o superior
- npm 10 o superior

### Pasos

```bash
git clone https://github.com/ariaslombardero/Almacen-de-prompts.git
cd Almacen-de-prompts
npm install
npm run dev        # http://127.0.0.1:3006
```

Otros comandos:

```bash
npm test           # pruebas
npm run build      # versión de producción en dist/
```

No hace falta ninguna variable de entorno: la clave de la IA la pone cada usuario en su navegador.

### Despliegue en Vercel

Es una aplicación Vite estática: Vercel la detecta sin configuración adicional (`npm run build`, carpeta `dist`). `vercel.json` solo añade cabeceras de seguridad.

---

## 📄 Uso

1. **Buscar.** Escriba lo que necesita («resumen», «contrato») o elija un área.
2. **Usar.** Pulse **Usar** y rellene los datos que pide; el texto final se ve a la derecha.
3. **Copiar.** Pulse **Copiar** y péguelo en el chat de la IA que use su organización. Con un modelo configurado, **Probar con IA** muestra la respuesta aquí mismo.
4. **Revisar.** Compruebe la respuesta, sobre todo lo marcado con {REVISAR}.

<table>
<tr>
<td width="50%"><img src="./docs/capturas/usar.png" alt="Ventana Usar: los datos de una consulta de la ciudadanía a la izquierda y el texto final a la derecha, con lo rellenado en verde" /><br/><sub><b>Usar un prompt</b>: cada dato es un campo y el texto final se ve a la vez.</sub></td>
<td width="50%"><img src="./docs/capturas/asistente.png" alt="Último paso del asistente: forma y extensión de la respuesta y el prompt montado" /><br/><sub><b>Asistente</b>: cinco preguntas y el prompt queda montado.</sub></td>
</tr>
<tr>
<td width="50%"><img src="./docs/capturas/editor.png" alt="Editor con los datos que se pedirán, la Revisión rápida 5 de 5 y las acciones de Mejorar con IA" /><br/><sub><b>Editor</b>: datos que se pedirán, Revisión rápida y Mejorar con IA.</sub></td>
<td width="50%"><img src="./docs/capturas/guia.png" alt="Guía de uso con la consulta rápida en tres pasos y una sección para cada perfil" /><br/><sub><b>Guía de uso</b>: la consulta rápida y una sección para cada perfil.</sub></td>
</tr>
</table>

En las capturas, los datos son inventados.

La guía de la propia aplicación y el [manual de usuario](./docs/MANUAL_USUARIO.md) lo explican con ejemplos.

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Si tiene un prompt que funcione bien en su servicio y pueda servir a otros, o encuentra un error, abra un *Issue* o envíe un *Pull Request*. No incluya datos personales ni documentos reales en los ejemplos.

---

## 👨‍💻 Autor

**Jose Antonio Arias Lombardero**
*Experto en Inteligencia Artificial aplicada al sector público, innovación, contratación y fondos europeos.*

Esta aplicación forma parte de un portfolio de soluciones tecnológicas conceptualizadas, desarrolladas y desplegadas en entornos cloud para su aplicación en el sector público. Mi objetivo es demostrar cómo el uso estratégico de modelos avanzados de IA (Vibe Coding) puede escalar radicalmente la digitalización, la operatividad y la alfabetización tecnológica de la Administración.

🔗 [Consulta mi portfolio completo de aplicaciones y trayectoria profesional](https://ariaslombardero.es/)

---

## 📜 Licencia

El código está bajo la Licencia **MIT**. Consulta el archivo [LICENSE](./LICENSE).
