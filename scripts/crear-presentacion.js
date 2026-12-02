const pptxgen = require('pptxgenjs');

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'Estudiante';
pptx.subject = 'Transpilador JavaScript a Python';
pptx.title = 'Presentación del proyecto Transpilador';
pptx.company = 'Proyecto académico';
pptx.lang = 'es-MX';
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'es-MX'
};

const azul = '1E3A8A';
const azulClaro = 'DBEAFE';
const gris = '334155';
const verde = '16A34A';
const blanco = 'FFFFFF';
const grisClaro = 'F8FAFC';

function encabezado(titulo, numero) {
  const slide = pptx.addSlide();
  slide.background = { color: grisClaro };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.12, fill: { color: azul }, line: { color: azul } });
  slide.addText(titulo, { x: 0.65, y: 0.35, w: 11.3, h: 0.55, fontFace: 'Aptos Display', fontSize: 27, bold: true, color: azul, margin: 0 });
  slide.addText(String(numero).padStart(2, '0'), { x: 12.3, y: 0.38, w: 0.45, h: 0.35, fontSize: 11, bold: true, color: '94A3B8', align: 'right', margin: 0 });
  return slide;
}

function viñetas(slide, items, x = 0.85, y = 1.25, w = 11.7, h = 5.2, fontSize = 19) {
  slide.addText(items.map(t => ({ text: t, options: { bullet: { indent: 18 }, breakLine: true } })), {
    x, y, w, h, fontSize, color: gris, breakLine: false, paraSpaceAfterPt: 12, margin: 0.08
  });
}

// 1. Portada
{
  const slide = pptx.addSlide();
  slide.background = { color: azul };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: azul }, line: { color: azul } });
  slide.addText('Transpilador de código', { x: 0.85, y: 1.55, w: 11.6, h: 0.75, fontSize: 38, bold: true, color: blanco, margin: 0 });
  slide.addText('JavaScript  →  Python', { x: 0.85, y: 2.38, w: 11.6, h: 0.65, fontSize: 29, bold: true, color: 'BFDBFE', margin: 0 });
  slide.addText('Herramienta web basada en Webpack, Babel y React', { x: 0.85, y: 3.25, w: 11.0, h: 0.5, fontSize: 18, color: blanco, margin: 0 });
  slide.addShape(pptx.ShapeType.line, { x: 0.85, y: 4.15, w: 3.3, h: 0, line: { color: '60A5FA', width: 3 } });
  slide.addText('Presentación académica', { x: 0.85, y: 5.65, w: 5.5, h: 0.38, fontSize: 15, color: 'DBEAFE', margin: 0 });
  slide.addText('Fecha: 1 de diciembre de 2026', { x: 0.85, y: 6.15, w: 5.5, h: 0.38, fontSize: 15, color: 'DBEAFE', margin: 0 });
}

// 2. Introducción
{
  const slide = encabezado('Introducción', 2);
  viñetas(slide, [
    'Un transpilador convierte código fuente de un lenguaje a otro lenguaje equivalente.',
    'El proyecto recibe código JavaScript y genera una versión compatible con Python.',
    'Incluye validación, análisis sintáctico, conversión y presentación visual del resultado.',
    'Su objetivo es facilitar el entendimiento de las diferencias entre ambos lenguajes.'
  ]);
}

// 3. Objetivos
{
  const slide = encabezado('Objetivos del proyecto', 3);
  slide.addText('Objetivo general', { x: 0.85, y: 1.25, w: 3.2, h: 0.4, fontSize: 20, bold: true, color: azul, margin: 0 });
  slide.addText('Desarrollar una aplicación web capaz de analizar y convertir instrucciones básicas de JavaScript a Python.', { x: 0.85, y: 1.75, w: 11.5, h: 1.1, fontSize: 18, color: gris, breakLine: false, margin: 0.1 });
  slide.addText('Objetivos específicos', { x: 0.85, y: 3.15, w: 3.5, h: 0.4, fontSize: 20, bold: true, color: azul, margin: 0 });
  viñetas(slide, [
    'Validar el código ingresado por el usuario.',
    'Crear y recorrer el árbol de sintaxis.',
    'Convertir expresiones, funciones y estructuras de control.',
    'Mostrar, limpiar y copiar el código generado.'
  ], 0.85, 3.65, 11.5, 2.8, 17);
}

