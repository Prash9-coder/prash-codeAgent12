import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useProject } from '../../context/ProjectContext';
import { useNavigate, useLocation } from 'react-router-dom';
import GitPanel from '../VersionControl/GitPanel';
import PackageManager from '../Packages/PackageManager';
import DeployButton from '../Deployment/DeployButton';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { currentProject } = useProject();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isInIDE = location.pathname.includes('/ide/');

    return (
        <nav className="bg-gray-800 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Left side */}
                    <div className="flex items-center space-x-4">
                        <div
                            className="flex items-center space-x-2 cursor-pointer"
                            onClick={() => navigate('/dashboard')}
                        >
                            <span className="text-2xl">⚡</span>
                            <span className="font-bold text-xl">Replit Clone</span>
                        </div>

                        {currentProject && (
                            <div className="flex items-center space-x-2">
                                <span className="text-gray-400">/</span>
                                <span className="font-medium">{currentProject.name}</span>
                            </div>
                        )}
                    </div>

                    {/* Center - IDE Tools */}
                    {isInIDE && currentProject && (
                        <div className="flex items-center space-x-4">
                            <GitPanel />
                            <PackageManager />
                            <DeployButton />
                        </div>
                    )}

                    {/* Right side */}
                    <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-300">
                            Welcome, {user?.username}
                        </div>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-3 py-2 rounded hover:bg-gray-700 transition-colors"
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={handleLogout}
                            className="px-3 py-2 rounded hover:bg-gray-700 transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;