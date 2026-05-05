import { useState, useCallback } from 'react';

interface AccountingSystem {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: string;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
  documentsSync: number;
  transactionsSync: number;
}

interface SyncLog {
  id: string;
  system: string;
  type: 'document' | 'transaction' | 'inventory';
  status: 'success' | 'error' | 'pending';
  itemsCount: number;
  timestamp: string;
  details?: string;
}

export function useAccountingSync() {
  const [systems, setSystems] = useState<AccountingSystem[]>([
    {
      id: 'bluesoft',
      name: 'Bluesoft',
      icon: '📘',
      connected: false,
      syncStatus: 'idle',
      documentsSync: 0,
      transactionsSync: 0,
    },
    {
      id: 'omie',
      name: 'Omie ERP',
      icon: '📊',
      connected: false,
      syncStatus: 'idle',
      documentsSync: 0,
      transactionsSync: 0,
    },
  ]);

  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);

  const connectSystem = useCallback((systemId: string, apiKey: string, apiSecret: string) => {
    setSystems(systems.map(s => {
      if (s.id === systemId) {
        return {
          ...s,
          connected: true,
          lastSync: new Date().toISOString(),
          syncStatus: 'success',
          documentsSync: Math.floor(Math.random() * 500),
          transactionsSync: Math.floor(Math.random() * 1000),
        };
      }
      return s;
    }));

    const log: SyncLog = {
      id: `log_${Date.now()}`,
      system: systemId,
      type: 'document',
      status: 'success',
      itemsCount: 1,
      timestamp: new Date().toISOString(),
      details: `Conectado com sucesso ao ${systemId}`,
    };

    setSyncLogs([...syncLogs, log]);
  }, [systems, syncLogs]);

  const disconnectSystem = useCallback((systemId: string) => {
    setSystems(systems.map(s => {
      if (s.id === systemId) {
        return {
          ...s,
          connected: false,
          syncStatus: 'idle',
          documentsSync: 0,
          transactionsSync: 0,
        };
      }
      return s;
    }));
  }, [systems]);

  const syncDocuments = useCallback(async (systemId: string) => {
    setSystems(systems.map(s => {
      if (s.id === systemId) {
        return { ...s, syncStatus: 'syncing' };
      }
      return s;
    }));

    // Simular sincronização
    setTimeout(() => {
      const itemsCount = Math.floor(Math.random() * 50);
      const log: SyncLog = {
        id: `log_${Date.now()}`,
        system: systemId,
        type: 'document',
        status: 'success',
        itemsCount,
        timestamp: new Date().toISOString(),
        details: `${itemsCount} documentos sincronizados`,
      };

      setSyncLogs([...syncLogs, log]);

      setSystems(systems.map(s => {
        if (s.id === systemId) {
          return {
            ...s,
            syncStatus: 'success',
            documentsSync: s.documentsSync + itemsCount,
            lastSync: new Date().toISOString(),
          };
        }
        return s;
      }));
    }, 2000);
  }, [systems, syncLogs]);

  const syncTransactions = useCallback(async (systemId: string) => {
    setSystems(systems.map(s => {
      if (s.id === systemId) {
        return { ...s, syncStatus: 'syncing' };
      }
      return s;
    }));

    // Simular sincronização
    setTimeout(() => {
      const itemsCount = Math.floor(Math.random() * 100);
      const log: SyncLog = {
        id: `log_${Date.now()}`,
        system: systemId,
        type: 'transaction',
        status: 'success',
        itemsCount,
        timestamp: new Date().toISOString(),
        details: `${itemsCount} transações sincronizadas`,
      };

      setSyncLogs([...syncLogs, log]);

      setSystems(systems.map(s => {
        if (s.id === systemId) {
          return {
            ...s,
            syncStatus: 'success',
            transactionsSync: s.transactionsSync + itemsCount,
            lastSync: new Date().toISOString(),
          };
        }
        return s;
      }));
    }, 2000);
  }, [systems, syncLogs]);

  const syncInventory = useCallback(async (systemId: string) => {
    const itemsCount = Math.floor(Math.random() * 200);
    const log: SyncLog = {
      id: `log_${Date.now()}`,
      system: systemId,
      type: 'inventory',
      status: 'success',
      itemsCount,
      timestamp: new Date().toISOString(),
      details: `${itemsCount} itens de estoque sincronizados`,
    };

    setSyncLogs([...syncLogs, log]);
  }, [syncLogs]);

  const getSyncLogs = useCallback((systemId?: string) => {
    if (systemId) {
      return syncLogs.filter(log => log.system === systemId);
    }
    return syncLogs;
  }, [syncLogs]);

  const getSyncStats = useCallback(() => {
    const successLogs = syncLogs.filter(log => log.status === 'success');
    const errorLogs = syncLogs.filter(log => log.status === 'error');
    const totalItems = successLogs.reduce((sum, log) => sum + log.itemsCount, 0);

    return {
      totalSyncs: syncLogs.length,
      successfulSyncs: successLogs.length,
      failedSyncs: errorLogs.length,
      totalItemsSynced: totalItems,
      connectedSystems: systems.filter(s => s.connected).length,
      lastSync: syncLogs.length > 0 ? syncLogs[syncLogs.length - 1].timestamp : null,
    };
  }, [syncLogs, systems]);

  const getAutoSyncStatus = useCallback(() => {
    return {
      enabled: true,
      interval: 'hourly',
      nextSync: new Date(Date.now() + 3600000).toISOString(),
      lastAutoSync: new Date().toISOString(),
    };
  }, []);

  return {
    systems,
    syncLogs,
    connectSystem,
    disconnectSystem,
    syncDocuments,
    syncTransactions,
    syncInventory,
    getSyncLogs,
    getSyncStats,
    getAutoSyncStatus,
  };
}
