import React, { createContext, useState, useEffect, ReactNode } from 'react';
import {
  loginUser,
  logoutUser,
  getCurrentUser,
  registerUser,
  updateUserProfile,
  confirmRegistration,
  resendConfirmationCode,
  FlexAuthUser,
  RegisterResult,
} from '../services/authService';

interface AuthContextType {
  user: FlexAuthUser | null;
  userId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<FlexAuthUser>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<RegisterResult>;
  confirmSignup: (email: string, code: string) => Promise<{ isSignUpComplete: boolean; nextStep: string }>;
  resendCode: (email: string) => Promise<void>;
  refreshSession: () => Promise<FlexAuthUser | null>;
  updateProfile: (newData: Record<string, string | number | boolean | undefined>) => Promise<void>;
  setUser: (user: FlexAuthUser | null) => void;
  setUserId: (id: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FlexAuthUser | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const hydrateSession = async (): Promise<FlexAuthUser | null> => {
    try {
      const current = await getCurrentUser();
      if (current) {
        setUser(current);
        setUserId(current.userId);
      } else {
        setUser(null);
        setUserId(null);
      }
      return current;
    } catch (error) {
      console.error('AuthContext hydrate error:', error);
      setUser(null);
      setUserId(null);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      await hydrateSession();
      if (mounted) {
        setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<FlexAuthUser> => {
    const authUser = await loginUser(email, password);
    setUser(authUser);
    setUserId(authUser.userId);
    return authUser;
  };

  const logout = async (): Promise<void> => {
    await logoutUser();
    setUser(null);
    setUserId(null);
  };

  const register = async (email: string, password: string, name: string): Promise<RegisterResult> => {
    return registerUser(email, password, name);
  };

  const confirmSignup = async (email: string, code: string) => {
    return confirmRegistration(email, code);
  };

  const resendCode = async (email: string): Promise<void> => {
    await resendConfirmationCode(email);
  };

  const refreshSession = async (): Promise<FlexAuthUser | null> => {
    return hydrateSession();
  };

  const updateProfile = async (
    newData: Record<string, string | number | boolean | undefined>,
  ): Promise<void> => {
    if (!userId) {
      console.warn('No active user, cannot update profile');
      return;
    }
    const updated = await updateUserProfile(userId, newData);
    setUser(updated);
    setUserId(updated.userId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userId,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        register,
        confirmSignup,
        resendCode,
        refreshSession,
        updateProfile,
        setUser,
        setUserId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};