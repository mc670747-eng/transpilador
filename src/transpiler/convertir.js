const sangria = (nivel) => '    '.repeat(nivel);

// Convierte valores básicos
const convertirValor = (nodo) => {
    if (!nodo) return '';

    switch (nodo.type) {
        case 'StringLiteral':
        case 'NumericLiteral':
            return JSON.stringify(nodo.value);

        case 'BooleanLiteral':
            return nodo.value ? 'True' : 'False';

        case 'NullLiteral':
            return 'None';

        case 'Identifier':
            return nodo.name;

        default:
            throw new Error(`Valor no compatible: ${nodo.type}`);
    }
};

// Convierte expresiones
const convertirExpresion = (nodo) => {
    if (!nodo) return '';

    switch (nodo.type) {
        case 'StringLiteral':
        case 'NumericLiteral':
        case 'BooleanLiteral':
        case 'NullLiteral':
        case 'Identifier':
            return convertirValor(nodo);

        case 'BinaryExpression': {
            let operador = nodo.operator;

            if (operador === '===') operador = '==';
            if (operador === '!==') operador = '!=';

            return `(${convertirExpresion(nodo.left)} ${operador} ${convertirExpresion(nodo.right)})`;
        }

        case 'LogicalExpression': {
            let operador = nodo.operator;

            if (operador === '&&') operador = 'and';
            if (operador === '||') operador = 'or';

            return `(${convertirExpresion(nodo.left)} ${operador} ${convertirExpresion(nodo.right)})`;
        }

        case 'UnaryExpression':
            if (nodo.operator === '!') {
                return `not ${convertirExpresion(nodo.argument)}`;
            }

            return `${nodo.operator}${convertirExpresion(nodo.argument)}`;

        case 'ArrayExpression':
            return `[${nodo.elements.map(convertirExpresion).join(', ')}]`;

        case 'ObjectExpression':
            return `{${nodo.properties.map(p =>
                `${JSON.stringify(p.key.name || p.key.value)}: ${convertirExpresion(p.value)}`
            ).join(', ')}}`;

        case 'MemberExpression':
            if (nodo.computed) {
                return `${convertirExpresion(nodo.object)}[${convertirExpresion(nodo.property)}]`;
            }

            return `${convertirExpresion(nodo.object)}[${JSON.stringify(nodo.property.name)}]`;

        case 'CallExpression':
            if (
                nodo.callee.type === 'MemberExpression' &&
                nodo.callee.object.name === 'console' &&
                nodo.callee.property.name === 'log'
            ) {
                return `print(${nodo.arguments.map(convertirExpresion).join(', ')})`;
            }

            if (nodo.callee.type === 'Identifier') {
                return `${nodo.callee.name}(${nodo.arguments.map(convertirExpresion).join(', ')})`;
            }

            throw new Error('Llamada a función no compatible.');

        case 'AssignmentExpression':
            return `${convertirExpresion(nodo.left)} ${nodo.operator} ${convertirExpresion(nodo.right)}`;

        case 'UpdateExpression':
            return `${convertirExpresion(nodo.argument)} ${nodo.operator === '++' ? '+=' : '-='} 1`;

        default:
            throw new Error(`Expresión no compatible: ${nodo.type}`);
    }
};

// Convierte bloques de instrucciones
const convertirBloque = (nodos, nivel) => {
    if (nodos.length === 0) return `${sangria(nivel)}pass`;

    return nodos.map(nodo => convertirInstruccion(nodo, nivel)).join('\n');
};

// Convierte instrucciones
const convertirInstruccion = (nodo, nivel = 0) => {
    const espacio = sangria(nivel);

    switch (nodo.type) {

        case 'VariableDeclaration':
            return nodo.declarations.map(d =>
                `${espacio}${d.id.name} = ${convertirExpresion(d.init) || 'None'}`
            ).join('\n');

        case 'ExpressionStatement':
            return `${espacio}${convertirExpresion(nodo.expression)}`;

        case 'ReturnStatement':
            return `${espacio}return ${convertirExpresion(nodo.argument)}`;

        case 'BlockStatement':
            return convertirBloque(nodo.body, nivel);

        case 'FunctionDeclaration': {
            const parametros = nodo.params.map(p => p.name).join(', ');
            const cuerpo = convertirBloque(nodo.body.body, nivel + 1);

            return `${espacio}def ${nodo.id.name}(${parametros}):\n${cuerpo}`;
        }

        case 'IfStatement': {
            let resultado = `${espacio}if ${convertirExpresion(nodo.test)}:\n`;

            resultado += nodo.consequent.type === 'BlockStatement'
                ? convertirBloque(nodo.consequent.body, nivel + 1)
                : convertirInstruccion(nodo.consequent, nivel + 1);

            if (nodo.alternate) {
                if (nodo.alternate.type === 'IfStatement') {
                    resultado += `\n${convertirInstruccion(nodo.alternate, nivel).replace(`${espacio}if`, `${espacio}elif`)}`;
                } else {
                    resultado += `\n${espacio}else:\n`;

                    resultado += nodo.alternate.type === 'BlockStatement'
                        ? convertirBloque(nodo.alternate.body, nivel + 1)
                        : convertirInstruccion(nodo.alternate, nivel + 1);
                }
            }

            return resultado;
        }

        case 'WhileStatement': {
            const cuerpo = nodo.body.type === 'BlockStatement'
                ? convertirBloque(nodo.body.body, nivel + 1)
                : convertirInstruccion(nodo.body, nivel + 1);

            return `${espacio}while ${convertirExpresion(nodo.test)}:\n${cuerpo}`;
        }

        case 'ForStatement': {
            if (
                !nodo.init ||
                nodo.init.type !== 'VariableDeclaration' ||
                !nodo.test ||
                !nodo.update ||
                nodo.update.type !== 'UpdateExpression' ||
                nodo.test.type !== 'BinaryExpression'
            ) {
                throw new Error('Estructura de for no compatible.');
            }

            const variable = nodo.init.declarations[0].id.name;
            const inicio = convertirExpresion(nodo.init.declarations[0].init);
            const limite = convertirExpresion(nodo.test.right);
            const operador = nodo.test.operator;

            if (
                nodo.test.left.type !== 'Identifier' ||
                nodo.test.left.name !== variable ||
                nodo.update.argument.name !== variable
            ) {
                throw new Error('La variable del for no coincide.');
            }

            let final = limite;

            if (operador === '<=') final = `(${limite}) + 1`;
            else if (operador !== '<') {
                throw new Error('El for solo admite condiciones < o <=.');
            }

            if (nodo.update.operator !== '++') {
                throw new Error('El for solo admite incremento ++.');
            }

            const cuerpo = nodo.body.type === 'BlockStatement'
                ? convertirBloque(nodo.body.body, nivel + 1)
                : convertirInstruccion(nodo.body, nivel + 1);

            return `${espacio}for ${variable} in range(${inicio}, ${final}):\n${cuerpo}`;
        }

        default:
            throw new Error(`Instrucción no compatible: ${nodo.type}`);
    }
};

// Función principal del transpilador
export const transpilar = (arbol) => {
    if (!arbol || !arbol.program) {
        throw new Error('El árbol de sintaxis no es válido.');
    }

    const instrucciones = arbol.program.body;

    if (instrucciones.length === 0) {
        return '# No hay instrucciones para convertir.';
    }

    return instrucciones
        .map(nodo => convertirInstruccion(nodo))
        .join('\n');
};