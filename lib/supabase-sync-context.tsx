import React, { createContext, useContext, useEffect, useState } from 'react';
import { syncManager, SyncQueueItem } from './supabase-advanced-sync';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SyncContextType {
  queueLength: number;
  isSyncing: boolean;
  lastSync: Date | null;
  pendingItems: Array<{
    table: string;
    operation: string;
    retries: number;
  }>;
  addToQueue: (table: string, operation: 'insert' | 'update' | 'delete', data: any) => Promise<void>;
  manualSync: () => Promise<void>;
  clearQueue: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export function SupabaseSyncProvider({ children }: { children: React.ReactNode }) {
  const [queueLength, setQueueLength] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [pendingItems, setPendingItems] = useState<any[]>([]);

  useEffect(() => {
    // Inicializar sincronização
    const initSync = async () => {
      await syncManager.initialize();
      await updateStatus();
    };

    initSync();

    // Atualizar status periodicamente
    const statusInterval = setInterval(updateStatus, 5000);

    return () => {
      clearInterval(statusInterval);
      syncManager.stopPeriodicSync();
    };
  }, []);

  const updateStatus = async () => {
    const status = await syncManager.getSyncStatus();
    setQueueLength(status.queueLength);
    setIsSyncing(status.isSyncing);
    setLastSync(status.lastSync);
    setPendingItems(status.pendingItems);
  };

  const addToQueue = async (
    table: string,
    operation: 'insert' | 'update' | 'delete',
    data: any
  ) => {
    await syncManager.queueOperation(table, operation, data);
    await updateStatus();
  };

  const manualSync = async () => {
    await syncManager.sync();
    await updateStatus();
  };

  const clearQueue = async () => {
    await syncManager.clearQueue();
    await updateStatus();
  };

  return (
    <SyncContext.Provider
      value={{
        queueLength,
        isSyncing,
        lastSync,
        pendingItems,
        addToQueue,
        manualSync,
        clearQueue,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
}

export function useSyncContext() {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncContext deve ser usado dentro de SupabaseSyncProvider');
  }
  return context;
}
