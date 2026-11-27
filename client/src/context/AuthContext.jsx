import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

const extractErrorMessage = (err, fallback) => {
  const data = err?.response?.data;

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const joined = data.errors
        .map((item) => (typeof item === 'string' ? item : item?.message))
        .filter(Boolean)
        .join(', ');
      if (joined) return joined;
    }
  }

  if (typeof data === 'string' && data.trim()) {
    const trimmed = data.trim();
    // If a proxy or server returned an HTML error page, surface the HTTP status instead of raw markup
    if (/^\s*</.test(trimmed)) {
      const status = err.response?.status;
      const statusText = err.response?.statusText;
      return status
        ? `${fallback} (HTTP ${status}${statusText ? `: ${statusText}` : ''})`
        : fallback;
    }
    return trimmed;
  }

  if (err?.response?.status) {
    const statusText = err.response.statusText ? `: ${err.response.statusText}` : '';
    return `${fallback} (HTTP ${err.response.status}${statusText})`;
  }

  if (err?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }

  if (err?.request && !err?.response) {
    return `Cannot reach server (${err.message || 'Network Error'}). Please ensure the backend is running.`;
  }

  return err?.message || fallback;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // authLoading=true until we've verified (or invalidated) the stored token
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  // Verify token with server on mount
  useEffect(() => {
    const token = localStorage.getItem('kc_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('kc_user', JSON.stringify(res.data));
      })
      .catch(() => {
        // Token invalid or expired — clear session
        localStorage.removeItem('kc_token');
        localStorage.removeItem('kc_user');
        setUser(null);
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, []);

  // Listen for 401 events from axios interceptor to clear React state immediately
  useEffect(() => {
    const handleForceLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, []);

  const register = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', data);
      const { token, ...userData } = res.data;
      localStorage.setItem('kc_token', token);
      localStorage.setItem('kc_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true };
    } catch (err) {
      return { success: false, message: extractErrorMessage(err, 'Registration failed') };
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: typeof email === 'string' ? email.trim().toLowerCase() : email,
        password,
      });
      const { token, ...userData } = res.data;
      localStorage.setItem('kc_token', token);
      localStorage.setItem('kc_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true };
    } catch (err) {
      return { success: false, message: extractErrorMessage(err, 'Login failed') };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('kc_token');
    localStorage.removeItem('kc_user');
    setUser(null);
  }, []);

  const updateUser = (data) => {
    const updated = { ...user, ...data };
    localStorage.setItem('kc_user', JSON.stringify(updated));
    setUser(updated);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      const updated = { ...user, ...res.data };
      localStorage.setItem('kc_user', JSON.stringify(updated));
      setUser(updated);
    } catch (err) {
      console.error('Failed to refresh user', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, authLoading, register, login, logout, updateUser, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
