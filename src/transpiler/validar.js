import { analizarCodigo } from './parser';

// Expresión regular para identificar nombres válidos
// de variables y funciones.
const patronIdentificador = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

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

    return {
        correcto: true,
        mensaje: 'El código JavaScript es válido.'
    };
};