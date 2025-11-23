import React, { createContext, useContext, useState, useEffect } from 'react';
import { initSocket, disconnectSocket } from '../socket';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socketInitialized, setSocketInitialized] = useState(false);

  // Initialize on mount: restore token from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      // Socket will be initialized in the next effect
    }

    setLoading(false);
  }, []);

  // Initialize socket when token is set
  useEffect(() => {
    let isMounted = true;

    const setupSocket = async () => {
      if (token && !socketInitialized) {
        try {
          await initSocket(token);
          if (isMounted) {
            setSocketInitialized(true);
          }
        } catch (error) {
          console.error('Failed to initialize socket:', error.message);
          // Will retry on reconnection
        }
      }
    };

    setupSocket();

    return () => {
      isMounted = false;
    };
  }, [token, socketInitialized]);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setSocketInitialized(false); // Reset socket flag for new token
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setSocketInitialized(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    disconnectSocket();
  };

  const value = {
    user,
    token,
    loading,
    socketInitialized,
    login,
    logout,
    isAuthenticated: !!token,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
