/**
 * OAuth Hooks
 * Integração com Google e Apple usando expo-auth-session (apenas mobile)
 * Web usa fluxo OAuth padrão
 */

import { useCallback, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { OAuthProvider } from '@/shared/auth-types';
import { Platform } from 'react-native';

// Apenas importar módulos nativos em ambiente mobile
let Google: any = null;
let AppleAuthentication: any = null;
let WebBrowser: any = null;

if (Platform.OS !== 'web') {
  try {
    WebBrowser = require('expo-web-browser');
    Google = require('expo-auth-session/providers/google');
    AppleAuthentication = require('expo-apple-authentication');
    
    // Configure o redirect URI apenas em mobile
    if (WebBrowser?.maybeCompleteAuthSession) {
      WebBrowser.maybeCompleteAuthSession();
    }
  } catch (error) {
    console.warn('[OAuth] Módulos nativos não disponíveis:', error);
  }
}

/**
 * Google OAuth Hook
 * Requer configuração de Google OAuth credentials
 */
export function useGoogleAuth() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Configurar Google OAuth apenas em mobile
  const [request, response, promptAsync] = Platform.OS !== 'web' && Google?.useAuthRequest
    ? Google.useAuthRequest({
        clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
      })
    : [null, null, null];

  const handleGoogleLogin = useCallback(async () => {
    // Em web, mostrar mensagem
    if (Platform.OS === 'web') {
      setError('Login com Google não está disponível em web. Use email e senha.');
      return;
    }

    if (!promptAsync) {
      setError('Google OAuth não configurado');
      return;
    }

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
      } else if (result?.type === 'cancel') {
        setError('Login cancelado');
      } else {
        setError('Erro ao fazer login com Google');
      }
    } catch (err: any) {
      setError(err?.message || 'Erro ao fazer login com Google');
      console.error('[OAuth] Google login error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [login, promptAsync]);

  return {
    login: handleGoogleLogin,
    isLoading,
    error,
    isAvailable: Platform.OS !== 'web',
  };
}

/**
 * Apple OAuth Hook
 * Apenas disponível em iOS
 */
export function useAppleAuth() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAppleLogin = useCallback(async () => {
    // Em web ou Android, mostrar mensagem
    if (Platform.OS === 'web' || Platform.OS === 'android') {
      setError('Login com Apple não está disponível nesta plataforma. Use email e senha.');
      return;
    }

    if (!AppleAuthentication) {
      setError('Apple Authentication não disponível');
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
        email: credential.email || '',
        name: credential.fullName
          ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim()
          : 'Apple User',
        accessToken: credential.identityToken || '',
      };

      await login(credentials);
    } catch (err: any) {
      if (err.code === 'ERR_CANCELED') {
        setError('Login cancelado');
      } else {
        setError(err?.message || 'Erro ao fazer login com Apple');
      }
      console.error('[OAuth] Apple login error:', err);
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
