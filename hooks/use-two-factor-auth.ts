import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

interface TwoFactorSetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

interface TwoFactorVerification {
  isValid: boolean;
  remainingAttempts: number;
}

/**
 * Hook para gerenciar autenticação de dois fatores (2FA)
 * Usa TOTP (Time-based One-Time Password)
 */
export function useTwoFactorAuth() {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gerar secret TOTP (em produção, usar biblioteca como 'speakeasy')
  const generateSecret = useCallback(async (): Promise<TwoFactorSetup> => {
    try {
      // Simular geração de secret (em produção, usar speakeasy.generateSecret)
      const secret = Math.random().toString(36).substring(2, 15) + 
                    Math.random().toString(36).substring(2, 15);
      
      // Gerar backup codes
      const backupCodes = Array.from({ length: 10 }, () =>
        Math.random().toString(36).substring(2, 10).toUpperCase()
      );

      // Simular QR code (em produção, usar qrcode library)
      const qrCode = `otpauth://totp/ReLuiz?secret=${secret}`;

      return {
        secret,
        qrCode,
        backupCodes,
      };
    } catch (err) {
      setError('Erro ao gerar secret 2FA');
      throw err;
    }
  }, []);

  // Verificar código TOTP
  const verifyTOTP = useCallback(async (code: string, secret: string): Promise<TwoFactorVerification> => {
    try {
      setIsVerifying(true);
      setError(null);

      // Validar formato do código (6 dígitos)
      if (!/^\d{6}$/.test(code)) {
        return {
          isValid: false,
          remainingAttempts: 3,
        };
      }

      // Em produção, usar speakeasy.totp.verify()
      // Por enquanto, simular verificação
      const isValid = code.length === 6;

      if (isValid) {
        // Armazenar que 2FA foi verificado
        await SecureStore.setItemAsync('2fa_verified', 'true');
      }

      return {
        isValid,
        remainingAttempts: isValid ? 0 : 2,
      };
    } catch (err) {
      setError('Erro ao verificar código 2FA');
      return {
        isValid: false,
        remainingAttempts: 0,
      };
    } finally {
      setIsVerifying(false);
    }
  }, []);

  // Verificar backup code
  const verifyBackupCode = useCallback(async (code: string, backupCodes: string[]): Promise<boolean> => {
    try {
      const isValid = backupCodes.includes(code.toUpperCase());
      
      if (isValid) {
        // Remover código usado
        const remaining = backupCodes.filter(c => c !== code.toUpperCase());
        await SecureStore.setItemAsync('backup_codes', JSON.stringify(remaining));
      }

      return isValid;
    } catch (err) {
      setError('Erro ao verificar backup code');
      return false;
    }
  }, []);

  // Ativar 2FA
  const enable2FA = useCallback(async (secret: string, backupCodes: string[]): Promise<boolean> => {
    try {
      setIsVerifying(true);
      setError(null);

      // Armazenar secret e backup codes de forma segura
      await SecureStore.setItemAsync('2fa_secret', secret);
      await SecureStore.setItemAsync('backup_codes', JSON.stringify(backupCodes));
      await SecureStore.setItemAsync('2fa_enabled', 'true');

      setIs2FAEnabled(true);
      return true;
    } catch (err) {
      setError('Erro ao ativar 2FA');
      return false;
    } finally {
      setIsVerifying(false);
    }
  }, []);

  // Desativar 2FA
  const disable2FA = useCallback(async (): Promise<boolean> => {
    try {
      setIsVerifying(true);
      setError(null);

      await SecureStore.deleteItemAsync('2fa_secret');
      await SecureStore.deleteItemAsync('backup_codes');
      await SecureStore.deleteItemAsync('2fa_enabled');

      setIs2FAEnabled(false);
      return true;
    } catch (err) {
      setError('Erro ao desativar 2FA');
      return false;
    } finally {
      setIsVerifying(false);
    }
  }, []);

  // Verificar se 2FA está ativado
  const check2FAStatus = useCallback(async (): Promise<boolean> => {
    try {
      const status = await SecureStore.getItemAsync('2fa_enabled');
      setIs2FAEnabled(status === 'true');
      return status === 'true';
    } catch (err) {
      return false;
    }
  }, []);

  // Gerar novos backup codes
  const regenerateBackupCodes = useCallback(async (): Promise<string[]> => {
    try {
      const newBackupCodes = Array.from({ length: 10 }, () =>
        Math.random().toString(36).substring(2, 10).toUpperCase()
      );

      await SecureStore.setItemAsync('backup_codes', JSON.stringify(newBackupCodes));
      return newBackupCodes;
    } catch (err) {
      setError('Erro ao regenerar backup codes');
      return [];
    }
  }, []);

  return {
    is2FAEnabled,
    isVerifying,
    error,
    generateSecret,
    verifyTOTP,
    verifyBackupCode,
    enable2FA,
    disable2FA,
    check2FAStatus,
    regenerateBackupCodes,
  };
}
