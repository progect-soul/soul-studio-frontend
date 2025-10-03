'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, signOut as supabaseSignOut, signInWithEmail as supabaseSignInWithEmail, signUpWithEmail as supabaseSignUpWithEmail } from '@/utils/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: Error | undefined;
  logOut: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  error: undefined,
  logOut: async () => {},
  signInWithEmail: async () => ({ error: new Error('Not implemented') }),
  signUpWithEmail: async () => ({ error: new Error('Not implemented') })
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | undefined>(undefined);

  // Sign in with Email function
  const signInWithEmail = useCallback(async (email: string, password: string): Promise<{ error: Error | null }> => {
    setLoading(true);
    setError(undefined);
    try {
      const { error: signInError } = await supabaseSignInWithEmail(email, password);
      if (signInError) {
        console.error('Error signing in with email:', signInError);
        setError(signInError);
        return { error: signInError };
      }
      // User state will be updated by the onAuthStateChange listener
      return { error: null };
    } catch (err: any) {
      console.error('Unexpected error during email sign-in:', err);
      setError(err);
      return { error: err };
    } finally {
      setLoading(false);
    }
  }, []);

  // Sign up with Email function
  const signUpWithEmail = useCallback(async (email: string, password: string): Promise<{ error: Error | null }> => {
    setLoading(true);
    setError(undefined);
    try {
      const { error: signUpError } = await supabaseSignUpWithEmail(email, password);
      if (signUpError) {
        console.error('Error signing up with email:', signUpError);
        setError(signUpError);
        return { error: signUpError };
      }
      // On success Supabase will send verification email.
      return { error: null };
    } catch (err: any) {
      console.error('Unexpected error during email sign-up:', err);
      setError(err);
      return { error: err };
    } finally {
      setLoading(false);
    }
  }, []);

  // Sign out function
  const logOut = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const { error: signOutError } = await supabaseSignOut();
      if (signOutError) {
        console.error('Error logging out:', signOutError);
        setError(signOutError);
      } else {
        setUser(null);
      }
    } catch (err: any) {
      console.error('Unexpected error during log out:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log('AuthContext: Setting up auth state listener');

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('AuthContext: Auth state changed', { event, hasSession: !!session });
        
        // Only update state if there's an actual change
        setUser(prevUser => {
          const newUser = session?.user || null;
          if (prevUser?.id === newUser?.id) {
            return prevUser; // No change, return same reference
          }
          return newUser;
        });
        
        setError(undefined);
        setLoading(false);
      }
    );

    // Initial check for session - minimal version
    const getInitialSession = async () => {
      console.log('AuthContext: Getting initial session');
      setLoading(true);
      setError(undefined);

      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.error('Error getting initial session:', sessionError);
          setError(sessionError);
        } else if (session) {
          console.log('AuthContext: Initial session found');
          setUser(session.user);
        } else {
          console.log('AuthContext: No initial session');
          setUser(null);
        }
      } catch (err) {
        console.error('AuthContext: Error in initial session check:', err);
        setError(err instanceof Error ? err : new Error('Failed to check authentication'));
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    return () => {
      console.log('AuthContext: Cleaning up auth listener');
      subscription.unsubscribe();
    };
  }, []); // Empty dependency array to run only once on mount

  const value: AuthContextType = useMemo(() => ({
    user,
    loading,
    error,
    logOut,
    signInWithEmail,
    signUpWithEmail,
  }), [user, loading, error, logOut, signInWithEmail, signUpWithEmail]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
