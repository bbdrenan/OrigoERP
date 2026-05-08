import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SyncHistoryEntry {
  id: string;
  timestamp: string;
  action: 'sync_started' | 'sync_completed' | 'sync_failed' | 'item_synced' | 'item_failed';
  itemCount?: number;
  itemsSuccessful?: number;
  itemsFailed?: number;
  errorMessage?: string;
  duration?: number; // em ms
}

const STORAGE_KEY = 'reluiz_sync_history';
const MAX_HISTORY_ENTRIES = 50; // Manter apenas os últimos 50 registros

class SyncHistoryService {
  /**
   * Adiciona entrada ao histórico
   */
  async addEntry(entry: Omit<SyncHistoryEntry, 'id' | 'timestamp'>) {
    try {
      const history = await this.getHistory();
      
      const newEntry: SyncHistoryEntry = {
        id: `sync-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        ...entry,
      };

      // Adicionar nova entrada no início
      history.unshift(newEntry);

      // Manter apenas os últimos MAX_HISTORY_ENTRIES
      if (history.length > MAX_HISTORY_ENTRIES) {
        history.splice(MAX_HISTORY_ENTRIES);
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      return newEntry;
    } catch (error) {
      console.error('Erro ao adicionar entrada ao histórico:', error);
      return null;
    }
  }

  /**
   * Obtém histórico completo
   */
  async getHistory(): Promise<SyncHistoryEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      return [];
    }
  }

  /**
   * Obtém últimas N entradas
   */
  async getRecentEntries(count: number = 10): Promise<SyncHistoryEntry[]> {
    try {
      const history = await this.getHistory();
      return history.slice(0, count);
    } catch (error) {
      console.error('Erro ao carregar entradas recentes:', error);
      return [];
    }
  }

  /**
   * Obtém estatísticas do histórico
   */
  async getStatistics() {
    try {
      const history = await this.getHistory();
      
      const stats = {
        totalSyncs: 0,
        successfulSyncs: 0,
        failedSyncs: 0,
        totalItemsSynced: 0,
        totalItemsFailed: 0,
        averageDuration: 0,
        lastSyncTime: null as Date | null,
        firstSyncTime: null as Date | null,
      };

      let totalDuration = 0;
      let syncCount = 0;

      for (const entry of history) {
        if (entry.action === 'sync_completed') {
          stats.totalSyncs++;
          stats.successfulSyncs++;
          if (entry.duration) {
            totalDuration += entry.duration;
            syncCount++;
          }
          if (!stats.lastSyncTime) {
            stats.lastSyncTime = new Date(entry.timestamp);
          }
          stats.firstSyncTime = new Date(entry.timestamp);
        } else if (entry.action === 'sync_failed') {
          stats.totalSyncs++;
          stats.failedSyncs++;
        }

        if (entry.itemsSuccessful) {
          stats.totalItemsSynced += entry.itemsSuccessful;
        }
        if (entry.itemsFailed) {
          stats.totalItemsFailed += entry.itemsFailed;
        }
      }

      if (syncCount > 0) {
        stats.averageDuration = Math.round(totalDuration / syncCount);
      }

      return stats;
    } catch (error) {
      console.error('Erro ao calcular estatísticas:', error);
      return null;
    }
  }

  /**
   * Limpa histórico
   */
  async clearHistory() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Erro ao limpar histórico:', error);
    }
  }

  /**
   * Formata data para exibição
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}m atrás`;
    if (hours < 24) return `${hours}h atrás`;
    if (days < 7) return `${days}d atrás`;

    return date.toLocaleDateString('pt-BR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * Obtém ícone baseado no tipo de ação
   */
  getActionIcon(action: SyncHistoryEntry['action']): string {
    switch (action) {
      case 'sync_started':
        return '⏳';
      case 'sync_completed':
        return '✅';
      case 'sync_failed':
        return '❌';
      case 'item_synced':
        return '📤';
      case 'item_failed':
        return '⚠️';
      default:
        return '•';
    }
  }

  /**
   * Obtém descrição legível da ação
   */
  getActionDescription(entry: SyncHistoryEntry): string {
    switch (entry.action) {
      case 'sync_started':
        return 'Sincronização iniciada';
      case 'sync_completed':
        return `Sincronização concluída (${entry.itemsSuccessful || 0} itens)`;
      case 'sync_failed':
        return `Sincronização falhou: ${entry.errorMessage || 'Erro desconhecido'}`;
      case 'item_synced':
        return `${entry.itemCount || 1} item(ns) sincronizado(s)`;
      case 'item_failed':
        return `Falha ao sincronizar ${entry.itemCount || 1} item(ns)`;
      default:
        return 'Ação desconhecida';
    }
  }
}

export const syncHistoryService = new SyncHistoryService();
