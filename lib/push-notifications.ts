import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configurar handler de notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface NotificationData {
  type: 'sale' | 'stock' | 'payment' | 'alert' | 'info';
  title: string;
  body: string;
  data?: Record<string, any>;
}

class PushNotificationManager {
  private expoPushToken: string | null = null;
  private listeners: ((notification: Notifications.Notification) => void)[] = [];

  async initialize() {
    // Registrar para receber notificações
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permissão de notificação negada');
        return;
      }

      // Obter token Expo Push
      try {
        this.expoPushToken = (await Notifications.getExpoPushTokenAsync()).data;
        await AsyncStorage.setItem('expoPushToken', this.expoPushToken);
        console.log('Expo Push Token:', this.expoPushToken);
      } catch (error) {
        console.error('Erro ao obter Expo Push Token:', error);
      }
    } catch (error) {
      console.error('Erro ao inicializar notificações:', error);
    }

    // Configurar listeners
    this.setupListeners();
  }

  private setupListeners() {
    // Listener para notificações recebidas enquanto app está aberto
    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        this.notifyListeners(notification);
      }
    );

    // Listener para notificações tocadas
    const responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const { notification } = response;
        this.handleNotificationResponse(notification);
      }
    );

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }

  // Enviar notificação local
  async sendLocalNotification(data: NotificationData) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: data.title,
          body: data.body,
          data: data.data,
          badge: 1,
          sound: 'default',
        },
        trigger: null, // Enviar imediatamente
      });
    } catch (error) {
      console.error('Erro ao enviar notificação local:', error);
    }
  }

  // Agendar notificação para mais tarde
  async scheduleNotification(data: NotificationData, delayMs: number) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: data.title,
          body: data.body,
          data: data.data,
          badge: 1,
          sound: 'default',
        },
        trigger: {
          seconds: Math.ceil(delayMs / 1000),
        } as any,
      });
    } catch (error) {
      console.error('Erro ao agendar notificação:', error);
    }
  }

  // Notificações por tipo
  async notifySale(amount: number, customer: string) {
    await this.sendLocalNotification({
      type: 'sale',
      title: '💰 Nova Venda!',
      body: `Venda de R$ ${amount.toFixed(2)} para ${customer}`,
      data: { type: 'sale', amount, customer },
    });
  }

  async notifyLowStock(productName: string, quantity: number) {
    await this.sendLocalNotification({
      type: 'stock',
      title: '⚠️ Estoque Baixo',
      body: `${productName} com apenas ${quantity} unidades`,
      data: { type: 'stock', productName, quantity },
    });
  }

  async notifyPaymentReceived(amount: number) {
    await this.sendLocalNotification({
      type: 'payment',
      title: '✅ Pagamento Recebido',
      body: `R$ ${amount.toFixed(2)} depositado em sua conta`,
      data: { type: 'payment', amount },
    });
  }

  async notifyAlert(title: string, message: string) {
    await this.sendLocalNotification({
      type: 'alert',
      title,
      body: message,
      data: { type: 'alert' },
    });
  }

  // Lidar com resposta de notificação
  private handleNotificationResponse(notification: Notifications.Notification) {
    const data = notification.request.content.data;
    
    // Navegar para tela apropriada baseado no tipo
    switch (data.type) {
      case 'sale':
        // Navegar para tela de vendas
        break;
      case 'stock':
        // Navegar para tela de estoque
        break;
      case 'payment':
        // Navegar para tela de financeiro
        break;
    }
  }

  // Notificar listeners
  private notifyListeners(notification: Notifications.Notification) {
    this.listeners.forEach(listener => listener(notification));
  }

  // Adicionar listener
  subscribe(listener: (notification: Notifications.Notification) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  // Obter token
  getToken() {
    return this.expoPushToken;
  }
}

export const pushNotificationManager = new PushNotificationManager();

// Hook para usar push notifications
export function usePushNotifications() {
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pushNotificationManager.initialize();

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  return {
    sendNotification: (data: NotificationData) =>
      pushNotificationManager.sendLocalNotification(data),
    scheduleNotification: (data: NotificationData, delayMs: number) =>
      pushNotificationManager.scheduleNotification(data, delayMs),
    notifySale: (amount: number, customer: string) =>
      pushNotificationManager.notifySale(amount, customer),
    notifyLowStock: (productName: string, quantity: number) =>
      pushNotificationManager.notifyLowStock(productName, quantity),
    notifyPaymentReceived: (amount: number) =>
      pushNotificationManager.notifyPaymentReceived(amount),
    notifyAlert: (title: string, message: string) =>
      pushNotificationManager.notifyAlert(title, message),
  };
}
