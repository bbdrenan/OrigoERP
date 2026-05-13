import React, { createContext, useContext, useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PushNotificationsContextType {
  expoPushToken: string | null;
  notification: Notifications.Notification | null;
  sendNotification: (title: string, body: string, data?: Record<string, any>) => Promise<void>;
  requestPermissions: () => Promise<boolean>;
}

const PushNotificationsContext = createContext<PushNotificationsContextType | undefined>(undefined);

// Configurar manipulador de notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  } as any),
});

export function PushNotificationsProvider({ children }: { children: React.ReactNode }) {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] = React.useState<Notifications.Notification | null>(null);

  // Registrar para notificações push
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  // Listener para notificações recebidas
  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      setNotification(notification);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Listener para notificações respondidas
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notificação respondida:', response.notification);
      // Aqui você pode navegar para uma tela específica baseado na notificação
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const registerForPushNotificationsAsync = async () => {
    try {
      // Verificar se é um dispositivo físico
      if (!Device.isDevice) {
        console.log('Notificações push não funcionam em emulador');
        return;
      }

      // Verificar permissões existentes
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Se não tem permissão, solicitar
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permissão para notificações push negada');
        return;
      }

      // Obter token push
      const token = await Notifications.getExpoPushTokenAsync();
      setExpoPushToken(token.data);

      // Salvar token no AsyncStorage
      await AsyncStorage.setItem('expoPushToken', token.data);

      // Configurar canal de notificações para Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
    } catch (error) {
      console.error('Erro ao registrar para notificações push:', error);
    }
  };

  const requestPermissions = async (): Promise<boolean> => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Erro ao solicitar permissões:', error);
      return false;
    }
  };

  const sendNotification = async (
    title: string,
    body: string,
    data?: Record<string, any>
  ): Promise<void> => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
          sound: true,
          badge: 1,
        },
        trigger: {
          type: 'time',
          seconds: 1,
        } as any,
      });
    } catch (error) {
      console.error('Erro ao enviar notificação:', error);
    }
  };

  return (
    <PushNotificationsContext.Provider
      value={{
        expoPushToken,
        notification,
        sendNotification,
        requestPermissions,
      }}
    >
      {children}
    </PushNotificationsContext.Provider>
  );
}

export function usePushNotifications() {
  const context = useContext(PushNotificationsContext);
  if (!context) {
    throw new Error('usePushNotifications deve ser usado dentro de PushNotificationsProvider');
  }
  return context;
}
