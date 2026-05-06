/**
 * Serviço de sincronização de dados com o servidor
 * Sincroniza vendas, estoque, clientes, despesas e configurações
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SyncChange {
  action: 'create' | 'update' | 'delete';
  entityType: 'sale' | 'product' | 'customer' | 'expense' | 'config';
  entityId: string;
  data: any;
  timestamp: number;
}

export interface SyncState {
  lastSyncTime: number;
  pendingChanges: SyncChange[];
  isSyncing: boolean;
  lastError: string | null;
}

const SYNC_STORAGE_KEY = '@reluiz_sync_state';
const PENDING_CHANGES_KEY = '@reluiz_pending_changes';

export class SyncService {
  private static instance: SyncService;
  private syncState: SyncState = {
    lastSyncTime: 0,
    pendingChanges: [],
    isSyncing: false,
    lastError: null,
  };

  private constructor() {
    this.loadSyncState();
  }

  static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  /**
   * Carregar estado de sincronização do AsyncStorage
   */
  private async loadSyncState(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(SYNC_STORAGE_KEY);
      if (stored) {
        this.syncState = JSON.parse(stored);
      }

      const pendingChanges = await AsyncStorage.getItem(PENDING_CHANGES_KEY);
      if (pendingChanges) {
        this.syncState.pendingChanges = JSON.parse(pendingChanges);
      }
    } catch (error) {
      console.error('Erro ao carregar estado de sincronização:', error);
    }
  }

  /**
   * Salvar estado de sincronização no AsyncStorage
   */
  private async saveSyncState(): Promise<void> {
    try {
      await AsyncStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(this.syncState));
      await AsyncStorage.setItem(PENDING_CHANGES_KEY, JSON.stringify(this.syncState.pendingChanges));
    } catch (error) {
      console.error('Erro ao salvar estado de sincronização:', error);
    }
  }

  /**
   * Adicionar mudança pendente
   */
  addChange(change: Omit<SyncChange, 'timestamp'>): void {
    const syncChange: SyncChange = {
      ...change,
      timestamp: Date.now(),
    };

    this.syncState.pendingChanges.push(syncChange);
    this.saveSyncState();
  }

  /**
   * Sincronizar mudanças com o servidor
   */
  async syncChanges(
    businessId: string,
    syncFn: (data: { businessId: string; changes: SyncChange[] }) => Promise<{ success: boolean; synced: number }>
  ): Promise<boolean> {
    if (this.syncState.isSyncing) {
      return false;
    }

    if (this.syncState.pendingChanges.length === 0) {
      return true;
    }

    this.syncState.isSyncing = true;
    this.syncState.lastError = null;

    try {
      // Chamar função de sincronização (passada como parâmetro)
      const response = await syncFn({
        businessId,
        changes: this.syncState.pendingChanges,
      });

      if (response.success) {
        // Limpar mudanças sincronizadas
        this.syncState.pendingChanges = [];
        this.syncState.lastSyncTime = Date.now();
        await this.saveSyncState();
        return true;
      } else {
        this.syncState.lastError = 'Erro ao sincronizar mudanças';
        return false;
      }
    } catch (error) {
      this.syncState.lastError = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Erro ao sincronizar:', error);
      return false;
    } finally {
      this.syncState.isSyncing = false;
      await this.saveSyncState();
    }
  }

  /**
   * Obter histórico de sincronização
   */
  async getSyncHistory(
    businessId: string,
    historyFn: (data: { businessId: string; limit?: number; offset?: number }) => Promise<any[]>,
    limit: number = 100,
    offset: number = 0
  ): Promise<any[]> {
    try {
      return await historyFn({
        businessId,
        limit,
        offset,
      });
    } catch (error) {
      console.error('Erro ao obter histórico de sincronização:', error);
      return [];
    }
  }

  /**
   * Obter estado de sincronização
   */
  getSyncState(): SyncState {
    return { ...this.syncState };
  }

  /**
   * Limpar mudanças pendentes (cuidado!)
   */
  clearPendingChanges(): void {
    this.syncState.pendingChanges = [];
    this.saveSyncState();
  }

  /**
   * Sincronizar periodicamente
   */
  startPeriodicSync(
    businessId: string,
    syncFn: (data: { businessId: string; changes: SyncChange[] }) => Promise<{ success: boolean; synced: number }>,
    intervalMs: number = 60000
  ): () => void {
    const interval = setInterval(() => {
      this.syncChanges(businessId, syncFn);
    }, intervalMs);

    // Retornar função para parar sincronização
    return () => clearInterval(interval);
  }
}

export const syncService = SyncService.getInstance();
