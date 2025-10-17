import React, { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import AIAssistant from '../AI/AIAssistant';

const MonacoEditor = ({ value, language, onChange }) => {
    const editorRef = useRef(null);
    const [suggestion, setSuggestion] = useState('');

    const handleEditorDidMount = (editor, monaco) => {
        editorRef.current = editor;

        editor.updateOptions({
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            suggestOnTriggerCharacters: true,
        });

        // Add AI completion trigger (Ctrl+Space)
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
            // This would trigger AI suggestions in a real implementation
            console.log('AI completion triggered');
        });
    };

    const handleChange = (newValue) => {
        onChange(newValue);
    };

    const handleSuggestion = (suggestion) => {
        if (editorRef.current) {
            const position = editorRef.current.getPosition();
            editorRef.current.executeEdits('ai-suggestion', [{
                range: new monaco.Range(
                    position.lineNumber,
                    position.column,
                    position.lineNumber,
                    position.column
                ),
                text: suggestion,
                forceMoveMarkers: true
            }]);
        }
    };

    return (
        <div className="h-full relative">
            <Editor
                height="100%"
                language={language}
                value={value}
                onMount={handleEditorDidMount}
                onChange={handleChange}
                options={{
                    selectOnLineNumbers: true,
                    roundedSelection: false,
                    readOnly: false,
                    cursorStyle: 'line',
                    automaticLayout: true,
                }}
            />
            <AIAssistant
                code={value}
                language={language}
                onSuggestion={handleSuggestion}
            />
        </div>
    );
};

export default MonacoEditor;