import React from 'react';

function EditorCodigo({ codigoFuente, setCodigoFuente }) {

    return (
        <div className="editor-container">

            <div className="editor-header">
                <span>Código JavaScript</span>
                <span className="language-badge">JS</span>
            </div>

            <textarea
                className="code-editor"
                placeholder="Escribe tu código JavaScript aquí..."
                value={codigoFuente}
                onChange={(e) => setCodigoFuente(e.target.value)}
                spellCheck="false"
            />

        </div>
    );
}

export default EditorCodigo;