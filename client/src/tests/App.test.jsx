import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../App';

// Mock the auth context
jest.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        user: null,
        loading: false,
        login: jest.fn(),
        register: jest.fn(),
        logout: jest.fn()
    }),
    AuthProvider: ({ children }) => children
}));

test('renders login page by default', () => {
    render(
        <BrowserRouter>
            <App />
        </BrowserRouter>
    );

    expect(screen.getByText(/login/i)).toBeInTheDocument();
});

test('renders without crashing', () => {
    render(
        <BrowserRouter>
            <App />
        </BrowserRouter>
    );

    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
});