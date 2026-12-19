import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from './auth-context';
import {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getUserData,
  setUserData,
  removeUserData,
} from '../utils/cookies';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getAuthToken());
  const [user, setUser] = useState(() => getUserData());

  const isAuth = !!token;

  useEffect(() => {
    if (token) {
      setAuthToken(token);
    } else {
      removeAuthToken();
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      setUserData(user);
    } else {
      removeUserData();
    }
  }, [user]);

  useEffect(() => {
    const handleAuthExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('maaza:auth-expired', handleAuthExpired);
    return () => window.removeEventListener('maaza:auth-expired', handleAuthExpired);
  }, []);

  const login = async (username, password) => {
    const apiUrl = import.meta.env.VITE_API_URL || '';
    try {
      const response = await axios.post(
        `${apiUrl}/api/login`,
        { username: username.trim(), password },
        { headers: { 'Content-Type': 'application/json' }, timeout: 15000 }
      );

      const data = response.data;
      if (data && data.success && data.token) {
        setToken(data.token);
        setUser(data.user);
        return { success: true, user: data.user };
      }

      return { success: false, message: data?.message || 'Invalid username or password' };
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to reach server. Please try again.';
      return { success: false, message: errMsg };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    removeAuthToken();
    removeUserData();
  };

  const updateUserSession = (newToken, newUserData) => {
    if (newToken) setToken(newToken);
    if (newUserData) setUser(newUserData);
  };

  const getAuthHeaders = () => {
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuth,
        login,
        logout,
        updateUserSession,
        getAuthHeaders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
