import { useState, useCallback, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useBusiness } from '@/lib/business-context';

export interface SyncStatus {
  isSyncing: boolean;
  lastSyncTime: Date | null;
  pendingChanges: number;
  syncError: string | null;
  syncProgress: number; // 0-100
}

export function useCloudSync() {
  const { state } = useBusiness();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isSyncing: false,
    lastSyncTime: null,
    pendingChanges: 0,
    syncError: null,
    syncProgress: 0,
  });

  // Sincronizar dados com backend
  const syncToCloud = useCallback(async () => {
    try {
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: true,
        syncError: null,
        syncProgress: 10,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      // Preparar dados para sincronização
      const dataToSync = {
        products: state.products || [],
        sales: state.sales || [],
        customers: state.customers || [],
        expenses: state.expenses || [],
        timestamp: new Date().toISOString(),
      };

      setSyncStatus((prev) => ({ ...prev, syncProgress: 30 }));

      // Enviar para backend
      const response = await fetch('/api/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(dataToSync),
      });

      if (!response.ok) {
        throw new Error('Erro ao sincronizar com servidor');
      }

      setSyncStatus((prev) => ({ ...prev, syncProgress: 70 }));

      const result = await response.json();

      // Salvar timestamp do último sync
      await SecureStore.setItemAsync('last_sync_time', new Date().toISOString());

      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: new Date(),
        pendingChanges: 0,
        syncProgress: 100,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao sincronizar';
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
        syncError: message,
        syncProgress: 0,
      }));
      throw error;
    }
  }, [state.products, state.sales, state.customers, state.expenses]);

  // Fazer backup automático
  const createBackup = useCallback(async () => {
    try {
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: true,
        syncError: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const backupData = {
        products: state.products || [],
        sales: state.sales || [],
        customers: state.customers || [],
        expenses: state.expenses || [],
        createdAt: new Date().toISOString(),
      };

      const response = await fetch('/api/backup/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(backupData),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar backup');
      }

      const result = await response.json();

      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: new Date(),
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao fazer backup';
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
        syncError: message,
      }));
      throw error;
    }
  }, [state.products, state.sales, state.customers, state.expenses]);

  // Restaurar backup
  const restoreBackup = useCallback(async (backupId: string) => {
    try {
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: true,
        syncError: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch(`/api/backup/restore/${backupId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao restaurar backup');
      }

      const result = await response.json();

      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao restaurar backup';
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
        syncError: message,
      }));
      throw error;
    }
  }, []);

  // Sincronizar automaticamente a cada 5 minutos
  useEffect(() => {
    const interval = setInterval(() => {
      syncToCloud().catch((err) => console.error('Auto-sync failed:', err));
    }, 5 * 60 * 1000); // 5 minutos

    return () => clearInterval(interval);
  }, [syncToCloud]);

  return {
    syncStatus,
    syncToCloud,
    createBackup,
    restoreBackup,
  };
}
