import { describe, expect, it } from 'vitest';
import { codificar, decodificar } from './compartir';
import { areaDe, leerFilas, leerJson, planificar, aJson } from './intercambio';
import { calidad, datosPersonales, esDniValido, esIbanValido, normalizar } from './revision';
import { biblioteca } from '../datos/biblioteca';
import type { Prompt } from './tipos';
import { fechaATexto, rellenar, resaltarHtml, sinRellenar, textoAFecha, trozos, variables } from './variables';

const prompt = (o: Partial<Prompt>): Prompt => ({
  id: 'a',
  titulo: 'Título',
  descripcion: '',
  texto: 'Texto',
  area: 'general',
  etiquetas: [],
  creado: '2026-01-01T00:00:00.000Z',
  actualizado: '2026-01-01T00:00:00.000Z',
  ...o,
});

describe('variables', () => {
  it('reconoce solo palabras en mayúsculas', () => {
    const v = variables('Hola [NOMBRE], ver nota [1], casilla [ ], [aquí], enlace [WEB](https://x.es) y [FECHA DE INICIO].');
    expect(v.map((x) => x.nombre)).toEqual(['NOMBRE', 'FECHA DE INICIO']);
  });

  it('distingue valor por defecto y lista de opciones', () => {
    const [organo, extension] = variables('[ÓRGANO|Junta de Gobierno] y [EXTENSIÓN|una página|media página]');
    expect(organo).toMatchObject({ tipo: 'corto', porDefecto: 'Junta de Gobierno', opciones: ['Junta de Gobierno'] });
    expect(extension).toMatchObject({ tipo: 'lista', porDefecto: 'una página', opciones: ['una página', 'media página'] });
  });

  it('deduce el tipo por el nombre', () => {
    const tipos = Object.fromEntries(variables('[FECHA] [DATA DE ENTRADA] [TEXTO DO DOCUMENTO] [NOMBRE]').map((v) => [v.nombre, v.tipo]));
    expect(tipos).toEqual({ FECHA: 'fecha', 'DATA DE ENTRADA': 'fecha', 'TEXTO DO DOCUMENTO': 'largo', NOMBRE: 'corto' });
  });

  it('una variable repetida se pide una vez y se rellena en todos los sitios', () => {
    const texto = '[NOMBRE] dice hola. Adiós, [NOMBRE].';
    expect(variables(texto)).toHaveLength(1);
    expect(rellenar(texto, { NOMBRE: 'Ana' })).toBe('Ana dice hola. Adiós, Ana.');
  });

  it('rellena sin interpretar $ en los valores', () => {
    expect(rellenar('Importe: [IMPORTE]', { IMPORTE: '$& 1.000 $1' })).toBe('Importe: $& 1.000 $1');
  });

  it('deja las que faltan como [NOMBRE], sin las opciones', () => {
    const texto = 'Para [ÓRGANO|Pleno|Junta] sobre [ASUNTO]';
    expect(rellenar(texto, { ASUNTO: 'obras' })).toBe('Para [ÓRGANO] sobre obras');
    expect(sinRellenar(texto, { ASUNTO: 'obras' })).toEqual(['ÓRGANO']);
  });

  it('parte el texto en trozos', () => {
    expect(trozos('a [X] b', { X: '1' })).toEqual([{ texto: 'a ' }, { variable: 'X', valor: '1' }, { texto: ' b' }]);
  });

  it('marca las variables en el HTML', () => {
    expect(resaltarHtml('<p>Hola [NOMBRE]</p>')).toBe('<p>Hola <mark class="variable">[NOMBRE]</mark></p>');
  });

  it('convierte fechas', () => {
    expect(fechaATexto('2026-12-14')).toBe('14/12/2026');
    expect(textoAFecha('14/12/2026')).toBe('2026-12-14');
    expect(textoAFecha('mañana')).toBe('');
  });
});

describe('revisión', () => {
  it('valida DNI, NIE e IBAN de prueba', () => {
    expect(esDniValido('12345678Z')).toBe(true);
    expect(esDniValido('12.345.678-Z')).toBe(true);
    expect(esDniValido('12345678A')).toBe(false);
    expect(esDniValido('X1234567L')).toBe(true);
    expect(esIbanValido('ES91 2100 0418 4502 0005 1332')).toBe(true);
    expect(esIbanValido('ES91 2100 0418 4502 0005 1333')).toBe(false);
  });

  it('detecta datos personales y no confunde números de expediente', () => {
    const datos = datosPersonales('DNI 12345678Z, cuenta ES91 2100 0418 4502 0005 1332, correo ana@example.org, tel. 600 123 456. Expediente 2026/12345.');
    expect(datos.map((d) => d.tipo)).toEqual(['dni', 'iban', 'correo', 'telefono']);
    expect(datosPersonales('Expediente 2026/12345, importe 12.345.678 euros')).toEqual([]);
  });

  it('valora la calidad', () => {
    const bueno = 'Actúa como técnico de contratación. Contexto: [ANTECEDENTES]. Redacta un informe en formato de lista con un máximo de 300 palabras.';
    expect(calidad(bueno, 1).total).toBe(5);
    expect(calidad('Hola', 0).total).toBe(0);
  });

  it('busca sin tildes', () => {
    expect(normalizar('Contratación PÚBLICA')).toBe('contratacion publica');
  });
});

