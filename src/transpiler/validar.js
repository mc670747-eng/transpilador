import { analizarCodigo } from './parser';

// Expresión regular para identificar nombres válidos
// de variables y funciones.
const patronIdentificador = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

// Verifica que las instrucciones simples terminen con punto y coma.
// Los encabezados de funciones, bloques, condiciones y ciclos quedan excluidos.
const revisarPuntoYComa = (codigo) => {
    const lineas = codigo.split('\n');

    for (const lineaOriginal of lineas) {
        let linea = lineaOriginal.trim();

        if (!linea || linea.startsWith('//') || linea.startsWith('/*')) continue;

        if (linea.endsWith(';')) continue;

        const declaracion = /^(?:let|const|var)\b/.test(linea);
        const llamada = /^(?:console\s*\.\s*log|[A-Za-z_$][A-Za-z0-9_$]*(?:\.[A-Za-z_$][A-Za-z0-9_$]*)*)\s*\(/.test(linea);
        const retorno = /^return\b/.test(linea);
        const asignacion = /^[A-Za-z_$][A-Za-z0-9_$]*(?:\s*\[[^\]]+\]|\.[A-Za-z_$][A-Za-z0-9_$]*)*\s*(?:=|\+=|-=|\*=|\/=|%=)/.test(linea);

        if (declaracion || llamada || retorno || asignacion) {
            return 'Falta el punto y coma al final de la instrucción.';
        }
    }

    return null;
};

// Revisión de identificadores dentro del árbol sintáctico.
const revisarIdentificadores = (nodo) => {
    if (!nodo || typeof nodo !== 'object') return null;

    if (Array.isArray(nodo)) {
        for (const elemento of nodo) {
            const error = revisarIdentificadores(elemento);
            if (error) return error;
        }

        return null;
    }

    if (
        nodo.type === 'Identifier' &&
        !patronIdentificador.test(nodo.name)
    ) {
        return `El identificador "${nodo.name}" no es válido.`;
    }

    for (const clave of Object.keys(nodo)) {
        if (
            clave === 'loc' ||
            clave === 'start' ||
            clave === 'end' ||
            clave === 'extra'
        ) {
            continue;
        }

        const error = revisarIdentificadores(nodo[clave]);
        if (error) return error;
    }

    return null;
};

export const validarCodigo = (codigo) => {

    // Validar que el campo no esté vacío.
    if (!codigo || !codigo.trim()) {
        return {
            correcto: false,
            mensaje: 'El campo de código está vacío.'
        };
    }

    // Validar la sintaxis de JavaScript.
    const resultado = analizarCodigo(codigo);

    if (!resultado.correcto) {
        return {
            correcto: false,
            mensaje: `Error de sintaxis: ${resultado.error}`
        };
    }

    // Validar identificadores mediante expresión regular.
    const errorIdentificador = revisarIdentificadores(resultado.arbol);

    if (errorIdentificador) {
        return {
            correcto: false,
            mensaje: errorIdentificador
        };
    }

        // Validar el punto y coma obligatorio en instrucciones simples.
        const errorPuntoYComa = revisarPuntoYComa(codigo);

        if (errorPuntoYComa) {
            return {
                correcto: false,
                mensaje: errorPuntoYComa
            };
        }

    return {
        correcto: true,
        mensaje: 'El código JavaScript es válido.'
    };
};