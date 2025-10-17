import React, { useState } from 'react';
import axios from 'axios';
import { useProject } from '../../context/ProjectContext';

const DeployButton = () => {
    const { currentProject } = useProject();
    const [deploying, setDeploying] = useState(false);
    const [deployment, setDeployment] = useState(null);

    const handleDeploy = async () => {
        if (!currentProject) return;

        setDeploying(true);
        try {
            const response = await axios.post(`/api/projects/${currentProject._id}/deploy`);
            setDeployment(response.data.data.deployment);
        } catch (error) {
            console.error('Deployment failed:', error);
            alert('Deployment failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setDeploying(false);
        }
    };

    const checkDeploymentStatus = async () => {
        if (!currentProject) return;

        try {
            const response = await axios.get(`/api/projects/${currentProject._id}/deployment`);
            setDeployment(response.data.data.deployment);
        } catch (error) {
            console.error('Failed to check deployment status:', error);
        }
    };

    return (
        <div className="flex items-center space-x-2">
            {deployment?.url ? (
                <div className="flex items-center space-x-2">
                    <span className="text-sm text-green-600">✅ Deployed</span>
                    <a
                        href={deployment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-500 hover:underline"
                    >
                        View Live
                    </a>
                    <button
                        onClick={handleDeploy}
                        className="text-sm bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600"
                    >
                        Redeploy
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleDeploy}
                    disabled={deploying || !currentProject}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 flex items-center space-x-2"
                >
                    {deploying ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Deploying...</span>
                        </>
                    ) : (
                        <span>🚀 Deploy</span>
                    )}
                </button>
            )}
        </div>
    );
};

export default DeployButton;