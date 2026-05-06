/**
 * OAuth Hook
 * Estrutura para integração com Google e Apple
 * 
 * INSTALAÇÃO NECESSÁRIA:
 * pnpm add expo-auth-session expo-apple-authentication
 */

import { useCallback, useState } from 'react';
import { useAuth } from '@/lib/auth-context';

interface OAuthCredentials {
  email: string;
  name: string;
  provider: 'google' | 'apple';
  providerId: string;
  accessToken: string;
}

export function useGoogleAuth() {
  const { login: authLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // TODO: Implementar com expo-auth-session
      // const result = await WebBrowser.openAuthSessionAsync(
      //   `https://accounts.google.com/o/oauth2/v2/auth?...`,
      //   'reluiz://oauth-callback'
      // );
      
      // if (result.type === 'success') {
      //   const credentials: OAuthCredentials = {
      //     email: result.params.email,
      //     name: result.params.name,
      //     provider: 'google',
      //     providerId: result.params.sub,
      //     accessToken: result.params.access_token,
      //   };
      //   await authLogin(credentials);
      // }

      throw new Error('Google OAuth não está configurado. Instale: pnpm add expo-auth-session');
    } catch (err: any) {
      const message = err?.message || 'Erro ao fazer login com Google';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [authLogin]);

  return { login, isLoading, error };
}

export function useAppleAuth() {
  const { login: authLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // TODO: Implementar com expo-apple-authentication
      // const credential = await AppleAuthentication.signInAsync({
      //   requestedScopes: [
      //     AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      //     AppleAuthentication.AppleAuthenticationScope.EMAIL,
      //   ],
      // });

      // const credentials: OAuthCredentials = {
      //   email: credential.email || '',
      //   name: credential.fullName?.givenName || 'Apple User',
      //   provider: 'apple',
      //   providerId: credential.user,
      //   accessToken: credential.identityToken || '',
      // };
      // await authLogin(credentials);

      throw new Error('Apple OAuth não está configurado. Instale: pnpm add expo-apple-authentication');
    } catch (err: any) {
      const message = err?.message || 'Erro ao fazer login com Apple';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [authLogin]);

  return { login, isLoading, error };
}
