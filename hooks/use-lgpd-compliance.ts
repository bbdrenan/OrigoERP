import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface UserConsent {
  id: string;
  userId: string;
  type: 'marketing' | 'analytics' | 'cookies' | 'data_processing';
  granted: boolean;
  grantedAt?: Date;
  revokedAt?: Date;
  ipAddress?: string;
}

export interface DataAccessRequest {
  id: string;
  userId: string;
  type: 'access' | 'deletion' | 'export' | 'rectification';
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  requestedAt: Date;
  completedAt?: Date;
  reason?: string;
}

export interface PrivacyPolicy {
  version: string;
  lastUpdated: Date;
  content: string;
  accepted: boolean;
  acceptedAt?: Date;
}

export function useLgpdCompliance() {
  const [consents, setConsents] = useState<UserConsent[]>([]);
  const [requests, setRequests] = useState<DataAccessRequest[]>([]);
  const [privacyPolicy, setPrivacyPolicy] = useState<PrivacyPolicy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar consentimentos
  const loadConsents = useCallback(async (userId: string) => {
    setLoading(true);
    try {
      const stored = await SecureStore.getItemAsync(`consents_${userId}`);
      if (stored) {
        setConsents(JSON.parse(stored));
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao carregar consentimentos';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Atualizar consentimento
  const updateConsent = useCallback(
    async (userId: string, type: UserConsent['type'], granted: boolean) => {
      setLoading(true);
      try {
        const existing = consents.find(c => c.type === type);
        const newConsent: UserConsent = {
          id: existing?.id || `consent_${Date.now()}`,
          userId,
          type,
          granted,
          grantedAt: granted ? new Date() : existing?.grantedAt,
          revokedAt: !granted ? new Date() : undefined,
        };

        const updated = existing
          ? consents.map(c => (c.type === type ? newConsent : c))
          : [...consents, newConsent];

        setConsents(updated);
        await SecureStore.setItemAsync(`consents_${userId}`, JSON.stringify(updated));

        return { success: true, consent: newConsent };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao atualizar consentimento';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [consents]
  );

  // Revogar todos os consentimentos
  const revokeAllConsents = useCallback(async (userId: string) => {
    setLoading(true);
    try {
      const revoked = consents.map(c => ({
        ...c,
        granted: false,
        revokedAt: new Date(),
      }));

      setConsents(revoked);
      await SecureStore.setItemAsync(`consents_${userId}`, JSON.stringify(revoked));

      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao revogar consentimentos';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [consents]);

  // Criar solicitação de acesso/exclusão de dados
  const createDataRequest = useCallback(
    async (userId: string, type: DataAccessRequest['type'], reason?: string) => {
      setLoading(true);
      try {
        const newRequest: DataAccessRequest = {
          id: `request_${Date.now()}`,
          userId,
          type,
          status: 'pending',
          requestedAt: new Date(),
          reason,
        };

        setRequests([...requests, newRequest]);
        return { success: true, request: newRequest };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao criar solicitação';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [requests]
  );

  // Aprovar solicitação
  const approveRequest = useCallback(
    async (requestId: string) => {
      setLoading(true);
      try {
        setRequests(
          requests.map(r =>
            r.id === requestId
              ? { ...r, status: 'approved', completedAt: new Date() }
              : r
          )
        );
        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao aprovar solicitação';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [requests]
  );

  // Rejeitar solicitação
  const rejectRequest = useCallback(
    async (requestId: string, reason: string) => {
      setLoading(true);
      try {
        setRequests(
          requests.map(r =>
            r.id === requestId
              ? { ...r, status: 'rejected', reason }
              : r
          )
        );
        return { success: true };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao rejeitar solicitação';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [requests]
  );

  // Aceitar política de privacidade
  const acceptPrivacyPolicy = useCallback(async (version: string, content: string) => {
    setLoading(true);
    try {
      const policy: PrivacyPolicy = {
        version,
        lastUpdated: new Date(),
        content,
        accepted: true,
        acceptedAt: new Date(),
      };

      setPrivacyPolicy(policy);
      await SecureStore.setItemAsync('privacy_policy', JSON.stringify(policy));

      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao aceitar política';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, []);

  // Exportar dados do usuário
  const exportUserData = useCallback(async (userId: string) => {
    setLoading(true);
    try {
      const userData = {
        userId,
        consents,
        requests: requests.filter(r => r.userId === userId),
        privacyPolicy,
        exportedAt: new Date(),
      };

      return {
        success: true,
        data: userData,
        json: JSON.stringify(userData, null, 2),
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro ao exportar dados';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [consents, requests, privacyPolicy]);

  // Deletar dados do usuário
  const deleteUserData = useCallback(
    async (userId: string) => {
      setLoading(true);
      try {
        // Remover consentimentos
        await SecureStore.deleteItemAsync(`consents_${userId}`);

        // Remover solicitações
        setRequests(requests.filter(r => r.userId !== userId));

        // Registrar exclusão
        const deletionRequest: DataAccessRequest = {
          id: `deletion_${Date.now()}`,
          userId,
          type: 'deletion',
          status: 'completed',
          requestedAt: new Date(),
          completedAt: new Date(),
        };

        setRequests(prev => [...prev, deletionRequest]);

        return { success: true, message: 'Dados do usuário deletados com sucesso' };
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro ao deletar dados';
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [requests]
  );

  // Obter estatísticas de conformidade
  const getComplianceStats = useCallback(() => {
    const totalConsents = consents.length;
    const grantedConsents = consents.filter(c => c.granted).length;
    const pendingRequests = requests.filter(r => r.status === 'pending').length;
    const completedRequests = requests.filter(r => r.status === 'completed').length;

    return {
      totalConsents,
      grantedConsents,
      consentRate: totalConsents > 0 ? (grantedConsents / totalConsents) * 100 : 0,
      pendingRequests,
      completedRequests,
      privacyPolicyAccepted: privacyPolicy?.accepted || false,
      complianceScore: Math.min(
        100,
        (grantedConsents * 20) + (completedRequests * 10) + (privacyPolicy?.accepted ? 30 : 0)
      ),
    };
  }, [consents, requests, privacyPolicy]);

  return {
    consents,
    requests,
    privacyPolicy,
    loading,
    error,
    loadConsents,
    updateConsent,
    revokeAllConsents,
    createDataRequest,
    approveRequest,
    rejectRequest,
    acceptPrivacyPolicy,
    exportUserData,
    deleteUserData,
    getComplianceStats,
  };
}
