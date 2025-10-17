import React, { useState } from 'react';
import { useProject } from '../../context/ProjectContext';

const FileTree = () => {
    const { files, activeFile, setActiveFile, createFile, deleteFile } = useProject();
    const [isCreating, setIsCreating] = useState(false);
    const [newFileName, setNewFileName] = useState('');

    const handleCreateFile = async () => {
        if (newFileName.trim()) {
            await createFile(newFileName.trim());
            setNewFileName('');
            setIsCreating(false);
        }
    };

    const getLanguageFromExtension = (filename) => {
        const ext = filename.split('.').pop()?.toLowerCase();
        const languageMap = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'py': 'python',
            'html': 'html',
            'css': 'css',
            'json': 'json',
            'md': 'markdown',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c',
            'php': 'php',
            'rb': 'ruby',
            'go': 'go',
            'rs': 'rust'
        };
        return languageMap[ext] || 'plaintext';
    };

    const getFileIcon = (filename) => {
        const ext = filename.split('.').pop()?.toLowerCase();
        const icons = {
            'js': '🟨',
            'jsx': '⚛️',
            'ts': '🔷',
            'tsx': '⚛️',
            'py': '🐍',
            'html': '🌐',
            'css': '🎨',
            'json': '📋',
            'md': '📝',
            'java': '☕',
            'cpp': '⚙️',
            'c': '⚙️',
            'php': '🐘',
            'rb': '💎',
            'go': '🐹',
            'rs': '🦀'
        };
        return icons[ext] || '📄';
    };

    return (
        <div className="file-tree p-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Files</h3>
                <button
                    onClick={() => setIsCreating(true)}
                    className="text-sm bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                >
                    + New
                </button>
            </div>

            {isCreating && (
                <div className="mb-2">
                    <input
                        type="text"
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        placeholder="filename.js"
                        className="w-full px-2 py-1 border rounded text-sm"
                        onKeyPress={(e) => e.key === 'Enter' && handleCreateFile()}
                        autoFocus
                    />
                    <div className="flex space-x-1 mt-1">
                        <button
                            onClick={handleCreateFile}
                            className="text-xs bg-green-500 text-white px-2 py-1 rounded"
                        >
                            Create
                        </button>
                        <button
                            onClick={() => setIsCreating(false)}
                            className="text-xs bg-gray-500 text-white px-2 py-1 rounded"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            <div className="space-y-1">
                {files.map((file) => (
                    <div
                        key={file._id}
                        className={`flex items-center p-2 rounded cursor-pointer ${activeFile?._id === file._id ? 'bg-blue-100 border border-blue-300' : 'hover:bg-gray-100'
                            }`}
                        onClick={() => setActiveFile(file)}
                    >
                        <span className="mr-2">{getFileIcon(file.name)}</span>
                        <span className="flex-1 text-sm">{file.name}</span>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Delete ${file.name}?`)) {
                                    deleteFile(file._id);
                                }
                            }}
                            className="text-red-500 hover:text-red-700 text-xs"
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FileTree;