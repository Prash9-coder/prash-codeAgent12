import React, { useState } from 'react';
import axios from 'axios';

const AIAssistant = ({ code, language, onSuggestion }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('complete');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState('');

    const handleAIAction = async (action) => {
        if (!code.trim()) return;

        setLoading(true);
        setResult('');

        try {
            let endpoint = '';
            let data = { code, language };

            switch (action) {
                case 'complete':
                    endpoint = '/api/ai/complete';
                    break;
                case 'debug':
                    endpoint = '/api/ai/debug';
                    // In real implementation, you'd capture runtime errors
                    data.error = 'Fix any potential issues in this code';
                    break;
                case 'explain':
                    endpoint = '/api/ai/explain';
                    break;
                default:
                    return;
            }

            const response = await axios.post(endpoint, data);
            setResult(response.data.data[action === 'complete' ? 'completion' :
                action === 'debug' ? 'debugInfo' : 'explanation']);

            if (action === 'complete' && onSuggestion) {
                onSuggestion(response.data.data.completion);
            }
        } catch (error) {
            setResult('Error: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-assistant">
            {/* AI Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-4 right-4 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 z-50"
                title="AI Assistant"
            >
                🤖
            </button>

            {/* AI Panel */}
            {isOpen && (
                <div className="fixed bottom-20 right-4 w-96 h-96 bg-white border border-gray-300 rounded-lg shadow-xl z-50 flex flex-col">
                    {/* Header */}
                    <div className="flex justify-between items-center p-4 border-b">
                        <h3 className="font-semibold">AI Assistant</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b">
                        {['complete', 'debug', 'explain'].map((tab) => (
                            <button
                                key={tab}
                                className={`flex-1 py-2 text-sm ${activeTab === tab
                                    ? 'border-b-2 border-purple-500 text-purple-600'
                                    : 'text-gray-600'
                                    }`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab === 'complete' && '💡 Complete'}
                                {tab === 'debug' && '🐛 Debug'}
                                {tab === 'explain' && '📚 Explain'}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4 overflow-auto">
                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                            </div>
                        ) : result ? (
                            <div className="prose prose-sm max-w-none">
                                <pre className="whitespace-pre-wrap text-sm">{result}</pre>
                                {activeTab === 'complete' && (
                                    <button
                                        onClick={() => onSuggestion?.(result)}
                                        className="mt-2 bg-green-500 text-white px-3 py-1 rounded text-sm"
                                    >
                                        Apply Suggestion
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="text-center text-gray-500 h-full flex items-center justify-center">
                                <div>
                                    <p className="mb-4">Click the button below to get AI assistance</p>
                                    <button
                                        onClick={() => handleAIAction(activeTab)}
                                        disabled={!code.trim()}
                                        className="bg-purple-500 text-white px-4 py-2 rounded disabled:opacity-50"
                                    >
                                        {activeTab === 'complete' && 'Get Code Completion'}
                                        {activeTab === 'debug' && 'Debug Code'}
                                        {activeTab === 'explain' && 'Explain Code'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIAssistant;