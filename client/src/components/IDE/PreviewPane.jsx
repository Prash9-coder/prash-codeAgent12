import React, { useState, useEffect } from 'react';

const PreviewPane = ({ output, files, activeFile }) => {
    const [previewHtml, setPreviewHtml] = useState('');
    const [activeTab, setActiveTab] = useState('preview');

    useEffect(() => {
        if (activeFile?.name.endsWith('.html')) {
            // For HTML files, combine with CSS and JS files
            const htmlFile = files.find(f => f.name.endsWith('.html'))?.content || '';
            const cssFile = files.find(f => f.name.endsWith('.css'))?.content || '';
            const jsFile = files.find(f => f.name.endsWith('.js'))?.content || '';

            const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>${cssFile}</style>
        </head>
        <body>
          ${htmlFile}
          <script>${jsFile}</script>
        </body>
        </html>
      `;
            setPreviewHtml(fullHtml);
        }
    }, [files, activeFile]);

    if (activeFile?.name.endsWith('.html')) {
        return (
            <div className="h-full flex flex-col">
                <div className="flex border-b">
                    <button
                        className={`px-4 py-2 ${activeTab === 'preview' ? 'border-b-2 border-blue-500' : ''}`}
                        onClick={() => setActiveTab('preview')}
                    >
                        Preview
                    </button>
                    <button
                        className={`px-4 py-2 ${activeTab === 'console' ? 'border-b-2 border-blue-500' : ''}`}
                        onClick={() => setActiveTab('console')}
                    >
                        Console
                    </button>
                </div>

                <div className="flex-1">
                    {activeTab === 'preview' ? (
                        <iframe
                            srcDoc={previewHtml}
                            className="w-full h-full border-0"
                            title="Live Preview"
                            sandbox="allow-scripts allow-same-origin"
                        />
                    ) : (
                        <div className="h-full bg-black text-green-400 p-4 font-mono text-sm overflow-auto">
                            <pre>{output}</pre>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // For non-web languages, show console output
    return (
        <div className="h-full bg-black text-green-400 p-4 font-mono text-sm overflow-auto">
            <div className="mb-2 text-gray-400">// Output</div>
            <pre>{output || 'Run code to see output...'}</pre>
        </div>
    );
};

export default PreviewPane;