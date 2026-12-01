import { parse } from '@babel/parser';

export const analizarCodigo = (codigo) => {
    try {
        const arbol = parse(codigo, {
            sourceType: 'unambiguous',
            plugins: []
        });

        return {
            correcto: true,
            arbol: arbol
        };

    } catch (error) {
        return {
            correcto: false,
            error: error.message
        };
    }
};