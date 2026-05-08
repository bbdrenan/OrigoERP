import { useEffect, useState } from 'react';
import { supabase, signInWithEmail, signUpWithEmail, signOut } from '@/lib/supabase-client';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export function useSupabaseAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data, error: authError } = await supabase.auth.getSession();

        if (authError) throw authError;

        if (data.session?.user) {
          setUser({
            id: data.session.user.id,
            email: data.session.user.email || '',
            name: data.session.user.user_metadata?.name,
          });
        }
      } catch (err) {
        console.error('[Auth] Erro ao verificar sessão:', err);
        setError(err instanceof Error ? err : new Error('Erro desconhecido'));
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { user: authUser, session } = await signInWithEmail(email, password);

      if (authUser && session) {
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          name: authUser.user_metadata?.name,
        });
        return { user: authUser, session };
      }

      throw new Error('Falha ao fazer login');
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro ao fazer login');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    setError(null);
    try {
      const { user: authUser, session } = await signUpWithEmail(email, password, name);

      if (authUser && session) {
        setUser({
          id: authUser.id,
          email: authUser.email || '',
          name: authUser.user_metadata?.name || name,
        });
        return { user: authUser, session };
      }

      throw new Error('Falha ao criar conta');
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro ao registrar');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      await signOut();
      setUser(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro ao fazer logout');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const isAuthenticated = !!user;

  return {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
  };
}
