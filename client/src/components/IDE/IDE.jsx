import React, { useState, useEffect, useRef } from 'react';
import SplitPane from 'react-split-pane';
import MonacoEditor from './MonacoEditor';
import FileTree from './FileTree';
import PreviewPane from './PreviewPane';
import { useProject } from '../../context/ProjectContext';
import { useSocket } from '../../context/SocketContext';


const IDE = () => {
    const {
        files,
        activeFile,
        setActiveFile,
        updateFileContent,
        project
    } = useProject();

    const { socket, connected } = useSocket();
    const [output, setOutput] = useState('');
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        if (socket && connected && project) {
            // Join project room for real-time collaboration
            socket.emit('join-project', project._id);

            // Listen for code changes from other users
            socket.on('code-change', (data) => {
                if (data.fileId !== activeFile?._id) return;
                updateFileContent(data.fileId, data.content, false);
            });

            return () => {
                socket.off('code-change');
            };
        }
    }, [socket, connected, project, activeFile]);

    const handleCodeChange = (content) => {
        if (activeFile) {
            updateFileContent(activeFile._id, content, true);

            // Emit change to other collaborators
            if (socket && connected) {
                socket.emit('code-change', {
                    projectId: project._id,
                    fileId: activeFile._id,
                    content
                });
            }
        }
    };

    const runCode = async () => {
        if (!activeFile) return;

        setIsRunning(true);
        setOutput('Running code...');

        try {
            const response = await fetch('/api/execute', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    code: activeFile.content,
                    language: activeFile.language
                })
            });

            const result = await response.json();
            setOutput(result.output || result.error || 'No output');
        } catch (error) {
            setOutput('Error executing code: ' + error.message);
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="ide-container h-screen flex flex-col">
            {/* Toolbar */}
            <div className="bg-gray-800 text-white p-2 flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={runCode}
                        disabled={isRunning || !activeFile}
                        className="px-4 py-1 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
                    >
                        {isRunning ? 'Running...' : 'Run'}
                    </button>
                    <span className="text-sm">
                        {connected ? '🟢 Connected' : '🔴 Disconnected'}
                    </span>
                </div>
                <div className="text-sm">
                    {activeFile && `Language: ${activeFile.language}`}
                </div>
            </div>

            {/* Main IDE Area */}
            <SplitPane split="vertical" defaultSize="20%" minSize={200} maxSize={400}>
                {/* File Tree */}
                <div className="h-full bg-gray-100 overflow-auto">
                    <FileTree />
                </div>

                <SplitPane split="vertical" defaultSize="60%">
                    {/* Editor Area */}
                    <div className="h-full flex flex-col">
                        {activeFile ? (
                            <MonacoEditor
                                value={activeFile.content}
                                language={activeFile.language}
                                onChange={handleCodeChange}
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                Select a file to start editing
                            </div>
                        )}
                    </div>

                    {/* Preview/Output Area */}
                    <div className="h-full">
                        <PreviewPane
                            output={output}
                            files={files}
                            activeFile={activeFile}
                        />
                    </div>
                </SplitPane>
            </SplitPane>
        </div>
    );
};

export default IDE;