import { useEffect, useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus } from 'react-native';

export interface OfflineQueue {
  id: string;
  action: 'create' | 'update' | 'delete';
  entity: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

export interface OfflineStatus {
  isOnline: boolean;
  isConnecting: boolean;
  queuedActions: number;
  lastSyncTime: Date | null;
  isSyncing: boolean;
  syncProgress: number;
}

export function useOfflineMode() {
  const [status, setStatus] = useState<OfflineStatus>({
    isOnline: true,
    isConnecting: false,
    queuedActions: 0,
    lastSyncTime: null,
    isSyncing: false,
    syncProgress: 0,
  });

  const [queue, setQueue] = useState<OfflineQueue[]>([]);
  const appState = useRef(AppState.currentState);

  // Monitorar mudanças no app state
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, []);

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      // App voltou do background, sincronizar se houver fila
      if (queue.length > 0) {
        syncQueue();
      }
    }
    appState.current = nextAppState;
  };

  // Carregar fila do armazenamento
  useEffect(() => {
    loadQueue();
  }, []);

  // Carregar fila do AsyncStorage
  const loadQueue = useCallback(async () => {
    try {
      const storedQueue = await AsyncStorage.getItem('offline_queue');
      if (storedQueue) {
        const parsedQueue = JSON.parse(storedQueue);
        setQueue(parsedQueue);
        setStatus((prev) => ({
          ...prev,
          queuedActions: parsedQueue.length,
        }));
      }
    } catch (error) {
      console.error('Erro ao carregar fila offline:', error);
    }
  }, []);

  // Salvar fila no AsyncStorage
  const saveQueue = useCallback(async (newQueue: OfflineQueue[]) => {
    try {
      await AsyncStorage.setItem('offline_queue', JSON.stringify(newQueue));
      setQueue(newQueue);
      setStatus((prev) => ({
        ...prev,
        queuedActions: newQueue.length,
      }));
    } catch (error) {
      console.error('Erro ao salvar fila offline:', error);
    }
  }, []);

  // Adicionar ação à fila
  const queueAction = useCallback(
    async (action: 'create' | 'update' | 'delete', entity: string, data: any) => {
      const newAction: OfflineQueue = {
        id: `${Date.now()}-${Math.random()}`,
        action,
        entity,
        data,
        timestamp: Date.now(),
        synced: false,
      };

      const newQueue = [...queue, newAction];
      await saveQueue(newQueue);

      // Se online, sincronizar imediatamente
      if (status.isOnline) {
        await syncQueue();
      }

      return newAction.id;
    },
    [queue, status.isOnline, saveQueue]
  );

  // Sincronizar fila com servidor
  const syncQueue = useCallback(async () => {
    if (status.isSyncing || queue.length === 0) return;

    try {
      setStatus((prev) => ({
        ...prev,
        isSyncing: true,
        syncProgress: 0,
      }));

      const unsynced = queue.filter((q) => !q.synced);
      let syncedCount = 0;

      for (const action of unsynced) {
        try {
          const response = await fetch(`/api/offline/sync`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(action),
          });

          if (response.ok) {
            // Marcar como sincronizado
            const updatedQueue = queue.map((q) =>
              q.id === action.id ? { ...q, synced: true } : q
            );
            setQueue(updatedQueue);
            syncedCount++;

            // Atualizar progresso
            setStatus((prev) => ({
              ...prev,
              syncProgress: Math.round((syncedCount / unsynced.length) * 100),
            }));
          }
        } catch (error) {
          console.error('Erro ao sincronizar ação:', error);
        }
      }

      // Remover ações sincronizadas
      const finalQueue = queue.filter((q) => !q.synced);
      await saveQueue(finalQueue);

      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: new Date(),
        syncProgress: 100,
      }));
    } catch (error) {
      console.error('Erro ao sincronizar fila:', error);
      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
      }));
    }
  }, [queue, status.isSyncing, saveQueue]);

  // Limpar fila
  const clearQueue = useCallback(async () => {
    await saveQueue([]);
  }, [saveQueue]);

  // Obter dados do cache offline
  const getCachedData = useCallback(async (key: string) => {
    try {
      const data = await AsyncStorage.getItem(`cache_${key}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Erro ao obter dados do cache:', error);
      return null;
    }
  }, []);

  // Salvar dados no cache offline
  const cacheData = useCallback(async (key: string, data: any) => {
    try {
      await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(data));
    } catch (error) {
      console.error('Erro ao cachear dados:', error);
    }
  }, []);

  // Merge de dados offline com online
  const mergeOfflineData = useCallback(
    (offlineData: any, onlineData: any, mergeStrategy: 'last-write-wins' | 'server-wins' | 'client-wins' = 'last-write-wins') => {
      switch (mergeStrategy) {
        case 'last-write-wins':
          // Usar o mais recente
          return offlineData.timestamp > onlineData.timestamp ? offlineData : onlineData;

        case 'server-wins':
          // Sempre usar dados do servidor
          return onlineData;

        case 'client-wins':
          // Sempre usar dados do cliente
          return offlineData;

        default:
          return onlineData;
      }
    },
    []
  );

  return {
    status,
    queue,
    queueAction,
    syncQueue,
    clearQueue,
    getCachedData,
    cacheData,
    mergeOfflineData,
  };
}