describe('intercambio', () => {
  it('lee su propia copia de seguridad', () => {
    const r = leerJson(aJson([prompt({ id: 'b', versiones: [{ fecha: 'f', titulo: 't', texto: 'x' }] })]));
    expect(r.prompts[0].versiones).toHaveLength(1);
  });

  it('rechaza archivos que no son copias', () => {
    expect(() => leerJson('no es json')).toThrow('json');
    expect(() => leerJson('{"a":1}')).toThrow('formato');
  });

  it('lee una hoja de cálculo', () => {
    const r = leerFilas([
      ['Título', 'Texto', 'Área', 'Etiquetas'],
      ['Uno', 'Haz [X]', 'Recursos humanos', 'a, b'],
      ['', 'sin título', '', ''],
    ]);
    expect(r.prompts).toHaveLength(1);
    expect(r.prompts[0]).toMatchObject({ titulo: 'Uno', area: 'rrhh', etiquetas: ['a', 'b'] });
    expect(r.descartados).toBe(1);
    expect(() => leerFilas([['Nombre'], ['x']])).toThrow('columnas');
  });

  it('importar añade sin borrar y omite repetidos', () => {
    const actuales = [prompt({ id: 'a', titulo: 'Uno', texto: 'Texto  uno' })];
    const plan = planificar(actuales, [prompt({ id: 'a', titulo: 'uno', texto: 'Texto uno' }), prompt({ id: 'a', titulo: 'Dos', texto: 'Otro' }), prompt({ id: 'biblioteca-x', titulo: 'Tres', texto: 'T' })]);
    expect(plan.repetidos).toBe(1);
    expect(plan.nuevos.map((p) => p.titulo)).toEqual(['Dos', 'Tres']);
    expect(plan.nuevos.every((p) => p.id !== 'a' && !p.id.startsWith('biblioteca-'))).toBe(true);
  });

  it('reconoce el área por su nombre', () => {
    expect(areaDe('Intervención / Tesorería')).toBe('economia');
    expect(areaDe('Atención Ciudadana')).toBe('ciudadania');
    expect(areaDe('cualquier cosa')).toBe('general');
  });
});

describe('compartir', () => {
  it('codifica y decodifica un prompt', async () => {
    const p = prompt({ titulo: 'Contratación', texto: 'Redacta [OBJETO] con ñ y emojis ✅'.repeat(20), etiquetas: ['x'], area: 'contratacion' });
    const codigo = await codificar(p);
    expect(codigo.startsWith('z')).toBe(true);
    expect(codigo.length).toBeLessThan(p.texto.length);
    expect(await decodificar(codigo)).toEqual({ titulo: p.titulo, descripcion: '', texto: p.texto, area: 'contratacion', etiquetas: ['x'] });
    expect(await decodificar('zbasura')).toBeNull();
  });
});

describe('biblioteca de plantillas', () => {
  const gl = biblioteca('gallego');
  const es = biblioteca('castellano');

  it('tiene los mismos prompts, en el mismo orden, en los dos idiomas', () => {
    expect(gl.map((p) => p.id)).toEqual(es.map((p) => p.id));
    expect(new Set(gl.map((p) => p.id)).size).toBe(gl.length);
  });

  it.each([...gl, ...es].map((p) => [p.titulo, p] as const))('«%s» tiene datos para cubrir, pasa la revisión y no trae datos personales', (_, p) => {
    const vars = variables(p.texto);
    expect(vars.length).toBeGreaterThan(0);
    // Las marcas de revisión van entre llaves y no se confunden con datos variables
    expect(vars.some((v) => /REVISAR|PENDENTE|PENDIENTE|ARTIGO|ARTÍCULO|REFERENCIA/.test(v.nombre))).toBe(false);
    expect(calidad(p.texto, vars.length).total).toBe(5);
    expect(datosPersonales(p.texto)).toEqual([]);
  });

  it('cada prompt pide los mismos datos en gallego y en castellano', () => {
    gl.forEach((p, i) => expect(variables(p.texto).length, p.id).toBe(variables(es[i].texto).length));
  });
});
