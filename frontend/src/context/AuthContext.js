import React, { createContext, useCallback, useEffect, useState } from 'react';
import { setSessionExpiredHandler } from '../services/api';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateAccountSettings,
} from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  const refreshUser = useCallback(async () => {
    try {
      const data = await getCurrentUser();
      setUser(data.user || null);
      setSessionMessage('');
      return data.user || null;
    } catch (_err) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSessionExpiredHandler((msg) => {
      setUser(null);
      setSessionMessage(msg || 'Your session has expired. Please log in again.');
    });

    refreshUser();

    return () => {
      setSessionExpiredHandler(null);
    };
  }, [refreshUser]);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    setUser(data.user);
    setSessionMessage('');
    return data;
  }, []);

  const login = useCallback(async (payload) => {
    const data = await loginUser(payload);
    setUser(data.user);
    setSessionMessage('');
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setSessionMessage('');
    }
  }, []);

  const updateAccount = useCallback(async (payload) => {
    const data = await updateAccountSettings(payload);
    if (data.user) {
      setUser(data.user);
    }
    return data;
  }, []);

  const updateUserState = useCallback((updatedProfile) => {
    setUser(updatedProfile);
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        sessionMessage,
        clearSessionMessage,
        register,
        login,
        logout,
        refreshUser,
        updateAccount,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
