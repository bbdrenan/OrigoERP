import { useEffect, useState } from 'react';
import { syncManager } from '@/lib/supabase-advanced-sync';

export interface SyncStatus {
  queueLength: number;
  isSyncing: boolean;
  lastSync: Date | null;
  pendingItems: Array<{
    table: string;
    operation: string;
    retries: number;
  }>;
}

/**
 * Hook para gerenciar sincronização com Supabase
 */
export function useSupabaseSync() {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    queueLength: 0,
    isSyncing: false,
    lastSync: null,
    pendingItems: [],
  });

  useEffect(() => {
    // Inicializar sincronização
    syncManager.initialize();

    // Atualizar status periodicamente
    const statusInterval = setInterval(async () => {
      const status = await syncManager.getSyncStatus();
      setSyncStatus(status);
    }, 5000);

    return () => {
      clearInterval(statusInterval);
      syncManager.stopPeriodicSync();
    };
  }, []);

  const sync = async () => {
    await syncManager.sync();
    const status = await syncManager.getSyncStatus();
    setSyncStatus(status);
  };

  const clearQueue = async () => {
    await syncManager.clearQueue();
    setSyncStatus({
      queueLength: 0,
      isSyncing: false,
      lastSync: null,
      pendingItems: [],
    });
  };

  return {
    syncStatus,
    sync,
    clearQueue,
  };
}
