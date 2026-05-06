/**
 * OAuth Hooks
 * Integração com Google e Apple usando expo-auth-session
 */

import { useCallback, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { OAuthProvider } from '@/shared/auth-types';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

// Configure o redirect URI
WebBrowser.maybeCompleteAuthSession();

/**
 * Google OAuth Hook
 * Requer configuração de Google OAuth credentials
 */
export function useGoogleAuth() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Configurar Google OAuth
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
  });

  const handleGoogleLogin = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await promptAsync();

      if (result?.type === 'success') {
        const { id_token, access_token } = result.params;

        // Decodificar token para obter informações do usuário
        if (id_token) {
          const decoded = JSON.parse(
            Buffer.from(id_token.split('.')[1], 'base64').toString()
          );

          const credentials: OAuthProvider = {
            type: 'google',
            id: decoded.sub,
            email: decoded.email,
            name: decoded.name,
            avatar: decoded.picture,
            accessToken: access_token || '',
          };

          await login(credentials);
        }
      }
    } catch (err: any) {
      const message = err?.message || 'Erro ao fazer login com Google';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [promptAsync, login]);

  return { login: handleGoogleLogin, isLoading, error, isReady: !!request };
}

/**
 * Apple OAuth Hook
 * Disponível apenas em iOS
 */
export function useAppleAuth() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAppleLogin = useCallback(async () => {
    if (Platform.OS !== 'ios') {
      setError('Apple Sign In está disponível apenas em iOS');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      const credentials: OAuthProvider = {
        type: 'apple',
        id: credential.user,
        email: credential.email || `${credential.user}@appleid.com`,
        name:
          credential.fullName?.givenName ||
          credential.fullName?.familyName ||
          'Apple User',
        accessToken: credential.identityToken || '',
      };

      await login(credentials);
    } catch (err: any) {
      if (err.code === 'ERR_CANCELED') {
        // Usuário cancelou o login
        return;
      }
      const message = err?.message || 'Erro ao fazer login com Apple';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [login]);

  return {
    login: handleAppleLogin,
    isLoading,
    error,
    isAvailable: Platform.OS === 'ios',
  };
}
