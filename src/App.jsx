import React, { useState } from 'react';

import EditorCodigo from './components/EditorCodigo';
import SalidaCodigo from './components/SalidaCodigo';

import { analizarCodigo } from './transpiler/parser';
import { validarCodigo } from './transpiler/validar';
import { transpilar } from './transpiler/convertir';

import Swal from 'sweetalert2';

function App() {

    const [codigoFuente, setCodigoFuente] = useState('');
    const [codigoPython, setCodigoPython] = useState('');

    // Transpilar código JavaScript a Python
    const transpilarCodigo = () => {

        const validacion = validarCodigo(codigoFuente);

        if (!validacion.correcto) {
            setCodigoPython('');

            Swal.fire({
                title: 'Error de validación',
                text: validacion.mensaje,
                icon: 'error',
                confirmButtonText: 'Aceptar'
            });

            return;
        }

        try {

            const resultado = analizarCodigo(codigoFuente);
            const codigoConvertido = transpilar(resultado.arbol);

            setCodigoPython(codigoConvertido);

            Swal.fire({
                title: '¡Transpilación exitosa!',
                text: 'El código JavaScript se convirtió a Python.',
                icon: 'success',
                confirmButtonText: 'Aceptar'
            });

        } catch (error) {

            setCodigoPython('');

            Swal.fire({
                title: 'Error de conversión',
                text: error.message,
                icon: 'error',
                confirmButtonText: 'Aceptar'
            });

        }
    };

    // Limpiar los editores
    const limpiarCodigo = () => {

        setCodigoFuente('');
        setCodigoPython('');

        Swal.fire({
            title: 'Formulario limpio',
            text: 'Se eliminaron los códigos.',
            icon: 'success',
            confirmButtonText: 'Aceptar'
        });
    };

    // Copiar código Python
    const copiarCodigo = async () => {

        if (!codigoPython.trim()) {
            Swal.fire({
                title: 'Sin código',
                text: 'No hay código Python para copiar.',
                icon: 'warning',
                confirmButtonText: 'Aceptar'
            });

            return;
        }

        try {

            await navigator.clipboard.writeText(codigoPython);

            Swal.fire({
                title: '¡Código copiado!',
                text: 'El código Python se copió correctamente.',
                icon: 'success',
                confirmButtonText: 'Aceptar'
            });

        } catch (error) {

            Swal.fire({
                title: 'Error',
                text: 'No se pudo copiar el código.',
                icon: 'error',
                confirmButtonText: 'Aceptar'
            });
        }
    };

    return (
        <div className="aplicacion">

            <main className="container mt-4">

                <div className="text-center mb-4">
                    <h2>Transpilador de JavaScript a Python</h2>

                    <p>
                        Convierte tu código JavaScript
                        a su equivalente en Python.
                    </p>
                </div>

                <div className="row g-4">

                    <div className="col-md-6">
                        <EditorCodigo
                            codigoFuente={codigoFuente}
                            setCodigoFuente={setCodigoFuente}
                        />
                    </div>

                    <div className="col-md-6">
                        <SalidaCodigo
                            codigoPython={codigoPython}
                        />
                    </div>

                </div>

                <div className="text-center mt-4">

                    <button
                        className="btn btn-primary me-2"
                        onClick={transpilarCodigo}
                    >
                        Transpilar
                    </button>

                    <button
                        className="btn btn-secondary me-2"
                        onClick={limpiarCodigo}
                    >
                        Limpiar
                    </button>

                    <button
                        className="btn btn-success"
                        onClick={copiarCodigo}
                    >
                        Copiar código resultante
                    </button>

                </div>

            </main>

        </div>
    );
}

export default App;