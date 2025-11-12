'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LoginRequest, LoginResponse } from '@/lib/api';
import { login as loginRequest } from '@/lib/api';

type RoleKey = 1 | 2 | 3 | 4;

const ROLE_LABELS: Record<RoleKey, string> = {
  1: 'Administrator',
  2: 'Moderator',
  3: 'DevOps',
  4: 'Customer',
};

export type AuthUser = LoginResponse & {
  roleName: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  signIn: (payload: LoginRequest) => Promise<AuthUser>;
  signOut: () => void;
  hasRole: (...roles: number[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'blindbox.auth';

function mapUser(response: LoginResponse): AuthUser {
  const roleName = ROLE_LABELS[response.role] ?? `Role ${response.role}`;
  return {
    ...response,
    roleName,
  };
}

type Props = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as LoginResponse;
        setUser(mapUser(parsed));
      }
    } catch (error) {
      console.error('Failed to restore auth state', error);
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = useCallback(async (payload: LoginRequest) => {
    const response = await loginRequest(payload);
    if (!response?.isActive) {
      throw new Error('Account is not active');
    }
    const mapped = mapUser(response);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
    setUser(mapped);
    return mapped;
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (...roles: number[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn,
      signOut,
      hasRole,
    }),
    [user, loading, signIn, signOut, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function getRoleLabel(role: number) {
  return ROLE_LABELS[role as RoleKey] ?? `Role ${role}`;
}

