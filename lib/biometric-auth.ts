import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useCallback } from 'react';

interface BiometricAuthResult {
  success: boolean;
  error?: string;
}

class BiometricAuthManager {
  private isBiometricAvailable = false;
  private biometricTypes: LocalAuthentication.AuthenticationType[] = [];

  async initialize() {
    try {
      // Verificar se biometria está disponível
      this.isBiometricAvailable = await LocalAuthentication.hasHardwareAsync();
      
      if (this.isBiometricAvailable) {
        // Obter tipos de biometria disponíveis
        this.biometricTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
        console.log('Tipos de biometria disponíveis:', this.biometricTypes);
      }
    } catch (error) {
      console.error('Erro ao inicializar biometria:', error);
    }
  }

  // Verificar se biometria está disponível
  async isAvailable(): Promise<boolean> {
    return this.isBiometricAvailable;
  }

  // Autenticar com biometria
  async authenticate(): Promise<BiometricAuthResult> {
    try {
      if (!this.isBiometricAvailable) {
        return {
          success: false,
          error: 'Biometria não disponível neste dispositivo',
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        disableDeviceFallback: false,
      });

      if (result.success) {
        // Salvar timestamp da autenticação
        await AsyncStorage.setItem(
          'lastBiometricAuth',
          new Date().toISOString()
        );
        return { success: true };
      } else {
        return {
          success: false,
          error: 'Autenticação biométrica falhou',
        };
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido';
      return {
        success: false,
        error: message,
      };
    }
  }

  // Ativar biometria para login
  async enableBiometricLogin(email: string, _password: string): Promise<boolean> {
    try {
      if (!this.isBiometricAvailable) {
        return false;
      }

      // Salvar credenciais criptografadas (em produção, usar Keychain/Keystore)
      await AsyncStorage.setItem('biometricEmail', email);
      await AsyncStorage.setItem('biometricEnabled', 'true');
      
      return true;
    } catch (error) {
      console.error('Erro ao ativar biometria:', error);
      return false;
    }
  }

  // Desativar biometria
  async disableBiometricLogin(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem('biometricEmail');
      await AsyncStorage.removeItem('biometricEnabled');
      return true;
    } catch (error) {
      console.error('Erro ao desativar biometria:', error);
      return false;
    }
  }

  // Verificar se biometria está ativada
  async isBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem('biometricEnabled');
      return enabled === 'true';
    } catch (error) {
      return false;
    }
  }

  // Obter email salvo para biometria
  async getBiometricEmail(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('biometricEmail');
    } catch (error) {
      return null;
    }
  }

  // Obter tipos de biometria disponíveis
  getBiometricTypes(): LocalAuthentication.AuthenticationType[] {
    return this.biometricTypes;
  }

  // Verificar se é Face ID
  hasFaceID(): boolean {
    return this.biometricTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
  }

  // Verificar se é Fingerprint
  hasFingerprint(): boolean {
    return this.biometricTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
  }
}

export const biometricAuthManager = new BiometricAuthManager();

// Hook para usar autenticação biométrica
export function useBiometricAuth() {
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initialize = async () => {
      await biometricAuthManager.initialize();
      const available = await biometricAuthManager.isAvailable();
      const enabled = await biometricAuthManager.isBiometricEnabled();
      
      setIsBiometricAvailable(available);
      setIsBiometricEnabled(enabled);
    };

    initialize();
  }, []);

  const authenticate = useCallback(async () => {
    setAuthenticating(true);
    setError(null);

    const result = await biometricAuthManager.authenticate();
    
    if (!result.success) {
      setError(result.error || 'Erro na autenticação');
    }

    setAuthenticating(false);
    return result.success;
  }, []);

  const enableBiometric = useCallback(async (email: string, password: string) => {
    const success = await biometricAuthManager.enableBiometricLogin(email, password);
    if (success) {
      setIsBiometricEnabled(true);
    }
    return success;
  }, []);

  const disableBiometric = useCallback(async () => {
    const success = await biometricAuthManager.disableBiometricLogin();
    if (success) {
      setIsBiometricEnabled(false);
    }
    return success;
  }, []);

  return {
    isBiometricAvailable,
    isBiometricEnabled,
    authenticating,
    error,
    authenticate,
    enableBiometric,
    disableBiometric,
    hasFaceID: biometricAuthManager.hasFaceID(),
    hasFingerprint: biometricAuthManager.hasFingerprint(),
  };
}
