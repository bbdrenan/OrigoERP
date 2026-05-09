/**
 * Hook para gerenciar notificações push de alertas de Ponto de Equilíbrio
 * Envia notificações quando o faturamento se aproxima do PE
 */

import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useFinancialIndicators } from './use-financial-indicators';

// Configurar handler de notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  } as any),
});

export interface PENotificationConfig {
  enabled: boolean;
  thresholds: {
    safe: number; // > 80% (verde)
    warning: number; // 60-80% (amarelo)
    critical: number; // < 60% (vermelho)
  };
  frequency: 'daily' | 'weekly' | 'on-change'; // Com que frequência verificar
}

const DEFAULT_CONFIG: PENotificationConfig = {
  enabled: true,
  thresholds: {
    safe: 80,
    warning: 60,
    critical: 50,
  },
  frequency: 'daily',
};

export function usePENotifications(config: Partial<PENotificationConfig> = {}) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  const indicators = useFinancialIndicators();
  const breakeven = (indicators as any).breakEvenPoint || 0;
  const revenue = (indicators as any).totalRevenue || 0;
  const pePercentage = breakeven > 0 ? Math.round((revenue / breakeven) * 100) : 0;
  const peStatus = pePercentage >= 80 ? 'SAFE' : pePercentage >= 60 ? 'WARNING' : 'CRITICAL';
  const lastNotificationRef = useRef<{
    status: string;
    timestamp: number;
  } | null>(null);

  // Solicitar permissão para notificações
  useEffect(() => {
    const requestPermission = async () => {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') {
          console.warn('Notificação permission not granted');
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
      }
    };

    requestPermission();
  }, []);

  // Verificar e enviar notificações
  useEffect(() => {
    if (!finalConfig.enabled || !breakeven || !revenue) {
      return;
    }

    const checkAndNotify = async () => {
      const now = Date.now();
      const lastNotification = lastNotificationRef.current;

      // Verificar se deve enviar notificação baseado na frequência
      const shouldCheck = !lastNotification || 
        (finalConfig.frequency === 'daily' && now - lastNotification.timestamp > 24 * 60 * 60 * 1000) ||
        (finalConfig.frequency === 'weekly' && now - lastNotification.timestamp > 7 * 24 * 60 * 60 * 1000) ||
        (finalConfig.frequency === 'on-change' && lastNotification.status !== peStatus);

      if (!shouldCheck) {
        return;
      }

      let notification: {
        title: string;
        body: string;
        data: Record<string, string>;
      } | null = null;

      switch (peStatus) {
        case 'CRITICAL':
          notification = {
            title: '🚨 Alerta Crítico - Ponto de Equilíbrio',
            body: `Você está abaixo do PE! Faturamento: R$ ${revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} / PE: R$ ${breakeven.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            data: {
              screen: 'dashboard',
              action: 'view-pe-simulator',
            },
          };
          break;

        case 'WARNING':
          notification = {
            title: '⚠️ Aviso - Próximo ao Ponto de Equilíbrio',
            body: `Você está em ${pePercentage}% do PE. Faturamento: R$ ${revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            data: {
              screen: 'dashboard',
              action: 'view-pe-recommendation',
            },
          };
          break;

        case 'SAFE':
          // Notificação opcional quando atinge SAFE (pode ser desativada)
          if (lastNotification?.status === 'WARNING' || lastNotification?.status === 'CRITICAL') {
            notification = {
              title: '✅ Parabéns - Ponto de Equilíbrio Atingido',
              body: `Você atingiu ${pePercentage}% do PE! Continue assim.`,
              data: {
                screen: 'dashboard',
                action: 'view-metrics',
              },
            };
          }
          break;
      }

      if (notification) {
        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: notification.title,
              body: notification.body,
              data: notification.data,
              sound: 'default',
              badge: 1,
            },
            trigger: null, // Enviar imediatamente
          });

          lastNotificationRef.current = {
            status: peStatus,
            timestamp: now,
          };
        } catch (error) {
          console.error('Error sending notification:', error);
        }
      }
    };

    checkAndNotify();
  }, [breakeven, revenue, pePercentage, peStatus, finalConfig]);

  // Retornar função para enviar notificação manual
  const sendManualNotification = async (title: string, body: string) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: 'default',
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Error sending manual notification:', error);
    }
  };

  // Retornar função para limpar notificações
  const clearNotifications = async () => {
    try {
      await Notifications.dismissAllNotificationsAsync();
      lastNotificationRef.current = null;
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  };

  return {
    peStatus,
    pePercentage,
    revenue,
    breakeven,
    sendManualNotification,
    clearNotifications,
  };
}
