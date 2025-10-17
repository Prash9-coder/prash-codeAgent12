import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user } = useAuth();
    const { projects, loadProjects, createProject } = useProject();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '', template: 'blank' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        loadProjects();
    }, []);

    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (!newProject.name.trim()) return;

        setLoading(true);
        try {
            const project = await createProject(newProject.name, newProject.description, newProject.template);
            setShowCreateModal(false);
            setNewProject({ name: '', description: '', template: 'blank' });
            navigate(`/ide/${project._id}`);
        } catch (error) {
            alert('Failed to create project: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const templates = [
        { id: 'blank', name: 'Blank', description: 'Start from scratch', icon: '📄' },
        { id: 'html-css-js', name: 'HTML/CSS/JS', description: 'Web development starter', icon: '🌐' },
        { id: 'react', name: 'React', description: 'React application', icon: '⚛️' },
        { id: 'python', name: 'Python', description: 'Python script', icon: '🐍' },
        { id: 'nodejs', name: 'Node.js', description: 'Express.js API', icon: '🟢' }
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Welcome back, {user?.username}!
                        </h1>
                        <p className="text-gray-600">Your coding workspace</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
                    >
                        <span>+</span>
                        <span>New Project</span>
                    </button>
                </div>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <div
                            key={project._id}
                            className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                            onClick={() => navigate(`/ide/${project._id}`)}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-semibold text-gray-900">{project.name}</h3>
                                <span className="text-sm text-gray-500">
                                    {new Date(project.updatedAt).toLocaleDateString()}
                                </span>
                            </div>

                            {project.description && (
                                <p className="text-gray-600 mb-4">{project.description}</p>
                            )}

                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                    <span>📁 {project.files?.length || 0} files</span>
                                    {project.deployment?.status === 'deployed' && (
                                        <span className="text-green-600">🚀 Deployed</span>
                                    )}
                                </div>
                                <div className="text-sm text-gray-400">
                                    {project.template}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Empty State */}
                    {projects.length === 0 && (
                        <div className="col-span-full text-center py-12">
                            <div className="text-6xl mb-4">👨‍💻</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No projects yet
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Create your first project to start coding
                            </p>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
                            >
                                Create Project
                            </button>
                        </div>
                    )}
                </div>

                {/* Create Project Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-md w-full p-6">
                            <h2 className="text-2xl font-bold mb-4">Create New Project</h2>

                            <form onSubmit={handleCreateProject}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Project Name
                                    </label>
                                    <input
                                        type="text"
                                        value={newProject.name}
                                        onChange={(e) => setNewProject(prev => ({ ...prev, name: e.target.value }))}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="My Awesome Project"
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description (Optional)
                                    </label>
                                    <textarea
                                        value={newProject.description}
                                        onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Describe your project..."
                                        rows="3"
                                    />
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Template
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {templates.map((template) => (
                                            <div
                                                key={template.id}
                                                className={`border rounded-lg p-3 cursor-pointer transition-colors ${newProject.template === template.id
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-gray-300 hover:border-gray-400'
                                                    }`}
                                                onClick={() => setNewProject(prev => ({ ...prev, template: template.id }))}
                                            >
                                                <div className="text-lg mb-1">{template.icon}</div>
                                                <div className="font-medium text-sm">{template.name}</div>
                                                <div className="text-xs text-gray-500">{template.description}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 py-3 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                                    >
                                        {loading ? 'Creating...' : 'Create Project'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;