// 4. Tecnologías
{
  const slide = encabezado('Tecnologías utilizadas', 4);
  const datos = [
    ['React', 'Construcción de la interfaz y manejo de estados'],
    ['Babel', 'Compilación de JavaScript moderno'],
    ['Webpack', 'Empaquetado de recursos y aplicación'],
    ['Babel Parser', 'Creación del árbol de sintaxis'],
    ['SweetAlert2', 'Alertas visuales personalizadas'],
    ['Bootstrap', 'Diseño adaptable y componentes de interfaz']
  ];
  datos.forEach((d, i) => {
    const y = 1.25 + (i % 3) * 1.75;
    const x = i < 3 ? 0.85 : 6.75;
    const ix = i < 3 ? i : i - 3;
    const yy = 1.25 + ix * 1.75;
    slide.addShape(pptx.ShapeType.roundRect, { x, y: yy, w: 5.75, h: 1.35, rectRadius: 0.08, fill: { color: blanco }, line: { color: 'CBD5E1', width: 1 }, shadow: { type: 'outer', color: '94A3B8', opacity: 0.15, blur: 2, angle: 45, distance: 1 } });
    slide.addText(d[0], { x: x + 0.25, y: yy + 0.2, w: 1.5, h: 0.35, fontSize: 17, bold: true, color: azul, margin: 0 });
    slide.addText(d[1], { x: x + 0.25, y: yy + 0.62, w: 5.15, h: 0.5, fontSize: 14, color: gris, margin: 0 });
  });
}

// 5. Arquitectura
{
  const slide = encabezado('Arquitectura del proyecto', 5);
  const cajas = [
    ['Interfaz React', 'Editor y salida'],
    ['Validación', 'Campos y sintaxis'],
    ['Parser', 'Árbol AST'],
    ['Conversor', 'JavaScript a Python']
  ];
  cajas.forEach((c, i) => {
    const x = 0.8 + i * 3.12;
    slide.addShape(pptx.ShapeType.roundRect, { x, y: 2.15, w: 2.55, h: 1.35, fill: { color: i === 3 ? 'DCFCE7' : azulClaro }, line: { color: i === 3 ? verde : '93C5FD', width: 1 } });
    slide.addText(c[0], { x: x + 0.15, y: 2.45, w: 2.25, h: 0.35, fontSize: 16, bold: true, align: 'center', color: i === 3 ? '166534' : azul, margin: 0 });
    slide.addText(c[1], { x: x + 0.15, y: 2.87, w: 2.25, h: 0.28, fontSize: 12, align: 'center', color: gris, margin: 0 });
    if (i < 3) slide.addText('→', { x: x + 2.64, y: 2.55, w: 0.35, h: 0.35, fontSize: 22, bold: true, align: 'center', color: '64748B', margin: 0 });
  });
  slide.addText('Entrada JavaScript', { x: 0.85, y: 4.65, w: 3.2, h: 0.4, fontSize: 17, bold: true, color: azul, margin: 0 });
  slide.addText('Salida Python', { x: 9.55, y: 4.65, w: 2.8, h: 0.4, fontSize: 17, bold: true, align: 'right', color: '166534', margin: 0 });
}

// 6. Validación
{
  const slide = encabezado('Validación y análisis sintáctico', 6);
  viñetas(slide, [
    'Se verifica que el campo no esté vacío.',
    'El código se analiza con @babel/parser.',
    'Los errores de sintaxis se devuelven al usuario mediante una alerta.',
    'Una expresión regular valida nombres de variables y funciones.',
    'Si el código es válido, se recorre el árbol para realizar la conversión.'
  ]);
}

// 7. Conversión
{
  const slide = encabezado('Procesos de conversión', 7);
  const filas = [
    ['Variables', 'let nombre = "Ana"', 'nombre = "Ana"'],
    ['Impresión', 'console.log(nombre)', 'print(nombre)'],
    ['Condicional', 'if (edad >= 18)', 'if (edad >= 18):'],
    ['Arreglo', '[1, 2, 3]', '[1, 2, 3]'],
    ['Objeto', '{ nombre: "Ana" }', '{"nombre": "Ana"}']
  ];
  slide.addText('JavaScript', { x: 0.85, y: 1.25, w: 5.7, h: 0.38, fontSize: 16, bold: true, color: azul, align: 'center', margin: 0 });
  slide.addText('Python', { x: 6.75, y: 1.25, w: 5.7, h: 0.38, fontSize: 16, bold: true, color: verde, align: 'center', margin: 0 });
  filas.forEach((fila, i) => {
    const y = 1.75 + i * 0.9;
    slide.addShape(pptx.ShapeType.roundRect, { x: 0.85, y, w: 11.6, h: 0.72, fill: { color: i % 2 === 0 ? blanco : 'F1F5F9' }, line: { color: 'CBD5E1', width: 0.5 } });
    slide.addText(fila[0], { x: 1.05, y: y + 0.17, w: 1.25, h: 0.28, fontSize: 13, bold: true, color: gris, margin: 0 });
    slide.addText(fila[1], { x: 2.45, y: y + 0.17, w: 3.75, h: 0.28, fontSize: 13, color: azul, margin: 0 });
    slide.addText(fila[2], { x: 7.15, y: y + 0.17, w: 4.85, h: 0.28, fontSize: 13, color: '166534', margin: 0 });
  });
}

