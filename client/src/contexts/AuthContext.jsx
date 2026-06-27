import React, { createContext, useState, useEffect, useContext } from 'react';
import ApiClient from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('qm_token');
      if (token) {
        try {
          const res = await ApiClient.get('/auth/profile');
          if (res.success) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Failed to load profile with stored token:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await ApiClient.post('/auth/login', { email, password });
      if (res.success && res.token) {
        localStorage.setItem('qm_token', res.token);
        setUser(res.user);
        return res;
      } else {
        throw new Error(res.error || 'Login failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, name) => {
    setLoading(true);
    try {
      const res = await ApiClient.post('/auth/register', { email, password, name });
      if (res.success && res.token) {
        localStorage.setItem('qm_token', res.token);
        setUser(res.user);
        return res;
      } else {
        throw new Error(res.error || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('qm_token');
    setUser(null);
  };

  const updateProfile = async (data) => {
    const res = await ApiClient.put('/auth/profile', data);
    if (res.success) {
      setUser(res.user);
    }
    return res;
  };

  const deleteAccount = async () => {
    const res = await ApiClient.delete('/auth/profile');
    if (res.success) {
      logout();
    }
    return res;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
