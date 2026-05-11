import { useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SyncItem {
  id: string;
  type: 'sales' | 'products' | 'customers' | 'financial';
  data: any;
  timestamp: number;
  synced: boolean;
}

class RealtimeSyncManager {
  private syncQueue: SyncItem[] = [];
  private isSyncing = false;
  private lastSyncTime = 0;
  private syncInterval = 30000; // 30 segundos
  private listeners: ((items: SyncItem[]) => void)[] = [];

  async initialize() {
    // Carregar fila de sincronização do AsyncStorage
    try {
      const stored = await AsyncStorage.getItem('syncQueue');
      if (stored) {
        this.syncQueue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Erro ao carregar fila de sincronização:', error);
    }

    // Iniciar sincronização periódica
    this.startPeriodicSync();
  }

  // Adicionar item à fila de sincronização
  async addToQueue(item: SyncItem) {
    this.syncQueue.push(item);
    await this.saveSyncQueue();
    this.notifyListeners();
    
    // Tentar sincronizar imediatamente se online
    if (this.isOnline()) {
      this.sync();
    }
  }

  // Sincronizar com servidor
  async sync() {
    if (this.isSyncing || this.syncQueue.length === 0) {
      return;
    }

    this.isSyncing = true;

    try {
      // Agrupar itens por tipo
      const grouped = this.groupByType(this.syncQueue);

      for (const [type, items] of Object.entries(grouped)) {
        try {
          // Enviar para servidor
          const response = await fetch(`/api/sync/${type}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items }),
          });

          if (response.ok) {
            // Remover itens sincronizados
            this.syncQueue = this.syncQueue.filter(
              item => !items.find(i => i.id === item.id)
            );
          }
        } catch (error) {
          console.error(`Erro ao sincronizar ${type}:`, error);
        }
      }

      this.lastSyncTime = Date.now();
      await this.saveSyncQueue();
      this.notifyListeners();
    } finally {
      this.isSyncing = false;
    }
  }

  // Sincronização periódica
  private startPeriodicSync() {
    setInterval(() => {
      if (this.isOnline() && this.syncQueue.length > 0) {
        this.sync();
      }
    }, this.syncInterval);
  }

  // Verificar se está online
  private isOnline(): boolean {
    // Implementar verificação de conectividade real
    return true;
  }

  // Agrupar itens por tipo
  private groupByType(items: SyncItem[]) {
    return items.reduce((acc, item) => {
      if (!acc[item.type]) {
        acc[item.type] = [];
      }
      acc[item.type].push(item);
      return acc;
    }, {} as Record<string, SyncItem[]>);
  }

  // Salvar fila de sincronização
  private async saveSyncQueue() {
    try {
      await AsyncStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Erro ao salvar fila de sincronização:', error);
    }
  }

  // Notificar listeners
  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.syncQueue));
  }

  // Adicionar listener
  subscribe(listener: (items: SyncItem[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Obter status de sincronização
  getStatus() {
    return {
      isSyncing: this.isSyncing,
      queueLength: this.syncQueue.length,
      lastSyncTime: this.lastSyncTime,
    };
  }
}

export const syncManager = new RealtimeSyncManager();

// Hook para usar sincronização em tempo real
export function useRealtimeSync() {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    syncManager.initialize();

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  const addToSync = useCallback(async (item: SyncItem) => {
    await syncManager.addToQueue(item);
  }, []);

  const manualSync = useCallback(() => {
    syncManager.sync();
  }, []);

  const getStatus = useCallback(() => {
    return syncManager.getStatus();
  }, []);

  return {
    addToSync,
    manualSync,
    getStatus,
  };
}
