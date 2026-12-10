import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { adminApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; mot_de_passe: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('portfolio_auth_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('portfolio_auth_token');
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('portfolio_auth_token');
      if (savedToken) {
        try {
          const res = await adminApi.getMe();
          setUser(res.user);
          localStorage.setItem('portfolio_auth_user', JSON.stringify(res.user));
        } catch {
          localStorage.removeItem('portfolio_auth_token');
          localStorage.removeItem('portfolio_auth_user');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: { email: string; mot_de_passe: string }) => {
    setIsLoading(true);
    try {
      const response = await adminApi.login(credentials);
      setToken(response.token);
      setUser(response.user);
      localStorage.setItem('portfolio_auth_token', response.token);
      localStorage.setItem('portfolio_auth_user', JSON.stringify(response.user));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await adminApi.logout();
      }
    } catch {
      // Ignore API logout failure to guarantee local session wipe
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('portfolio_auth_token');
      localStorage.removeItem('portfolio_auth_user');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
