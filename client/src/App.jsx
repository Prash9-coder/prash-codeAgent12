import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import { SocketProvider } from './context/SocketContext';
import LoginForm from './components/LoginForm';
import Dashboard from './pages/Dashboard';
import IDE from './components/IDE/IDE';
import Navbar from './components/Layout/Navbar';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return !user ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <ProjectProvider>
            <div className="App">
              <Routes>
                <Route path="/login" element={
                  <PublicRoute>
                    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                      <LoginForm />
                    </div>
                  </PublicRoute>
                } />

                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-gray-50">
                      <Navbar />
                      <Dashboard />
                    </div>
                  </ProtectedRoute>
                } />

                <Route path="/ide/:projectId" element={
                  <ProtectedRoute>
                    <div className="h-screen">
                      <Navbar />
                      <IDE />
                    </div>
                  </ProtectedRoute>
                } />

                <Route path="/" element={<Navigate to="/dashboard" />} />
              </Routes>
            </div>
          </ProjectProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;