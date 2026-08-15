import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and check existing cookie session
  useEffect(() => {
    const initAuth = async () => {
      try {
        const response = await authService.getCurrentUser();
        if (response.success && response.user) {
          setUser(response.user);
        }
      } catch (error) {
        console.log('No active session or token invalid.');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await authService.login({ email, password });
      if (response.success && response.user) {
        setUser(response.user);
        return { success: true };
      }
      return { success: false, message: 'Invalid credentials payload.' };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Login failed. Please try again.';
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (name, email, password, role = 'user', avatar = '') => {
    try {
      setLoading(true);
      const response = await authService.register({ name, email, password, role, avatar });
      if (response.success && response.user) {
        setUser(response.user);
        return { success: true };
      }
      return { success: false, message: 'Registration failed.' };
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Registration failed. Please try again.';
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      setLoading(true);
      await authService.logout();
      setUser(null);
      return { success: true };
    } catch (error) {
      console.error('Logout API failed:', error.message);
      // Hard reset state anyway
      setUser(null);
      return { success: true };
    } finally {
      setLoading(false);
    }
  };

  // Manually refresh current user data (e.g. after profile saves)
  const refreshUser = async () => {
    try {
      const response = await authService.getCurrentUser();
      if (response.success && response.user) {
        setUser(response.user);
      }
    } catch (error) {
      setUser(null);
    }
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      loading,
      login,
      register,
      logout,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
