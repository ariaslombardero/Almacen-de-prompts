// Markdown a HTML seguro para la vista previa y las respuestas de la IA.
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { resaltarHtml } from './variables';

export function aHtml(markdown: string, variables = false): string {
  const html = marked.parse(markdown, { async: false, gfm: true, breaks: true }) as string;
  const limpio = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
  return variables ? resaltarHtml(limpio) : limpio;
}
