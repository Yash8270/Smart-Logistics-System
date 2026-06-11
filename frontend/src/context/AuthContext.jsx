import React, { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authdata, setauthdata] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    try {
      const authtoken = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      const id = localStorage.getItem('id');
      const email = localStorage.getItem('email');
      const firstName = localStorage.getItem('firstName');
      const lastName = localStorage.getItem('lastName');

      if (authtoken && role) {
        setauthdata({ authtoken, role });
        if (id && email) {
          setUser({ id, email, firstName, lastName, role });
        }
      }
    } catch (error) {
      console.log("Storage load error:", error);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const login_fxn = async (credentials) => {
    try {
      const data = await api.post('/api/auth/login', credentials);
      const token = typeof data === 'string' ? data : data.token;
      const userRole = data.role || 'ADMIN'; 
      
      setauthdata({ authtoken: token, role: userRole });
      localStorage.setItem('token', token);
      localStorage.setItem('role', userRole);

      if (data.id) {
        localStorage.setItem('id', data.id);
        localStorage.setItem('email', data.email);
        localStorage.setItem('firstName', data.firstName);
        localStorage.setItem('lastName', data.lastName);
        setUser({
          id: data.id,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          role: userRole
        });
      }
      
      return { token, role: userRole };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const googleLogin_fxn = async (credential) => {
    try {
      const data = await api.post('/api/auth/google', { idToken: credential });
      const token = typeof data === 'string' ? data : data.token;
      const userRole = data.role || 'CUSTOMER'; 
      
      setauthdata({ authtoken: token, role: userRole });
      localStorage.setItem('token', token);
      localStorage.setItem('role', userRole);

      if (data.id) {
        localStorage.setItem('id', data.id);
        localStorage.setItem('email', data.email);
        localStorage.setItem('firstName', data.firstName);
        localStorage.setItem('lastName', data.lastName);
        setUser({
          id: data.id,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          role: userRole
        });
      }
      
      return { token, role: userRole };
    } catch (error) {
      console.error("Google Login error:", error);
      throw error;
    }
  };

  const register_fxn = async (userData) => {
    try {
      return await api.post('/api/auth/register', userData);
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  };

  const forgotPassword_fxn = async (email) => {
    try {
      return await api.post('/api/auth/forgot-password', { email });
    } catch (error) {
      console.error("Forgot password error:", error);
      throw error;
    }
  };

  const resetPassword_fxn = async (token, newPassword) => {
    try {
      return await api.post('/api/auth/reset-password', { token, newPassword });
    } catch (error) {
      console.error("Reset password error:", error);
      throw error;
    }
  };

  const logout_fxn = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('id');
    localStorage.removeItem('email');
    localStorage.removeItem('firstName');
    localStorage.removeItem('lastName');
    setauthdata(null);
    setUser(null);
    window.location.href = "/auth/login";
  }, []);

  return (
    <AuthContext.Provider value={{ authdata, user, authLoading, login_fxn, googleLogin_fxn, register_fxn, forgotPassword_fxn, resetPassword_fxn, logout_fxn }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
