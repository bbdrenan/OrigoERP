import { useState, useCallback } from 'react';

interface AccountingProvider {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  apiKey?: string;
  lastSync?: string;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
}

interface SyncLog {
  id: string;
  provider: string;
  type: 'nfe' | 'financial' | 'inventory' | 'customers';
  status: 'success' | 'error' | 'pending';
  itemsProcessed: number;
  timestamp: string;
  message?: string;
}

export function useAccountingIntegration() {
  const [providers, setProviders] = useState<AccountingProvider[]>([
    {
      id: 'omie',
      name: 'Omie ERP',
      icon: '📊',
      connected: false,
      syncStatus: 'idle',
    },
    {
      id: 'bluesoft',
      name: 'Bluesoft',
      icon: '🔵',
      connected: false,
      syncStatus: 'idle',
    },
  ]);

  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);

  const connectProvider = useCallback((providerId: string, apiKey: string) => {
    setProviders(providers.map(p => {
      if (p.id === providerId) {
        return {
          ...p,
          connected: true,
          apiKey,
          lastSync: new Date().toISOString(),
          syncStatus: 'success',
        };
      }
      return p;
    }));
  }, [providers]);

  const disconnectProvider = useCallback((providerId: string) => {
    setProviders(providers.map(p => {
      if (p.id === providerId) {
        return {
          ...p,
          connected: false,
          apiKey: undefined,
          syncStatus: 'idle',
        };
      }
      return p;
    }));

    setSyncLogs(syncLogs.filter(log => log.provider !== providerId));
  }, [providers, syncLogs]);

  const syncNFe = useCallback(
    async (providerId: string, nfeData: any[]) => {
      try {
        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return { ...p, syncStatus: 'syncing' };
          }
          return p;
        }));

        // Simular sincronização
        const log: SyncLog = {
          id: `sync_${Date.now()}`,
          provider: providerId,
          type: 'nfe',
          status: 'success',
          itemsProcessed: nfeData.length,
          timestamp: new Date().toISOString(),
          message: `${nfeData.length} NF-e(s) sincronizadas com sucesso`,
        };

        setSyncLogs([...syncLogs, log]);

        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return {
              ...p,
              syncStatus: 'success',
              lastSync: new Date().toISOString(),
            };
          }
          return p;
        }));

        return log;
      } catch (error) {
        const log: SyncLog = {
          id: `sync_${Date.now()}`,
          provider: providerId,
          type: 'nfe',
          status: 'error',
          itemsProcessed: 0,
          timestamp: new Date().toISOString(),
          message: `Erro ao sincronizar NF-e: ${error}`,
        };

        setSyncLogs([...syncLogs, log]);

        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return { ...p, syncStatus: 'error' };
          }
          return p;
        }));

        throw error;
      }
    },
    [providers, syncLogs]
  );

  const syncFinancial = useCallback(
    async (providerId: string, financialData: any) => {
      try {
        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return { ...p, syncStatus: 'syncing' };
          }
          return p;
        }));

        const log: SyncLog = {
          id: `sync_${Date.now()}`,
          provider: providerId,
          type: 'financial',
          status: 'success',
          itemsProcessed: 1,
          timestamp: new Date().toISOString(),
          message: 'Dados financeiros sincronizados com sucesso',
        };

        setSyncLogs([...syncLogs, log]);

        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return {
              ...p,
              syncStatus: 'success',
              lastSync: new Date().toISOString(),
            };
          }
          return p;
        }));

        return log;
      } catch (error) {
        throw new Error(`Financial sync failed: ${error}`);
      }
    },
    [providers, syncLogs]
  );

  const syncInventory = useCallback(
    async (providerId: string, inventoryData: any[]) => {
      try {
        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return { ...p, syncStatus: 'syncing' };
          }
          return p;
        }));

        const log: SyncLog = {
          id: `sync_${Date.now()}`,
          provider: providerId,
          type: 'inventory',
          status: 'success',
          itemsProcessed: inventoryData.length,
          timestamp: new Date().toISOString(),
          message: `${inventoryData.length} item(ns) de estoque sincronizados`,
        };

        setSyncLogs([...syncLogs, log]);

        setProviders(providers.map(p => {
          if (p.id === providerId) {
            return {
              ...p,
              syncStatus: 'success',
              lastSync: new Date().toISOString(),
            };
          }
          return p;
        }));

        return log;
      } catch (error) {
        throw new Error(`Inventory sync failed: ${error}`);
      }
    },
    [providers, syncLogs]
  );

  const getSyncHistory = useCallback((providerId?: string) => {
    if (providerId) {
      return syncLogs.filter(log => log.provider === providerId);
    }
    return syncLogs;
  }, [syncLogs]);

  const getLastSync = useCallback((providerId: string) => {
    const logs = syncLogs.filter(log => log.provider === providerId);
    return logs.length > 0 ? logs[logs.length - 1] : null;
  }, [syncLogs]);

  const getSyncStats = useCallback(() => {
    return {
      totalSyncs: syncLogs.length,
      successfulSyncs: syncLogs.filter(log => log.status === 'success').length,
      failedSyncs: syncLogs.filter(log => log.status === 'error').length,
      totalItemsProcessed: syncLogs.reduce((sum, log) => sum + log.itemsProcessed, 0),
    };
  }, [syncLogs]);

  return {
    providers,
    syncLogs,
    connectProvider,
    disconnectProvider,
    syncNFe,
    syncFinancial,
    syncInventory,
    getSyncHistory,
    getLastSync,
    getSyncStats,
  };
}
