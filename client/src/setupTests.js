import '@testing-library/jest-dom';

// Mock Monaco Editor
jest.mock('@monaco-editor/react', () => {
    return {
        __esModule: true,
        default: function MonacoEditor({ value, onChange, language }) {
            return (
                <textarea
                    data-testid="monaco-editor"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    data-language={language}
                />
            );
        }
    };
});

// Mock Socket.io
jest.mock('socket.io-client', () => {
    return {
        io: jest.fn(() => ({
            on: jest.fn(),
            emit: jest.fn(),
            off: jest.fn(),
            disconnect: jest.fn(),
        }))
    };
});