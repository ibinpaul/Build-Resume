import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // If using Axios, ensure auth headers are passed
          const response = await api.get('/auth/me');
          const userData = response.data?.user || response.user || response;
          
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
          console.error("Auth check failed:", error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (credentials) => {
    const data = await api.post('/auth/login', credentials);

    const token = data.token || data.accessToken;
    const userData = data.user || data.data?.user || data;

    if (token) {
      localStorage.setItem('token', token);
    }
    
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);

    return data;
  };

  const register = async (userData) => {
    const data = await api.post('/auth/register', userData);

    const token = data.token || data.accessToken;
    const userPayload = data.user || data.data?.user || data;

    if (token) {
      localStorage.setItem('token', token);
    }
    
    localStorage.setItem('user', JSON.stringify(userPayload));
    setUser(userPayload);

    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);