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
            return nodo.name === 'undefined' ? 'None' : nodo.name;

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

            const izquierda = convertirExpresion(nodo.left);
            const derecha = convertirExpresion(nodo.right);

            if (operador === '+') {
                const requiereTexto = nodo.left.type === 'StringLiteral'
                    || nodo.left.type === 'TemplateLiteral'
                    || nodo.right.type === 'StringLiteral'
                    || nodo.right.type === 'TemplateLiteral';

                if (requiereTexto) {
                    return `(${izquierda} + str(${derecha}))`;
                }
            }

            return `(${izquierda} ${operador} ${derecha})`;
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
            return `[${nodo.elements.map(elemento => elemento ? convertirExpresion(elemento) : 'None').join(', ')}]`;

        case 'ObjectExpression':
            return `{${nodo.properties.map(p => {
                if (p.type === 'ObjectProperty' && p.shorthand) {
                    return `${JSON.stringify(p.key.name)}: ${p.key.name}`;
                }

                if (p.type === 'ObjectMethod') {
                    throw new Error('Métodos dentro de objetos no compatibles.');
                }

                const clave = p.key.type === 'Identifier'
                    ? JSON.stringify(p.key.name)
                    : JSON.stringify(p.key.value);

                return `${clave}: ${convertirExpresion(p.value)}`;
            }).join(', ')}}`;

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

        case 'TemplateLiteral': {
            const partes = [];

            nodo.quasis.forEach((parte, indice) => {
                partes.push(JSON.stringify(parte.value.cooked || ''));

                if (nodo.expressions[indice]) {
                    partes.push(`str(${convertirExpresion(nodo.expressions[indice])})`);
                }
            });

            return partes.join(' + ');
        }

        case 'ConditionalExpression':
            return `(${convertirExpresion(nodo.consequent)} if ${convertirExpresion(nodo.test)} else ${convertirExpresion(nodo.alternate)})`;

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

        case 'ForOfStatement': {
            if (!nodo.right || !nodo.left) {
                throw new Error('Estructura for...of no compatible.');
            }

            const variable = nodo.left.type === 'VariableDeclaration'
                ? nodo.left.declarations[0].id.name
                : nodo.left.name;

            const cuerpo = nodo.body.type === 'BlockStatement'
                ? convertirBloque(nodo.body.body, nivel + 1)
                : convertirInstruccion(nodo.body, nivel + 1);

            return `${espacio}for ${variable} in ${convertirExpresion(nodo.right)}:\n${cuerpo}`;
        }

        case 'ForStatement': {
            if (
                !nodo.init ||
                nodo.init.type !== 'VariableDeclaration' ||
                !nodo.test ||
                nodo.test.type !== 'BinaryExpression' ||
                !nodo.update
            ) {
                throw new Error('Estructura de for no compatible.');
            }

            const declaracion = nodo.init.declarations[0];

            if (!declaracion || !declaracion.init) {
                throw new Error('El for debe declarar su variable con un valor inicial.');
            }

            const variable = declaracion.id.name;
            const inicio = convertirExpresion(declaracion.init);
            const operador = nodo.test.operator;
            const limite = convertirExpresion(nodo.test.right);

            if (
                nodo.test.left.type !== 'Identifier' ||
                nodo.test.left.name !== variable
            ) {
                throw new Error('La variable del for no coincide con la condición.');
            }

            const cuerpo = nodo.body.type === 'BlockStatement'
                ? convertirBloque(nodo.body.body, nivel + 1)
                : convertirInstruccion(nodo.body, nivel + 1);

            if (
                nodo.update.type === 'UpdateExpression' &&
                nodo.update.argument.type === 'Identifier' &&
                nodo.update.argument.name === variable
            ) {
                if (nodo.update.operator === '++' && (operador === '<' || operador === '<=')) {
                    const final = operador === '<=' ? `(${limite}) + 1` : limite;
                    return `${espacio}for ${variable} in range(${inicio}, ${final}):\n${cuerpo}`;
                }

                if (nodo.update.operator === '--' && (operador === '>' || operador === '>=')) {
                    const final = operador === '>=' ? `(${limite}) - 1` : limite;
                    const inicioRango = operador === '>=' ? inicio : inicio;
                    return `${espacio}for ${variable} in range(${inicioRango}, ${final}, -1):\n${cuerpo}`;
                }
            }

            throw new Error('El for solo admite incremento ++ o decremento -- con <, <=, > o >=.');
        }

        case 'SwitchStatement': {
            let resultado = '';

            nodo.cases.forEach((caso, indice) => {
                if (caso.test === null) {
                    resultado += `${indice === 0 ? '' : '\n'}${espacio}else:\n`;
                } else {
                    resultado += `${indice === 0 ? '' : '\n'}${espacio}${indice === 0 ? 'if' : 'elif'} ${convertirExpresion(nodo.discriminant)} == ${convertirExpresion(caso.test)}:\n`;
                }

                resultado += convertirBloque(caso.consequent, nivel + 1);
            });

            return resultado || `${espacio}pass`;
        }

        case 'TryStatement': {
            let resultado = `${espacio}try:\n${convertirBloque(nodo.block.body, nivel + 1)}`;

            if (nodo.handler) {
                const parametro = nodo.handler.param && nodo.handler.param.name
                    ? nodo.handler.param.name
                    : 'error';

                resultado += `\n${espacio}except Exception as ${parametro}:\n`;
                resultado += convertirBloque(nodo.handler.body.body, nivel + 1);
            }

            if (nodo.finalizer) {
                resultado += `\n${espacio}finally:\n`;
                resultado += convertirBloque(nodo.finalizer.body, nivel + 1);
            }

            return resultado;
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