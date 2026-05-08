import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSupabaseClient, isSupabaseConfigured, getSupabaseUser } from './supabase-client';

interface SupabaseAuthContextType {
  user: any | null;
  isLoading: boolean;
  isConfigured: boolean;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const SupabaseAuthContext = createContext<SupabaseAuthContextType | undefined>(undefined);

export function SupabaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);

  // Verificar se Supabase está configurado e carregar usuário
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const configured = await isSupabaseConfigured();
      setIsConfigured(configured);

      if (!configured) {
        console.warn('[SupabaseAuth] Supabase não está configurado. App funcionará em modo offline.');
        setIsLoading(false);
        return;
      }

      // Carregar usuário atual
      const currentUser = await getSupabaseUser();
      setUser(currentUser);

      // Escutar mudanças de autenticação
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            setUser(session?.user ?? null);
          }
        );

        return () => {
          subscription?.unsubscribe();
        };
      }
    } catch (error) {
      console.error('[SupabaseAuth] Erro ao inicializar:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado. Configure as credenciais em .env.local');
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Cliente Supabase indisponível');
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });

      if (error) throw error;
      setUser(data.user);
    } catch (error) {
      console.error('[SupabaseAuth] Erro ao registrar:', error);
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado. Configure as credenciais em .env.local');
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Cliente Supabase indisponível');
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      setUser(data.user);
    } catch (error) {
      console.error('[SupabaseAuth] Erro ao fazer login:', error);
      throw error;
    }
  };

  const signOut = async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado');
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Cliente Supabase indisponível');
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } catch (error) {
      console.error('[SupabaseAuth] Erro ao fazer logout:', error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado. Configure as credenciais em .env.local');
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Cliente Supabase indisponível');
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
    } catch (error) {
      console.error('[SupabaseAuth] Erro ao resetar senha:', error);
      throw error;
    }
  };

  return (
    <SupabaseAuthContext.Provider
      value={{
        user,
        isLoading,
        isConfigured,
        signUp,
        signIn,
        signOut,
        resetPassword,
      }}
    >
      {children}
    </SupabaseAuthContext.Provider>
  );
}

export function useSupabaseAuth() {
  const context = useContext(SupabaseAuthContext);
  if (!context) {
    throw new Error('useSupabaseAuth deve ser usado dentro de SupabaseAuthProvider');
  }
  return context;
}
