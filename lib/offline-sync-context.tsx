import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

export type SyncOperation = 'create' | 'update' | 'delete';
export type SyncEntity = 'product' | 'sale' | 'customer';

export interface PendingSync {
  id: string;
  entity: SyncEntity;
  operation: SyncOperation;
  data: any;
  timestamp: string;
  retries: number;
}

interface OfflineSyncContextType {
  isOnline: boolean;
  pendingSyncs: PendingSync[];
  addPendingSync: (sync: Omit<PendingSync, 'id' | 'timestamp' | 'retries'>) => Promise<void>;
  removePendingSync: (id: string) => Promise<void>;
  clearPendingSyncs: () => Promise<void>;
  syncPendingOperations: () => Promise<void>;
}

const OfflineSyncContext = createContext<OfflineSyncContextType | undefined>(undefined);

export function OfflineSyncProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncs, setPendingSyncs] = useState<PendingSync[]>([]);

  // Monitor network status
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: any) => {
      setIsOnline(state.isConnected ?? false);
      if (state.isConnected) {
        syncPendingOperations();
      }
    });

    return () => unsubscribe();
  }, []);

  // Load pending syncs on mount
  useEffect(() => {
    loadPendingSyncs();
  }, []);

  const loadPendingSyncs = async () => {
    try {
      const data = await AsyncStorage.getItem('pending_syncs');
      if (data) {
        setPendingSyncs(JSON.parse(data));
      }
    } catch (error) {
      console.error('Erro ao carregar syncs pendentes:', error);
    }
  };

  const addPendingSync = async (sync: Omit<PendingSync, 'id' | 'timestamp' | 'retries'>) => {
    try {
      const newSync: PendingSync = {
        ...sync,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        retries: 0,
      };

      const updated = [...pendingSyncs, newSync];
      setPendingSyncs(updated);
      await AsyncStorage.setItem('pending_syncs', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao adicionar sync pendente:', error);
      throw error;
    }
  };

  const removePendingSync = async (id: string) => {
    try {
      const updated = pendingSyncs.filter((s) => s.id !== id);
      setPendingSyncs(updated);
      await AsyncStorage.setItem('pending_syncs', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao remover sync pendente:', error);
      throw error;
    }
  };

  const clearPendingSyncs = async () => {
    try {
      setPendingSyncs([]);
      await AsyncStorage.removeItem('pending_syncs');
    } catch (error) {
      console.error('Erro ao limpar syncs pendentes:', error);
      throw error;
    }
  };

  const syncPendingOperations = async (): Promise<void> => {
    if (!isOnline || pendingSyncs.length === 0) return;

    try {
      // Aqui você faria as chamadas à API para sincronizar
      // Por enquanto, apenas limpamos os pendentes após 3 segundos (simulando sync)
      setTimeout(async () => {
        await clearPendingSyncs();
      }, 3000);
    } catch (error) {
      console.error('Erro ao sincronizar operações:', error);
    }
  };

  return (
    <OfflineSyncContext.Provider
      value={{
        isOnline,
        pendingSyncs,
        addPendingSync,
        removePendingSync,
        clearPendingSyncs,
        syncPendingOperations,
      }}
    >
      {children}
    </OfflineSyncContext.Provider>
  );
}

export function useOfflineSync() {
  const context = useContext(OfflineSyncContext);
  if (!context) {
    throw new Error('useOfflineSync deve ser usado dentro de OfflineSyncProvider');
  }
  return context;
}
