import { useEffect, useState, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  type: 'alert' | 'success' | 'info' | 'warning';
  data?: Record<string, any>;
  timestamp: Date;
  read: boolean;
}

export interface NotificationPreferences {
  stockAlerts: boolean;
  goalAlerts: boolean;
  saleAlerts: boolean;
  systemAlerts: boolean;
  lowStockThreshold: number;
}

export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    stockAlerts: true,
    goalAlerts: true,
    saleAlerts: true,
    systemAlerts: true,
    lowStockThreshold: 10,
  });

  // Configurar notificações
  useEffect(() => {
    registerForPushNotifications();
    setupNotificationHandlers();
  }, []);

  // Registrar para notificações push
  const registerForPushNotifications = async () => {
    try {
      // Solicitar permissão
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permissão de notificação negada');
        return;
      }

      // Obter token Expo Push
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: 'reluiz-business',
      });

      setExpoPushToken(token.data);

      // Salvar token no backend
      const authToken = await SecureStore.getItemAsync('auth_token');
      if (authToken) {
        await fetch('/api/notifications/register-token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`,
          },
          body: JSON.stringify({ expoPushToken: token.data }),
        });
      }

      // Configurar canal de notificação para Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
    } catch (error) {
      console.error('Erro ao registrar para notificações:', error);
    }
  };

  // Configurar handlers de notificação
  const setupNotificationHandlers = () => {
    // Notificação recebida enquanto app está em foreground
    Notifications.addNotificationReceivedListener((notification) => {
      const pushNotification: PushNotification = {
        id: notification.request.identifier,
        title: notification.request.content.title || 'Notificação',
        body: notification.request.content.body || '',
        type: (notification.request.content.data?.type as any) || 'info',
        data: notification.request.content.data,
        timestamp: new Date(),
        read: false,
      };

      setNotifications((prev) => [pushNotification, ...prev]);
    });

    // Usuário clicou na notificação
    Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      handleNotificationPress(data);
    });
  };

  // Enviar notificação local
  const sendLocalNotification = useCallback(
    async (title: string, body: string, type: 'alert' | 'success' | 'info' | 'warning' = 'info') => {
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            data: { type },
            sound: true,
            vibrate: [0, 250, 250, 250],
          },
          trigger: null,
        });
      } catch (error) {
        console.error('Erro ao enviar notificação:', error);
      }
    },
    []
  );

  // Verificar estoque crítico
  const checkLowStock = useCallback(
    async (products: any[]) => {
      if (!preferences.stockAlerts) return;

      const lowStockProducts = products.filter(
        (p) => p.quantity <= preferences.lowStockThreshold
      );

      if (lowStockProducts.length > 0) {
        const message =
          lowStockProducts.length === 1
            ? `${lowStockProducts[0].name} está com estoque baixo`
            : `${lowStockProducts.length} produtos com estoque baixo`;

        await sendLocalNotification('⚠️ Estoque Crítico', message, 'warning');
      }
    },
    [preferences.stockAlerts, preferences.lowStockThreshold, sendLocalNotification]
  );

  // Notificar meta atingida
  const notifyGoalReached = useCallback(
    async (goalName: string, percentage: number) => {
      if (!preferences.goalAlerts) return;

      await sendLocalNotification(
        '🎯 Meta Atingida',
        `${goalName} atingiu ${percentage}% da meta`,
        'success'
      );
    },
    [preferences.goalAlerts, sendLocalNotification]
  );

  // Notificar venda realizada
  const notifySaleCreated = useCallback(
    async (customerName: string, amount: number) => {
      if (!preferences.saleAlerts) return;

      const formattedAmount = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(amount);

      await sendLocalNotification(
        '💰 Nova Venda',
        `Venda de ${formattedAmount} para ${customerName}`,
        'success'
      );
    },
    [preferences.saleAlerts, sendLocalNotification]
  );

  // Notificar erro do sistema
  const notifySystemError = useCallback(
    async (errorMessage: string) => {
      if (!preferences.systemAlerts) return;

      await sendLocalNotification('❌ Erro do Sistema', errorMessage, 'alert');
    },
    [preferences.systemAlerts, sendLocalNotification]
  );

  // Marcar notificação como lida
  const markAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  }, []);

  // Limpar notificações lidas
  const clearReadNotifications = useCallback(() => {
    setNotifications((prev) => prev.filter((n) => !n.read));
  }, []);

  // Atualizar preferências
  const updatePreferences = useCallback((newPreferences: Partial<NotificationPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...newPreferences }));
  }, []);

  // Lidar com clique na notificação
  const handleNotificationPress = (data: any) => {
    if (data?.screen) {
      // Navegar para tela específica
      console.log('Navegar para:', data.screen);
    }
  };

  return {
    expoPushToken,
    notifications,
    preferences,
    sendLocalNotification,
    checkLowStock,
    notifyGoalReached,
    notifySaleCreated,
    notifySystemError,
    markAsRead,
    clearReadNotifications,
    updatePreferences,
  };
}
