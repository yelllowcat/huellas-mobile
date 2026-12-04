import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ApiError, authApi, setUnauthorizedHandler } from '@/services/api';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '@/services/storage';
import { User } from '@/types/models';

interface AuthContextValue {
  user: User | null;
  isHydrating: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUserName: (fullName: string) => Promise<User>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  const signOut = useCallback(async () => {
    await clearStoredToken();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const storedToken = await getStoredToken();
        if (!storedToken) {
          return;
        }
        const profile = await authApi.me();
        if (active) {
          setUser(profile);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await clearStoredToken();
        }
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    await setStoredToken(response.accessToken);
    setUser(response.user);
  }, []);

  const signUp = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      const response = await authApi.register(payload);
      await setStoredToken(response.accessToken);
      setUser(response.user);
    },
    [],
  );

  const refreshUser = useCallback(async () => {
    const profile = await authApi.me();
    setUser(profile);
  }, []);

  const updateUserName = useCallback(async (fullName: string) => {
    const updated = await authApi.updateProfile({ fullName });
    setUser(updated);
    return updated;
  }, []);

  const deleteAccount = useCallback(async () => {
    await authApi.deleteAccount();
    await clearStoredToken();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isHydrating,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
      refreshUser,
      updateUserName,
      deleteAccount,
    }),
    [
      user,
      isHydrating,
      signIn,
      signUp,
      signOut,
      refreshUser,
      updateUserName,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