// 8. Funcionalidades
{
  const slide = encabezado('Funcionalidades implementadas', 8);
  viñetas(slide, [
    'Captura de código JavaScript en área de texto.',
    'Conversión a Python mediante el botón “Transpilar”.',
    'Visualización del resultado en una segunda área de texto.',
    'Botón para limpiar completamente el formulario.',
    'Botón para copiar el código Python al portapapeles.',
    'Mensajes personalizados para validación, éxito y errores.'
  ]);
}

// 9. Pruebas
{
  const slide = encabezado('Pruebas realizadas', 9);
  const pruebas = [
    ['Impresiones', 'console.log("hola")'],
    ['Variables', 'let, const y var'],
    ['Funciones', 'Parámetros y return'],
    ['Condicionales', 'if, else y else if'],
    ['Ciclos', 'for y while'],
    ['Estructuras', 'Arrays y objetos'],
    ['Errores', 'Validación de campos y sintaxis']
  ];
  pruebas.forEach((p, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = col === 0 ? 0.85 : 6.75;
    const y = 1.25 + row * 1.25;
    slide.addShape(pptx.ShapeType.roundRect, { x, y, w: 5.75, h: 0.95, fill: { color: blanco }, line: { color: 'CBD5E1', width: 1 } });
    slide.addText(p[0], { x: x + 0.25, y: y + 0.18, w: 1.55, h: 0.28, fontSize: 14, bold: true, color: azul, margin: 0 });
    slide.addText(p[1], { x: x + 1.85, y: y + 0.18, w: 3.55, h: 0.45, fontSize: 13, color: gris, margin: 0 });
  });
}

// 10. Limitaciones
{
  const slide = encabezado('Limitaciones y mejoras futuras', 10);
  viñetas(slide, [
    'El alcance actual está limitado a JavaScript → Python.',
    'No contempla todas las características avanzadas del lenguaje.',
    'El ciclo for admite principalmente estructuras estándar con < o <=.',
    'Faltan algunas estructuras como switch y try/catch.',
    'Como mejora futura podrían añadirse conversión inversa, selección de lenguajes y ejecución comparativa.'
  ]);
}

// 11. Publicación
{
  const slide = encabezado('Repositorio y publicación', 11);
  slide.addText('Repositorio GitHub', { x: 0.85, y: 1.35, w: 4.0, h: 0.4, fontSize: 18, bold: true, color: azul, margin: 0 });
  slide.addText('https://github.com/mc670747-eng/transpilador', { x: 0.85, y: 1.85, w: 11.5, h: 0.5, fontSize: 18, color: gris, margin: 0 });
  slide.addText('Aplicación publicada', { x: 0.85, y: 3.05, w: 4.0, h: 0.4, fontSize: 18, bold: true, color: verde, margin: 0 });
  slide.addText('https://mc670747-eng.github.io/transpilador/', { x: 0.85, y: 3.55, w: 11.5, h: 0.5, fontSize: 18, color: gris, margin: 0 });
  slide.addShape(pptx.ShapeType.roundRect, { x: 0.85, y: 5.15, w: 11.6, h: 1.1, fill: { color: azulClaro }, line: { color: '93C5FD', width: 1 } });
  slide.addText('rama main: código fuente    •    rama gh-pages: distribución web', { x: 1.2, y: 5.53, w: 10.9, h: 0.35, fontSize: 16, bold: true, align: 'center', color: azul, margin: 0 });
}

// 12. Conclusión
{
  const slide = encabezado('Conclusión', 12);
  viñetas(slide, [
    'Se desarrolló una aplicación funcional para convertir JavaScript a Python.',
    'El proyecto integra análisis sintáctico, generación de resultados y validación.',
    'Demuestra el uso práctico de AST, expresiones regulares y herramientas modernas web.',
    'Existe una base sólida para ampliar el transpilador con más funciones y lenguajes.'
  ]);
  slide.addText('¡Gracias!', { x: 0.85, y: 5.65, w: 11.6, h: 0.65, fontSize: 32, bold: true, align: 'center', color: azul, margin: 0 });
}

pptx.writeFile({ fileName: '/home/chamoy/Escritorio/transpilador-js-python/Presentacion_Transpilador_JS_Python.pptx' });
