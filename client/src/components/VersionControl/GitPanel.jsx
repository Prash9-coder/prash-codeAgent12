import React, { useState, useEffect } from 'react';
import { useProject } from '../../context/ProjectContext';

const GitPanel = () => {
    const { currentProject, files } = useProject();
    const [isOpen, setIsOpen] = useState(false);
    const [commitMessage, setCommitMessage] = useState('');
    const [gitStatus, setGitStatus] = useState({});
    const [loading, setLoading] = useState(false);
    const [branch, setBranch] = useState('main');
    const [remoteUrl, setRemoteUrl] = useState('');

    useEffect(() => {
        // Initialize git status
        setGitStatus(simulateGitStatus());
    }, [files]);

    const simulateGitStatus = () => {
        const changes = files.filter(file =>
            file.content && file.content.length > 0
        ).length;

        return {
            changes,
            added: changes,
            modified: 0,
            deleted: 0,
            branch: 'main',
            ahead: 0,
            behind: 0
        };
    };

    const handleCommit = async () => {
        if (!commitMessage.trim()) return;

        setLoading(true);
        try {
            // Simulate git commit
            console.log('Committing changes:', commitMessage);

            // In a real implementation, you would use isomorphic-git:
            /*
            const git = require('isomorphic-git');
            const fs = require('fs');
            
            await git.commit({
              fs,
              dir: '/virtual-workspace',
              message: commitMessage,
              author: { name: 'User', email: 'user@example.com' }
            });
            */

            // Update status
            setGitStatus(prev => ({
                ...prev,
                changes: 0,
                added: 0,
                modified: 0
            }));
            setCommitMessage('');

            alert('Changes committed successfully!');
        } catch (error) {
            console.error('Commit failed:', error);
            alert('Commit failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePush = async () => {
        setLoading(true);
        try {
            // Simulate git push
            console.log('Pushing to remote...');

            // In real implementation:
            /*
            await git.push({
              fs,
              dir: '/virtual-workspace',
              remote: 'origin',
              ref: 'main',
              onAuth: () => ({ username: 'token', password: process.env.GITHUB_TOKEN })
            });
            */

            setGitStatus(prev => ({ ...prev, ahead: 0 }));
            alert('Successfully pushed to remote!');
        } catch (error) {
            console.error('Push failed:', error);
            alert('Push failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePull = async () => {
        setLoading(true);
        try {
            // Simulate git pull
            console.log('Pulling from remote...');

            setGitStatus(prev => ({ ...prev, behind: 0 }));
            alert('Successfully pulled from remote!');
        } catch (error) {
            console.error('Pull failed:', error);
            alert('Pull failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const connectToGitHub = async () => {
        if (!remoteUrl) return;

        try {
            // Simulate connecting to GitHub
            console.log('Connecting to:', remoteUrl);

            // In real implementation, you'd use GitHub API
            setGitStatus(prev => ({
                ...prev,
                remote: remoteUrl,
                connected: true
            }));

            alert('Successfully connected to GitHub!');
        } catch (error) {
            alert('Failed to connect: ' + error.message);
        }
    };

    return (
        <div className="git-panel">
            {/* Git Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
            >
                <span>📚 Git</span>
                {gitStatus.changes > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {gitStatus.changes}
                    </span>
                )}
            </button>

            {/* Git Panel */}
            {isOpen && (
                <div className="absolute top-12 right-4 w-80 bg-white border border-gray-300 rounded-lg shadow-xl z-40">
                    <div className="p-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold">Version Control</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Branch Info */}
                        <div className="mb-4 p-2 bg-gray-100 rounded">
                            <div className="text-sm">
                                <strong>Branch:</strong> {gitStatus.branch}
                            </div>
                            {gitStatus.ahead > 0 && (
                                <div className="text-green-600 text-xs">
                                    ↑ {gitStatus.ahead} ahead
                                </div>
                            )}
                            {gitStatus.behind > 0 && (
                                <div className="text-red-600 text-xs">
                                    ↓ {gitStatus.behind} behind
                                </div>
                            )}
                        </div>

                        {/* Changes */}
                        {gitStatus.changes > 0 && (
                            <div className="mb-4">
                                <h4 className="font-medium mb-2">Changes ({gitStatus.changes})</h4>
                                <div className="text-sm space-y-1">
                                    {files.filter(f => f.content).map(file => (
                                        <div key={file._id} className="flex justify-between items-center">
                                            <span>{file.name}</span>
                                            <span className="text-green-600 text-xs">+</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Commit Section */}
                        <div className="mb-4">
                            <textarea
                                value={commitMessage}
                                onChange={(e) => setCommitMessage(e.target.value)}
                                placeholder="Commit message"
                                className="w-full p-2 border rounded text-sm"
                                rows="2"
                            />
                            <button
                                onClick={handleCommit}
                                disabled={!commitMessage.trim() || loading || gitStatus.changes === 0}
                                className="w-full mt-2 bg-green-500 text-white py-1 rounded disabled:opacity-50"
                            >
                                {loading ? 'Committing...' : 'Commit Changes'}
                            </button>
                        </div>

                        {/* Remote Operations */}
                        <div className="space-y-2">
                            <div className="flex space-x-2">
                                <input
                                    type="text"
                                    value={remoteUrl}
                                    onChange={(e) => setRemoteUrl(e.target.value)}
                                    placeholder="GitHub repo URL"
                                    className="flex-1 p-2 border rounded text-sm"
                                />
                                <button
                                    onClick={connectToGitHub}
                                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                                >
                                    Connect
                                </button>
                            </div>

                            <div className="flex space-x-2">
                                <button
                                    onClick={handlePull}
                                    disabled={loading}
                                    className="flex-1 bg-gray-500 text-white py-1 rounded disabled:opacity-50"
                                >
                                    Pull
                                </button>
                                <button
                                    onClick={handlePush}
                                    disabled={loading || gitStatus.ahead === 0}
                                    className="flex-1 bg-purple-500 text-white py-1 rounded disabled:opacity-50"
                                >
                                    Push
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GitPanel;