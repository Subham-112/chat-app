import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useChat } from './context/ChatContext';
import { initSocket, disconnectSocket } from './socket';
import Login from './pages/Login';
import Conversations from './pages/Conversations';
import ChatWindow from './pages/ChatWindow';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AppContent = () => {
  const { isAuthenticated, token, user } = useAuth();
  const { reset } = useChat();

  // Initialize socket when user logs in
  useEffect(() => {
    if (isAuthenticated && token) {
      initSocket(token);
    }

    return () => {
      if (!isAuthenticated) {
        disconnectSocket();
      }
    };
  }, [isAuthenticated, token]);

  // Reset chat state on logout
  useEffect(() => {
    if (!isAuthenticated) {
      reset();
    }
  }, [isAuthenticated, reset]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/conversations"
        element={
          <ProtectedRoute>
            <div className="flex h-screen">
              <div className="w-full md:w-96 border-r border-gray-200 bg-white">
                <Conversations />
              </div>
              <div className="hidden md:flex flex-1 bg-gray-50">
                <div className="w-full text-center flex items-center justify-center">
                  <p className="text-gray-500">Select a conversation</p>
                </div>
              </div>
            </div>
          </ProtectedRoute>
        }
      />

      <Route
        path="/chat/:conversationId"
        element={
          <ProtectedRoute>
            <div className="flex h-screen">
              <div className="hidden md:flex md:w-96 border-r border-gray-200 bg-white">
                <Conversations />
              </div>
              <div className="w-full flex-1">
                <ChatWindow />
              </div>
            </div>
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<Navigate to="/conversations" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true, }}>
      <AppContent />
    </Router>
  );
}

export default App;