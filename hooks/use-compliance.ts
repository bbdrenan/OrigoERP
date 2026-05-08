import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ComplianceStatus {
  termsAccepted: boolean;
  privacyAccepted: boolean;
  dataProcessingAccepted: boolean;
  acceptedAt?: string;
}

/**
 * Hook para gerenciar compliance, termos e privacidade
 * Responsável por:
 * - Verificar se termos foram aceitos
 * - Armazenar consentimento do usuário
 * - Gerenciar dados pessoais
 * - Facilitar exclusão de conta
 */
export function useCompliance() {
  const [complianceStatus, setComplianceStatus] = useState<ComplianceStatus>({
    termsAccepted: false,
    privacyAccepted: false,
    dataProcessingAccepted: false,
  });
  const [loading, setLoading] = useState(true);

  // Carregar status de compliance ao montar
  useEffect(() => {
    loadComplianceStatus();
  }, []);

  /**
   * Carregar status de compliance do storage
   */
  const loadComplianceStatus = async () => {
    try {
      const stored = await AsyncStorage.getItem('compliance_status');
      if (stored) {
        setComplianceStatus(JSON.parse(stored));
      }
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar compliance status:', error);
      setLoading(false);
    }
  };

  /**
   * Aceitar termos
   */
  const acceptTerms = async () => {
    try {
      const updated = {
        ...complianceStatus,
        termsAccepted: true,
        acceptedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem('compliance_status', JSON.stringify(updated));
      setComplianceStatus(updated);
      return true;
    } catch (error) {
      console.error('Erro ao aceitar termos:', error);
      return false;
    }
  };

  /**
   * Aceitar política de privacidade
   */
  const acceptPrivacy = async () => {
    try {
      const updated = {
        ...complianceStatus,
        privacyAccepted: true,
        acceptedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem('compliance_status', JSON.stringify(updated));
      setComplianceStatus(updated);
      return true;
    } catch (error) {
      console.error('Erro ao aceitar privacidade:', error);
      return false;
    }
  };

  /**
   * Aceitar processamento de dados
   */
  const acceptDataProcessing = async () => {
    try {
      const updated = {
        ...complianceStatus,
        dataProcessingAccepted: true,
        acceptedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem('compliance_status', JSON.stringify(updated));
      setComplianceStatus(updated);
      return true;
    } catch (error) {
      console.error('Erro ao aceitar processamento de dados:', error);
      return false;
    }
  };

  /**
   * Aceitar todos os termos
   */
  const acceptAll = async () => {
    try {
      const updated = {
        termsAccepted: true,
        privacyAccepted: true,
        dataProcessingAccepted: true,
        acceptedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem('compliance_status', JSON.stringify(updated));
      setComplianceStatus(updated);
      return true;
    } catch (error) {
      console.error('Erro ao aceitar todos os termos:', error);
      return false;
    }
  };

  /**
   * Verificar se todos os termos foram aceitos
   */
  const allAccepted = (): boolean => {
    return (
      complianceStatus.termsAccepted &&
      complianceStatus.privacyAccepted &&
      complianceStatus.dataProcessingAccepted
    );
  };

  /**
   * Solicitar exclusão de conta (GDPR/LGPD)
   */
  const requestAccountDeletion = async (reason?: string) => {
    try {
      // Registrar solicitação de exclusão
      const deletionRequest = {
        requestedAt: new Date().toISOString(),
        reason: reason || 'Sem motivo especificado',
        status: 'pending',
      };

      await AsyncStorage.setItem('account_deletion_request', JSON.stringify(deletionRequest));

      // Em produção, enviar para servidor
      console.log('Solicitação de exclusão de conta registrada:', deletionRequest);

      return true;
    } catch (error) {
      console.error('Erro ao solicitar exclusão de conta:', error);
      return false;
    }
  };

  /**
   * Obter dados pessoais (GDPR/LGPD)
   */
  const getPersonalData = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const data: Record<string, any> = {};

      for (const key of keys) {
        if (!key.startsWith('stripe_') && !key.startsWith('session_')) {
          const value = await AsyncStorage.getItem(key);
          if (value) {
            try {
              data[key] = JSON.parse(value);
            } catch {
              data[key] = value;
            }
          }
        }
      }

      return data;
    } catch (error) {
      console.error('Erro ao obter dados pessoais:', error);
      return null;
    }
  };

  /**
   * Exportar dados pessoais (GDPR/LGPD)
   */
  const exportPersonalData = async () => {
    try {
      const data = await getPersonalData();
      if (!data) {
        throw new Error('Falha ao obter dados pessoais');
      }

      const exportData = {
        exportedAt: new Date().toISOString(),
        data,
      };

      // Em produção, criar arquivo JSON e fazer download
      console.log('Dados exportados:', exportData);

      return exportData;
    } catch (error) {
      console.error('Erro ao exportar dados pessoais:', error);
      return null;
    }
  };

  /**
   * Limpar todos os dados (para exclusão de conta)
   */
  const clearAllData = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();

      for (const key of keys) {
        if (!key.startsWith('session_')) {
          await AsyncStorage.removeItem(key);
        }
      }

      setComplianceStatus({
        termsAccepted: false,
        privacyAccepted: false,
        dataProcessingAccepted: false,
      });

      return true;
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
      return false;
    }
  };

  /**
   * Revogar consentimento
   */
  const revokeConsent = async () => {
    try {
      const updated = {
        termsAccepted: false,
        privacyAccepted: false,
        dataProcessingAccepted: false,
      };
      await AsyncStorage.setItem('compliance_status', JSON.stringify(updated));
      setComplianceStatus(updated);
      return true;
    } catch (error) {
      console.error('Erro ao revogar consentimento:', error);
      return false;
    }
  };

  return {
    // State
    complianceStatus,
    loading,

    // Acceptance methods
    acceptTerms,
    acceptPrivacy,
    acceptDataProcessing,
    acceptAll,
    allAccepted,

    // Data management (GDPR/LGPD)
    getPersonalData,
    exportPersonalData,
    clearAllData,
    requestAccountDeletion,
    revokeConsent,
  };
}
