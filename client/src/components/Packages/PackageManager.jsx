import React, { useState } from 'react';
import axios from 'axios';
import { useProject } from '../../context/ProjectContext';

const PackageManager = () => {
    const { currentProject } = useProject();
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('npm');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedPackages, setSelectedPackages] = useState([]);
    const [installing, setInstalling] = useState(false);
    const [installedPackages, setInstalledPackages] = useState([]);

    const searchPackages = async () => {
        if (!searchQuery.trim()) return;

        try {
            const response = await axios.get(`/api/packages/npm/search?query=${searchQuery}`);
            setSearchResults(response.data.data.packages);
        } catch (error) {
            console.error('Search failed:', error);
            alert('Search failed: ' + error.message);
        }
    };

    const togglePackage = (pkg) => {
        setSelectedPackages(prev =>
            prev.includes(pkg.name)
                ? prev.filter(name => name !== pkg.name)
                : [...prev, pkg.name]
        );
    };

    const installPackages = async () => {
        if (selectedPackages.length === 0) return;

        setInstalling(true);
        try {
            const endpoint = activeTab === 'npm' ? '/npm/install' : '/pip/install';
            await axios.post(`/api/packages${endpoint}`, {
                packages: selectedPackages,
                projectId: currentProject?._id
            });

            setInstalledPackages(prev => [...prev, ...selectedPackages]);
            setSelectedPackages([]);
            setSearchResults([]);
            setSearchQuery('');

            alert(`Successfully installed: ${selectedPackages.join(', ')}`);
        } catch (error) {
            alert('Installation failed: ' + error.message);
        } finally {
            setInstalling(false);
        }
    };

    return (
        <div className="package-manager">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
                <span>📦 Packages</span>
            </button>

            {isOpen && (
                <div className="absolute top-12 right-4 w-96 bg-white border border-gray-300 rounded-lg shadow-xl z-40">
                    <div className="p-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold">Package Manager</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b mb-4">
                            {['npm', 'pip'].map((tab) => (
                                <button
                                    key={tab}
                                    className={`flex-1 py-2 text-sm ${activeTab === tab
                                        ? 'border-b-2 border-blue-500 text-blue-600'
                                        : 'text-gray-600'
                                        }`}
                                    onClick={() => setActiveTab(tab)}
                                >
                                    {tab === 'npm' ? '📦 NPM' : '🐍 Pip'}
                                </button>
                            ))}
                        </div>

                        {/* Search */}
                        <div className="flex space-x-2 mb-4">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`Search ${activeTab} packages...`}
                                className="flex-1 p-2 border rounded text-sm"
                                onKeyPress={(e) => e.key === 'Enter' && searchPackages()}
                            />
                            <button
                                onClick={searchPackages}
                                className="bg-blue-500 text-white px-3 py-2 rounded text-sm"
                            >
                                Search
                            </button>
                        </div>

                        {/* Search Results */}
                        {searchResults.length > 0 && (
                            <div className="mb-4 max-h-40 overflow-auto">
                                <h4 className="font-medium mb-2">Search Results</h4>
                                <div className="space-y-2">
                                    {searchResults.map((pkg) => (
                                        <div
                                            key={pkg.name}
                                            className="flex items-center justify-between p-2 border rounded"
                                        >
                                            <div className="flex-1">
                                                <div className="font-medium">{pkg.name}</div>
                                                <div className="text-xs text-gray-600">{pkg.description}</div>
                                                <div className="text-xs text-gray-500">
                                                    v{pkg.version} • {pkg.downloads} downloads
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={selectedPackages.includes(pkg.name)}
                                                onChange={() => togglePackage(pkg)}
                                                className="ml-2"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Selected Packages */}
                        {selectedPackages.length > 0 && (
                            <div className="mb-4">
                                <h4 className="font-medium mb-2">Selected for Installation</h4>
                                <div className="flex flex-wrap gap-1">
                                    {selectedPackages.map((pkg) => (
                                        <span
                                            key={pkg}
                                            className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm"
                                        >
                                            {pkg}
                                        </span>
                                    ))}
                                </div>
                                <button
                                    onClick={installPackages}
                                    disabled={installing}
                                    className="w-full mt-2 bg-green-500 text-white py-2 rounded disabled:opacity-50"
                                >
                                    {installing ? 'Installing...' : `Install ${selectedPackages.length} packages`}
                                </button>
                            </div>
                        )}

                        {/* Installed Packages */}
                        {installedPackages.length > 0 && (
                            <div>
                                <h4 className="font-medium mb-2">Installed Packages</h4>
                                <div className="flex flex-wrap gap-1">
                                    {installedPackages.map((pkg) => (
                                        <span
                                            key={pkg}
                                            className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm"
                                        >
                                            {pkg}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PackageManager;