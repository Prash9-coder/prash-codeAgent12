import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const ProjectContext = createContext();

export const useProject = () => {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProject must be used within a ProjectProvider');
    }
    return context;
};

export const ProjectProvider = ({ children }) => {
    const [projects, setProjects] = useState([]);
    const [currentProject, setCurrentProject] = useState(null);
    const [files, setFiles] = useState([]);
    const [activeFile, setActiveFile] = useState(null);
    const [loading, setLoading] = useState(false);

    // Load user's projects
    const loadProjects = async () => {
        try {
            const response = await axios.get('/api/projects');
            setProjects(response.data.data.projects);
        } catch (error) {
            console.error('Failed to load projects:', error);
        }
    };

    // Load project details
    const loadProject = async (projectId) => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/projects/${projectId}`);
            const project = response.data.data.project;
            setCurrentProject(project);
            setFiles(project.files);
            setActiveFile(project.files[0] || null);
        } catch (error) {
            console.error('Failed to load project:', error);
        } finally {
            setLoading(false);
        }
    };

    // Create new project
    const createProject = async (name, description, template = 'blank') => {
        try {
            const response = await axios.post('/api/projects', {
                name,
                description,
                template
            });
            const newProject = response.data.data.project;
            setProjects(prev => [...prev, newProject]);
            return newProject;
        } catch (error) {
            console.error('Failed to create project:', error);
            throw error;
        }
    };

    // Update file content
    const updateFileContent = async (fileId, content, saveToServer = true) => {
        setFiles(prev =>
            prev.map(file =>
                file._id === fileId ? { ...file, content } : file
            )
        );

        if (saveToServer) {
            try {
                await axios.patch(`/api/projects/${currentProject._id}/files/${fileId}`, {
                    content
                });
            } catch (error) {
                console.error('Failed to save file:', error);
            }
        }

        if (activeFile?._id === fileId) {
            setActiveFile(prev => ({ ...prev, content }));
        }
    };

    // Create new file
    const createFile = async (filename) => {
        try {
            const response = await axios.post(`/api/projects/${currentProject._id}/files`, {
                name: filename,
                content: '',
                language: getLanguageFromFilename(filename)
            });
            const newFile = response.data.data.file;
            setFiles(prev => [...prev, newFile]);
            setActiveFile(newFile);
            return newFile;
        } catch (error) {
            console.error('Failed to create file:', error);
            throw error;
        }
    };

    // Delete file
    const deleteFile = async (fileId) => {
        try {
            await axios.delete(`/api/projects/${currentProject._id}/files/${fileId}`);
            setFiles(prev => prev.filter(file => file._id !== fileId));
            if (activeFile?._id === fileId) {
                setActiveFile(files[0] || null);
            }
        } catch (error) {
            console.error('Failed to delete file:', error);
        }
    };

    const getLanguageFromFilename = (filename) => {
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

    const value = {
        projects,
        currentProject,
        files,
        activeFile,
        loading,
        loadProjects,
        loadProject,
        createProject,
        updateFileContent,
        createFile,
        deleteFile,
        setActiveFile
    };

    return (
        <ProjectContext.Provider value={value}>
            {children}
        </ProjectContext.Provider>
    );
};