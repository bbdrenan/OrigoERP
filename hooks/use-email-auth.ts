import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  businessId: string;
  role: 'admin' | 'manager' | 'seller' | 'viewer';
}

export function useEmailAuth() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Verificar se há sessão ativa
  const checkSession = useCallback(async () => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync('auth_token');
      const userJson = await SecureStore.getItemAsync('auth_user');

      if (token && userJson) {
        const userData = JSON.parse(userJson);
        setUser(userData);
        return userData;
      }

      setUser(null);
      return null;
    } catch (err) {
      console.error('Erro ao verificar sessão:', err);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Login com email/senha
  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setLoading(true);
        setError(null);

        // Chamar API de login
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
          throw new Error('Email ou senha incorretos');
        }

        const data = await response.json();
        const { token, user: userData } = data;

        // Salvar token e usuário
        await SecureStore.setItemAsync('auth_token', token);
        await SecureStore.setItemAsync('auth_user', JSON.stringify(userData));

        setUser(userData);
        router.replace('/(tabs)');

        return userData;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao fazer login';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  // Registrar novo usuário
  const register = useCallback(
    async (email: string, password: string, name: string, businessName: string) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            name,
            businessName,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao criar conta');
        }

        const data = await response.json();
        const { token, user: userData } = data;

        await SecureStore.setItemAsync('auth_token', token);
        await SecureStore.setItemAsync('auth_user', JSON.stringify(userData));

        setUser(userData);
        router.replace('/(tabs)');

        return userData;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao registrar';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      setLoading(true);

      // Chamar API de logout
      await fetch('/api/auth/logout', { method: 'POST' });

      // Limpar dados locais
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('auth_user');

      setUser(null);
      router.replace('/(tabs)');
    } catch (err) {
      console.error('Erro ao fazer logout:', err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Recuperar senha
  const forgotPassword = useCallback(async (email: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar email de recuperação');
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao recuperar senha';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    user,
    loading,
    error,
    checkSession,
    login,
    register,
    logout,
    forgotPassword,
    isAuthenticated: !!user,
  };
}
