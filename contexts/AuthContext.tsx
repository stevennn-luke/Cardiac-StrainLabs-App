import React, { createContext, useContext, useEffect, useState } from 'react';
import AuthService from '../services/authService';
import { AuthContextType, AuthResult } from '../types/auth';

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signUp: async (email: string, password: string): Promise<AuthResult> => ({ success: false, error: 'Not initialized' }),
  signIn: async (email: string, password: string): Promise<AuthResult> => ({ success: false, error: 'Not initialized' }),
  signInWithGoogle: async (): Promise<AuthResult> => ({ success: false, error: 'Not initialized' }),
  signOut: async (): Promise<AuthResult> => ({ success: false, error: 'Not initialized' })
});

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = AuthService.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email, password) => {
    setLoading(true);
    const result = await AuthService.signUp(email, password);
    setLoading(false);
    return result;
  };

  const signIn = async (email, password) => {
    setLoading(true);
    const result = await AuthService.signIn(email, password);
    setLoading(false);
    return result;
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    const result = await AuthService.signInWithGoogle();
    setLoading(false);
    return result;
  };

  const signOut = async () => {
    setLoading(true);
    const result = await AuthService.signOut();
    setLoading(false);
    return result;
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
