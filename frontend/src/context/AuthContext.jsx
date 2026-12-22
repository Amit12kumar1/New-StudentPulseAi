import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const buildLocalUser = (identifier, userType = 'student') => {
  const clean = (identifier || 'Guest').trim();
  const isEmail = clean.includes('@');
  const displayName = isEmail
    ? clean.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : clean;
  return {
    id: 0,
    name: displayName || 'Guest User',
    email: isEmail ? clean.toLowerCase() : `${clean.toLowerCase().replace(/[^a-z0-9._-]+/g, '') || 'guest'}@studentpulse.local`,
    user_type: userType,
    is_local: true,
    created_at: new Date().toISOString(),
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('studentpulse_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('studentpulse_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('studentpulse_token');
      if (storedToken === 'local_guest') {
        setLoading(false);
        return;
      }
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
          localStorage.setItem('studentpulse_user', JSON.stringify(res.data));
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const simpleLogin = async (identifier, userType = 'student') => {
    const cleanId = (identifier || '').trim() || 'Guest User';
    try {
      const res = await api.post('/auth/simple-login', {
        identifier: cleanId,
        user_type: userType,
      });
      if (res.data?.access_token && res.data?.user) {
        const { access_token, user: loggedUser } = res.data;
        localStorage.setItem('studentpulse_token', access_token);
        localStorage.setItem('studentpulse_user', JSON.stringify(loggedUser));
        setToken(access_token);
        setUser(loggedUser);
        return loggedUser;
      }
      throw new Error('Unexpected auth response');
    } catch {
      // Fallback when static host (e.g. Netlify without backend URL) cannot reach /api
      const localUser = buildLocalUser(cleanId, userType);
      localStorage.setItem('studentpulse_token', 'local_guest');
      localStorage.setItem('studentpulse_user', JSON.stringify(localUser));
      setToken('local_guest');
      setUser(localUser);
      return localUser;
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { access_token, user: loggedUser } = res.data;
    localStorage.setItem('studentpulse_token', access_token);
    localStorage.setItem('studentpulse_user', JSON.stringify(loggedUser));
    setToken(access_token);
    setUser(loggedUser);
    return loggedUser;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { access_token, user: newUser } = res.data;
    localStorage.setItem('studentpulse_token', access_token);
    localStorage.setItem('studentpulse_user', JSON.stringify(newUser));
    setToken(access_token);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('studentpulse_token');
    localStorage.removeItem('studentpulse_user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (localStorage.getItem('studentpulse_token') === 'local_guest') return;
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      localStorage.setItem('studentpulse_user', JSON.stringify(res.data));
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, simpleLogin, login, register, logout, refreshUser }}>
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
