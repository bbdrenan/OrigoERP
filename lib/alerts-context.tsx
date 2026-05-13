import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AlertType = 'info' | 'warning' | 'error' | 'success';

export interface Alert {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

interface AlertsContextType {
  alerts: Alert[];
  unreadCount: number;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp' | 'read'>) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  deleteAlert: (id: string) => Promise<void>;
  clearAllAlerts: () => Promise<void>;
  loadAlerts: () => Promise<void>;
}

const AlertsContext = createContext<AlertsContextType | undefined>(undefined);

export function AlertsProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // Carregar alertas ao montar
  React.useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await AsyncStorage.getItem('alerts');
      if (data) {
        setAlerts(JSON.parse(data));
      }
    } catch (error) {
      console.error('Erro ao carregar alertas:', error);
    }
  }, []);

  const addAlert = useCallback(
    async (alert: Omit<Alert, 'id' | 'timestamp' | 'read'>) => {
      try {
        const newAlert: Alert = {
          ...alert,
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          read: false,
        };

        const updated = [newAlert, ...alerts];
        setAlerts(updated);
        await AsyncStorage.setItem('alerts', JSON.stringify(updated));
      } catch (error) {
        console.error('Erro ao adicionar alerta:', error);
        throw error;
      }
    },
    [alerts]
  );

  const markAsRead = useCallback(
    async (id: string) => {
      try {
        const updated = alerts.map((a) => (a.id === id ? { ...a, read: true } : a));
        setAlerts(updated);
        await AsyncStorage.setItem('alerts', JSON.stringify(updated));
      } catch (error) {
        console.error('Erro ao marcar alerta como lido:', error);
        throw error;
      }
    },
    [alerts]
  );

  const deleteAlert = useCallback(
    async (id: string) => {
      try {
        const updated = alerts.filter((a) => a.id !== id);
        setAlerts(updated);
        await AsyncStorage.setItem('alerts', JSON.stringify(updated));
      } catch (error) {
        console.error('Erro ao deletar alerta:', error);
        throw error;
      }
    },
    [alerts]
  );

  const clearAllAlerts = useCallback(async () => {
    try {
      setAlerts([]);
      await AsyncStorage.removeItem('alerts');
    } catch (error) {
      console.error('Erro ao limpar alertas:', error);
      throw error;
    }
  }, []);

  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <AlertsContext.Provider
      value={{
        alerts,
        unreadCount,
        addAlert,
        markAsRead,
        deleteAlert,
        clearAllAlerts,
        loadAlerts,
      }}
    >
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  const context = useContext(AlertsContext);
  if (!context) {
    throw new Error('useAlerts deve ser usado dentro de AlertsProvider');
  }
  return context;
}
