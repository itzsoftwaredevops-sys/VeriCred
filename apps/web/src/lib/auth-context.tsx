'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiClient } from './api';
import { UserRole } from '@vericred/shared-types';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  matricNumber?: string | null;
  walletAddress?: string | null;
  institutionId?: string | null;
  institution?: {
    id: string;
    name: string;
    code: string;
    issuerAddress: string;
  } | null;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem('vericred_access_token');
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const { data } = await apiClient.get('/auth/me');
      setUser(data);
      localStorage.setItem('vericred_user', JSON.stringify(data));
    } catch {
      setUser(null);
      localStorage.removeItem('vericred_access_token');
      localStorage.removeItem('vericred_refresh_token');
      localStorage.removeItem('vericred_user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Attempt hydration from stored user first for instant rendering
    const cachedUser = localStorage.getItem('vericred_user');
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch {
        // ignore JSON parse error
      }
    }
    fetchProfile();
  }, [fetchProfile]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      localStorage.setItem('vericred_access_token', data.accessToken);
      localStorage.setItem('vericred_refresh_token', data.refreshToken);
      localStorage.setItem('vericred_user', JSON.stringify(data.user));
      setUser(data.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('vericred_refresh_token');
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch {
      // Ignore network failures on logout
    } finally {
      localStorage.removeItem('vericred_access_token');
      localStorage.removeItem('vericred_refresh_token');
      localStorage.removeItem('vericred_user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshProfile: fetchProfile,
      }}
    >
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
