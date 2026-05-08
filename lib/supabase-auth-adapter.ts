/**
 * Adapter que integra Supabase Auth com o AuthContext existente.
 * Permite usar Supabase como backend de autenticação mantendo a interface do AuthContext.
 */

import { supabase } from './supabase-client';
import type { AuthCredentials } from '@/shared/auth-types';

export const supabaseAuthAdapter = {
  /**
   * Faz login com email e senha via Supabase
   */
  async login(credentials: AuthCredentials) {
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.session) {
      throw new Error('Sessão não foi criada');
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email || '',
        name: data.user.user_metadata?.name || data.user.email || '',
      },
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token || '',
    };
  },

  /**
   * Faz registro com email e senha via Supabase
   */
  async register(credentials: AuthCredentials & { name?: string }) {
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        data: {
          name: credentials.name || credentials.email,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error('Usuário não foi criado');
    }

    // Após registro, fazer login automaticamente se houver sessão
    if (data.session) {
      return {
        user: {
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || data.user.email || '',
        },
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token || '',
      };
    }

    // Se não houver sessão, retornar dados do usuário
    return {
      user: {
        id: data.user.id,
        email: data.user.email || '',
        name: data.user.user_metadata?.name || data.user.email || '',
      },
      accessToken: '',
      refreshToken: '',
    };
  },

  /**
   * Faz logout via Supabase
   */
  async logout() {
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }
  },

  /**
   * Restaura sessão do Supabase
   */
  async restoreSession() {
    if (!supabase) {
      return null;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        return null;
      }

      return {
        user: {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email || '',
        },
        accessToken: session.access_token,
        refreshToken: session.refresh_token || '',
      };
    } catch (error) {
      console.error('Erro ao restaurar sessão do Supabase:', error);
      return null;
    }
  },

  /**
   * Atualiza token de acesso usando refresh token
   */
  async refreshAccessToken(refreshToken: string) {
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.session) {
      throw new Error('Sessão não foi renovada');
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token || '',
    };
  },
};
