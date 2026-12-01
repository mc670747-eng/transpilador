import React from 'react';

function SalidaCodigo({ codigoPython }) {

    return (
        <div className="editor-container">

            <div className="editor-header">
                <span>Código Python</span>
                <span className="language-badge python-badge">PY</span>
            </div>

            <textarea
                className="code-editor"
                placeholder="Aquí aparecerá el código Python..."
                value={codigoPython}
                readOnly
                spellCheck="false"
            />

        </div>
    );
}

export default SalidaCodigo;