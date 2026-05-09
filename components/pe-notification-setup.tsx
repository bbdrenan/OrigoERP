/**
 * Componente para configurar notificações de PE no app
 * Deve ser adicionado no _layout.tsx para funcionar globalmente
 */

import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { usePENotifications } from '@/hooks/use-pe-notifications';
import { useRouter } from 'expo-router';

export function PENotificationSetup() {
  const router = useRouter();
  const { sendManualNotification } = usePENotifications({
    enabled: true,
    frequency: 'daily',
  });

  // Configurar listener para quando notificação é clicada
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const { data } = response.notification.request.content;
        
        // Navegar para tela apropriada baseado na ação
        if (data?.action === 'view-pe-simulator') {
          router.push('/(tabs)');
        } else if (data?.action === 'view-pe-recommendation') {
          router.push('/(tabs)');
        } else if (data?.action === 'view-metrics') {
          router.push('/(tabs)');
        }
      }
    );

    return () => subscription.remove();
  }, [router]);

  // Teste: enviar notificação ao montar (apenas em desenvolvimento)
  useEffect(() => {
    if (__DEV__) {
      // Descomente para testar:
      // sendManualNotification(
      //   '🧪 Teste de Notificação',
      //   'Esta é uma notificação de teste do OrigoERP'
      // );
    }
  }, [sendManualNotification]);

  return null; // Este componente não renderiza nada
}
