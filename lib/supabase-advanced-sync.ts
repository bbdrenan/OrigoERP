import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSupabaseClient, isSupabaseConfigured } from './supabase-client';

export interface SyncQueueItem {
  id: string;
  table: string;
  operation: 'insert' | 'update' | 'delete';
  data: any;
  timestamp: number;
  retries: number;
}

const SYNC_QUEUE_KEY = 'supabase_sync_queue';
const LAST_SYNC_KEY = 'supabase_last_sync';
const MAX_RETRIES = 3;
const SYNC_INTERVAL = 30000; // 30 segundos

class SupabaseSyncManager {
  private syncQueue: SyncQueueItem[] = [];
  private isSyncing = false;
  private syncInterval: ReturnType<typeof setInterval> | null = null;

  /**
   * Inicializa o gerenciador de sincronização
   */
  async initialize() {
    // Carregar fila de sincronização do armazenamento local
    await this.loadSyncQueue();
    
    // Iniciar sincronização periódica
    this.startPeriodicSync();
  }

  /**
   * Carrega a fila de sincronização do AsyncStorage
   */
  private async loadSyncQueue() {
    try {
      const stored = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
      if (stored) {
        this.syncQueue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Erro ao carregar fila de sincronização:', error);
    }
  }

  /**
   * Salva a fila de sincronização no AsyncStorage
   */
  private async saveSyncQueue() {
    try {
      await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Erro ao salvar fila de sincronização:', error);
    }
  }

  /**
   * Adiciona uma operação à fila de sincronização
   */
  async queueOperation(
    table: string,
    operation: 'insert' | 'update' | 'delete',
    data: any
  ) {
    const item: SyncQueueItem = {
      id: `${table}_${Date.now()}_${Math.random()}`,
      table,
      operation,
      data,
      timestamp: Date.now(),
      retries: 0,
    };

    this.syncQueue.push(item);
    await this.saveSyncQueue();

    // Tentar sincronizar imediatamente
    await this.sync();
  }

  /**
   * Sincroniza a fila com Supabase
   */
  async sync() {
    if (this.isSyncing || this.syncQueue.length === 0) {
      return;
    }

    this.isSyncing = true;

    try {
      const itemsToProcess = [...this.syncQueue];

      for (const item of itemsToProcess) {
        try {
          await this.processItem(item);
          // Remover item da fila após sucesso
          this.syncQueue = this.syncQueue.filter(i => i.id !== item.id);
        } catch (error) {
          console.error(`Erro ao sincronizar ${item.table}:`, error);
          item.retries++;

          // Se excedeu tentativas, remover da fila
          if (item.retries >= MAX_RETRIES) {
            console.warn(`Item ${item.id} excedeu ${MAX_RETRIES} tentativas`);
            this.syncQueue = this.syncQueue.filter(i => i.id !== item.id);
          }
        }
      }

      await this.saveSyncQueue();
      await AsyncStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Processa um item da fila
   */
  private async processItem(item: SyncQueueItem) {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase não está configurado');
    }

    const table = item.table;

    switch (item.operation) {
      case 'insert':
        await supabase.from(table).insert([item.data]);
        break;
      case 'update':
        await supabase
          .from(table)
          .update(item.data)
          .eq('id', item.data.id);
        break;
      case 'delete':
        await supabase
          .from(table)
          .delete()
          .eq('id', item.data.id);
        break;
    }
  }

  /**
   * Inicia sincronização periódica
   */
  private startPeriodicSync() {
    this.syncInterval = setInterval(async () => {
      await this.sync();
    }, SYNC_INTERVAL);
  }

  /**
   * Para sincronização periódica
   */
  stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Obtém o status de sincronização
   */
  async getSyncStatus() {
    const lastSync = await AsyncStorage.getItem(LAST_SYNC_KEY);
    return {
      queueLength: this.syncQueue.length,
      isSyncing: this.isSyncing,
      lastSync: lastSync ? new Date(lastSync) : null,
      pendingItems: this.syncQueue.map(item => ({
        table: item.table,
        operation: item.operation,
        retries: item.retries,
      })),
    };
  }

  /**
   * Limpa a fila de sincronização
   */
  async clearQueue() {
    this.syncQueue = [];
    await this.saveSyncQueue();
  }
}

export const syncManager = new SupabaseSyncManager();
