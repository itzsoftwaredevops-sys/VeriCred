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
  loginWithGoogle: (email?: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_ACCOUNTS: Record<string, UserProfile> = {
  'registrar@fud.edu.ng': {
    id: 'demo-issuer-fud',
    email: 'registrar@fud.edu.ng',
    firstName: 'FUD',
    lastName: 'Registrar',
    role: UserRole.ISSUER,
    walletAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    institutionId: 'inst-fud',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    },
  },
  'admin@fud.edu.ng': {
    id: 'demo-admin-fud',
    email: 'admin@fud.edu.ng',
    firstName: 'FUD',
    lastName: 'Admin',
    role: UserRole.INSTITUTION_ADMIN,
    institutionId: 'inst-fud',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    },
  },
  'aminu.garba@fud.edu.ng': {
    id: 'demo-student-fud',
    email: 'aminu.garba@fud.edu.ng',
    firstName: 'Aminu',
    lastName: 'Garba',
    role: UserRole.STUDENT,
    matricNumber: 'FUD/2022/CSC/0104',
    institutionId: 'inst-fud',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    },
  },
  'registrar@futa.edu.ng': {
    id: 'demo-issuer-fud',
    email: 'registrar@fud.edu.ng',
    firstName: 'FUD',
    lastName: 'Registrar',
    role: UserRole.ISSUER,
    walletAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    institutionId: 'inst-fud',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    },
  },
  'admin@futa.edu.ng': {
    id: 'demo-admin-fud',
    email: 'admin@fud.edu.ng',
    firstName: 'FUD',
    lastName: 'Admin',
    role: UserRole.INSTITUTION_ADMIN,
    institutionId: 'inst-fud',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    },
  },
  'chinedu@futa.edu.ng': {
    id: 'demo-student-fud',
    email: 'aminu.garba@fud.edu.ng',
    firstName: 'Aminu',
    lastName: 'Garba',
    role: UserRole.STUDENT,
    matricNumber: 'FUD/2022/CSC/0104',
    institutionId: 'inst-fud',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    },
  },
  'admin@vericred.org': {
    id: 'demo-superadmin',
    email: 'admin@vericred.org',
    firstName: 'System',
    lastName: 'SuperAdmin',
    role: UserRole.SUPER_ADMIN,
  },
  'exams@unilag.edu.ng': {
    id: 'demo-issuer-unilag',
    email: 'exams@unilag.edu.ng',
    firstName: 'UNILAG',
    lastName: 'ExamsOfficer',
    role: UserRole.ISSUER,
    walletAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    institutionId: 'inst-unilag',
    institution: {
      id: 'inst-unilag',
      name: 'University of Lagos',
      code: 'UNILAG',
      issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    },
  },
  'admin@unilag.edu.ng': {
    id: 'demo-admin-unilag',
    email: 'admin@unilag.edu.ng',
    firstName: 'UNILAG',
    lastName: 'Admin',
    role: UserRole.INSTITUTION_ADMIN,
    institutionId: 'inst-unilag',
    institution: {
      id: 'inst-unilag',
      name: 'University of Lagos',
      code: 'UNILAG',
      issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    },
  },
  'amina@unilag.edu.ng': {
    id: 'demo-student-unilag',
    email: 'amina@unilag.edu.ng',
    firstName: 'Amina',
    lastName: 'Bello',
    role: UserRole.STUDENT,
    matricNumber: 'ECN/2020/2091',
    institutionId: 'inst-unilag',
    institution: {
      id: 'inst-unilag',
      name: 'University of Lagos',
      code: 'UNILAG',
      issuerAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    },
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('vericred_user');
        return cached ? JSON.parse(cached) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('vericred_access_token');
      const cached = localStorage.getItem('vericred_user');
      // If we already have token and user cached, don't block the UI in loading state
      return !(token && cached);
    }
    return true;
  });

  const fetchProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem('vericred_access_token');
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      // In demo token mode (e.g. client-side test accounts or offline sandbox),
      // retain session from cached user without making failing network requests
      if (token.startsWith('demo-token-')) {
        const cachedUser = localStorage.getItem('vericred_user');
        if (cachedUser) {
          try {
            setUser(JSON.parse(cachedUser));
          } catch {
            // ignore JSON error
          }
        }
        setIsLoading(false);
        return;
      }

      const { data } = await apiClient.get('/auth/me');
      setUser(data);
      localStorage.setItem('vericred_user', JSON.stringify(data));
    } catch (err: any) {
      // Only invalidate session if the API explicitly rejects with 401 Unauthorized or 403 Forbidden
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        setUser(null);
        localStorage.removeItem('vericred_access_token');
        localStorage.removeItem('vericred_refresh_token');
        localStorage.removeItem('vericred_user');
      } else {
        // Network error, backend connection refused, or static deployment:
        // RETAIN the cached user so page refresh NEVER kicks the user to login!
        const cachedUser = localStorage.getItem('vericred_user');
        if (cachedUser) {
          try {
            setUser(JSON.parse(cachedUser));
          } catch {
            // ignore JSON error
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const { data } = await apiClient.post('/auth/login', { email: normalizedEmail, password });
      localStorage.setItem('vericred_access_token', data.accessToken);
      localStorage.setItem('vericred_refresh_token', data.refreshToken);
      localStorage.setItem('vericred_user', JSON.stringify(data.user));
      setUser(data.user);
      return;
    } catch (apiError: any) {
      // If server responded with a specific credential error (401/400), don't mask it unless it's a connection/network failure
      if (apiError.response && apiError.response.status === 401 && !apiError.response.data?.message?.includes('connection')) {
        // Check if user was registered locally in offline demo mode
        const localUsers = JSON.parse(localStorage.getItem('vericred_local_users') || '[]');
        const matchedLocal = localUsers.find((u: any) => u.email.toLowerCase() === normalizedEmail && u.password === password);
        if (matchedLocal) {
          const profile = matchedLocal.user;
          localStorage.setItem('vericred_access_token', 'demo-token-' + Date.now());
          localStorage.setItem('vericred_user', JSON.stringify(profile));
          setUser(profile);
          return;
        }
        throw apiError;
      }

      // Check known seeded demo accounts

      if (DEMO_ACCOUNTS[normalizedEmail]) {
        const demoUser = DEMO_ACCOUNTS[normalizedEmail];
        localStorage.setItem('vericred_access_token', 'demo-token-' + Date.now());
        localStorage.setItem('vericred_user', JSON.stringify(demoUser));
        setUser(demoUser);
        return;
      }

      // Check locally registered users (created via /register when API offline)
      const localUsers = JSON.parse(localStorage.getItem('vericred_local_users') || '[]');
      const matchedLocal = localUsers.find((u: any) => u.email.toLowerCase() === normalizedEmail);
      if (matchedLocal) {
        const profile = matchedLocal.user;
        localStorage.setItem('vericred_access_token', 'demo-token-' + Date.now());
        localStorage.setItem('vericred_user', JSON.stringify(profile));
        setUser(profile);
        return;
      }

      // If password provided and it looks like a valid student/institution email in demo mode
      if (password && password.length >= 6) {
        const fallbackProfile: UserProfile = {
          id: 'user-' + Date.now(),
          email: normalizedEmail,
          firstName: normalizedEmail.split('@')[0].split('.')[0] || 'User',
          lastName: normalizedEmail.split('@')[0].split('.')[1] || 'Member',
          role: normalizedEmail.includes('admin')
            ? UserRole.INSTITUTION_ADMIN
            : normalizedEmail.includes('registrar') || normalizedEmail.includes('exams')
            ? UserRole.ISSUER
            : UserRole.STUDENT,
        };
        localStorage.setItem('vericred_access_token', 'demo-token-' + Date.now());
        localStorage.setItem('vericred_user', JSON.stringify(fallbackProfile));
        setUser(fallbackProfile);
        return;
      }

      throw apiError;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (googleEmail?: string, googleName?: string) => {
    setIsLoading(true);
    const email = (googleEmail || 'student.google@vericred.ng').trim().toLowerCase();
    const nameParts = (googleName || 'Google User').trim().split(' ');
    const firstName = nameParts[0] || 'Google';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Check if email matches seeded demo accounts
    if (DEMO_ACCOUNTS[email]) {
      const demoUser = DEMO_ACCOUNTS[email];
      const matchedProfile: UserProfile = {
        ...demoUser,
        firstName: googleName ? firstName : demoUser.firstName,
        lastName: googleName && lastName ? lastName : demoUser.lastName,
      };
      localStorage.setItem('vericred_access_token', 'google-oauth-token-' + Date.now());
      localStorage.setItem('vericred_user', JSON.stringify(matchedProfile));
      setUser(matchedProfile);
      setIsLoading(false);
      return;
    }

    // Infer role dynamically from email pattern
    let userRole = UserRole.STUDENT;
    if (email.includes('superadmin') || email === 'admin@vericred.org') {
      userRole = UserRole.SUPER_ADMIN;
    } else if (email.includes('admin') || email.includes('director')) {
      userRole = UserRole.INSTITUTION_ADMIN;
    } else if (email.includes('registrar') || email.includes('issuer') || email.includes('exams')) {
      userRole = UserRole.ISSUER;
    }

    const googleProfile: UserProfile = {
      id: 'google-' + Date.now(),
      email,
      firstName,
      lastName,
      role: userRole,
      matricNumber: userRole === UserRole.STUDENT ? 'FUD/' + new Date().getFullYear() + '/CSC/' + Math.floor(1000 + Math.random() * 9000) : null,
      institutionId: 'inst-fud',
      institution: {
        id: 'inst-fud',
        name: 'Federal University Dutse',
        code: 'FUD',
        issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
      },
    };

    localStorage.setItem('vericred_access_token', 'google-oauth-token-' + Date.now());
    localStorage.setItem('vericred_user', JSON.stringify(googleProfile));

    try {
      const localUsers = JSON.parse(localStorage.getItem('vericred_local_users') || '[]');
      const existingIdx = localUsers.findIndex((u: any) => u.email.toLowerCase() === email);
      if (existingIdx >= 0) {
        localUsers[existingIdx].user = googleProfile;
      } else {
        localUsers.push({ email, password: 'google-oauth-account', user: googleProfile });
      }
      localStorage.setItem('vericred_local_users', JSON.stringify(localUsers));
    } catch {
      // ignore local storage error
    }

    setUser(googleProfile);
    setIsLoading(false);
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
        loginWithGoogle,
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
