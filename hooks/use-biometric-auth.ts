/**
 * Biometric Authentication Hook
 * Integração com Face ID e Touch ID usando expo-local-authentication
 */

import { useCallback, useState, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BIOMETRIC_ENABLED_KEY = 'reluiz_biometric_enabled';

interface BiometricType {
  type: 'fingerprint' | 'faceid' | 'iris';
  available: boolean;
}

export function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<BiometricType | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verificar disponibilidade de autenticação biométrica
  useEffect(() => {
    const checkBiometricAvailability = async () => {
      try {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        setIsAvailable(compatible);

        if (compatible) {
          const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
          
          // Determinar tipo de biometria disponível
          let type: BiometricType['type'] = 'fingerprint';
          if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
            type = 'faceid';
          } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
            type = 'fingerprint';
          } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
            type = 'iris';
          }

          setBiometricType({ type, available: true });

          // Verificar se biometria está habilitada
          const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
          setIsEnabled(enabled === 'true');
        }
      } catch (err) {
        console.error('Erro ao verificar biometria:', err);
        setIsAvailable(false);
      }
    };

    checkBiometricAvailability();
  }, []);

  /**
   * Autenticar com biometria
   */
  const authenticate = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('Autenticação biométrica não disponível');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        disableDeviceFallback: false, // Permitir fallback para PIN/padrão
      });

      setIsLoading(false);
      return result.success;
    } catch (err: any) {
      const message = err?.message || 'Erro na autenticação biométrica';
      setError(message);
      setIsLoading(false);
      return false;
    }
  }, [isAvailable]);

  /**
   * Habilitar autenticação biométrica
   */
  const enable = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('Autenticação biométrica não disponível');
      return false;
    }

    // Primeiro, autenticar para confirmar
    const authenticated = await authenticate();
    if (!authenticated) {
      return false;
    }

    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
      setIsEnabled(true);
      return true;
    } catch (err) {
      setError('Erro ao habilitar autenticação biométrica');
      return false;
    }
  }, [isAvailable, authenticate]);

  /**
   * Desabilitar autenticação biométrica
   */
  const disable = useCallback(async (): Promise<boolean> => {
    try {
      await AsyncStorage.removeItem(BIOMETRIC_ENABLED_KEY);
      setIsEnabled(false);
      return true;
    } catch (err) {
      setError('Erro ao desabilitar autenticação biométrica');
      return false;
    }
  }, []);

  /**
   * Obter nome legível do tipo de biometria
   */
  const getBiometricTypeName = useCallback((): string => {
    switch (biometricType?.type) {
      case 'faceid':
        return 'Face ID';
      case 'fingerprint':
        return 'Touch ID';
      case 'iris':
        return 'Iris Recognition';
      default:
        return 'Biometria';
    }
  }, [biometricType]);

  return {
    isAvailable,
    isEnabled,
    isLoading,
    error,
    biometricType: biometricType?.type,
    authenticate,
    enable,
    disable,
    getBiometricTypeName,
  };
}
