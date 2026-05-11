/**
 * Sistema de Notificações Inteligentes - OrigoERP
 * 
 * Gerencia 4 tipos de notificações:
 * 1. Críticas (Vermelho) - Ações urgentes
 * 2. Importantes (Amarelo) - Atenção necessária
 * 3. Informativas (Azul) - Informações úteis
 * 4. Sugestões (Verde) - Recomendações
 */

import React from 'react';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type NotificationType = 'critical' | 'important' | 'info' | 'suggestion';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  action?: {
    label: string;
    screen: string;
    params?: Record<string, any>;
  };
  timestamp: Date;
  read: boolean;
}

class NotificationSystem {
  private notifications: Notification[] = [];
  private listeners: ((notifications: Notification[]) => void)[] = [];

  /**
   * Inicializar sistema de notificações
   */
  async initialize() {
    // Carregar notificações do AsyncStorage
    try {
      const stored = await AsyncStorage.getItem('notifications');
      if (stored) {
        this.notifications = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    }

    // Configurar handler de notificações
    Notifications.setNotificationHandler({
      handleNotification: async (notification) => {
        return {
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
          shouldShowBanner: true,
          shouldShowList: true,
        };
      },
    });
  }

  /**
   * Adicionar notificação crítica
   * Exemplos: Estoque zerado, PE atingido (CRITICAL), Erro de sincronização
   */
  addCriticalNotification(title: string, message: string, action?: Notification['action']) {
    const notification: Notification = {
      id: `critical-${Date.now()}`,
      type: 'critical',
      title,
      message,
      action,
      timestamp: new Date(),
      read: false,
    };

    this.addNotification(notification);
    this.sendPushNotification(notification);
  }

  /**
   * Adicionar notificação importante
   * Exemplos: Estoque baixo, PE próximo (WARNING), Venda importante
   */
  addImportantNotification(title: string, message: string, action?: Notification['action']) {
    const notification: Notification = {
      id: `important-${Date.now()}`,
      type: 'important',
      title,
      message,
      action,
      timestamp: new Date(),
      read: false,
    };

    this.addNotification(notification);
    this.sendPushNotification(notification);
  }

  /**
   * Adicionar notificação informativa
   * Exemplos: Sincronização concluída, Relatório gerado, Backup realizado
   */
  addInfoNotification(title: string, message: string, action?: Notification['action']) {
    const notification: Notification = {
      id: `info-${Date.now()}`,
      type: 'info',
      title,
      message,
      action,
      timestamp: new Date(),
      read: false,
    };

    this.addNotification(notification);
  }

  /**
   * Adicionar notificação de sugestão
   * Exemplos: Produto com baixa venda, Oportunidade de reposição, Sugestão de preço
   */
  addSuggestionNotification(title: string, message: string, action?: Notification['action']) {
    const notification: Notification = {
      id: `suggestion-${Date.now()}`,
      type: 'suggestion',
      title,
      message,
      action,
      timestamp: new Date(),
      read: false,
    };

    this.addNotification(notification);
  }

  /**
   * Adicionar notificação genérica
   */
  private addNotification(notification: Notification) {
    this.notifications.unshift(notification);
    this.saveNotifications();
    this.notifyListeners();
  }

  /**
   * Enviar push notification
   */
  private async sendPushNotification(notification: Notification) {
    try {
      const colors = {
        critical: '#EF4444',
        important: '#F59E0B',
        info: '#3B82F6',
        suggestion: '#22C55E',
      };

      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.message,
          data: {
            id: notification.id,
            type: notification.type,
            action: notification.action,
          },
          badge: this.getUnreadCount(),
          color: colors[notification.type],
          sound: notification.type === 'critical' ? 'default' : undefined,
          vibrate: notification.type === 'critical' ? [0, 250, 250, 250] : [0, 100],
        },
        trigger: null, // Enviar imediatamente
      });
    } catch (error) {
      console.error('Erro ao enviar push notification:', error);
    }
  }

  /**
   * Marcar notificação como lida
   */
  markAsRead(id: string) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.saveNotifications();
      this.notifyListeners();
    }
  }

  /**
   * Marcar todas as notificações como lidas
   */
  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    this.saveNotifications();
    this.notifyListeners();
  }

  /**
   * Deletar notificação
   */
  deleteNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.saveNotifications();
    this.notifyListeners();
  }

  /**
   * Limpar todas as notificações
   */
  clearAll() {
    this.notifications = [];
    this.saveNotifications();
    this.notifyListeners();
  }

  /**
   * Obter todas as notificações
   */
  getNotifications(): Notification[] {
    return this.notifications;
  }

  /**
   * Obter notificações não lidas
   */
  getUnreadNotifications(): Notification[] {
    return this.notifications.filter(n => !n.read);
  }

  /**
   * Obter contagem de não lidas
   */
  getUnreadCount(): number {
    return this.getUnreadNotifications().length;
  }

  /**
   * Obter notificações por tipo
   */
  getNotificationsByType(type: NotificationType): Notification[] {
    return this.notifications.filter(n => n.type === type);
  }

  /**
   * Obter notificações críticas
   */
  getCriticalNotifications(): Notification[] {
    return this.getNotificationsByType('critical');
  }

  /**
   * Obter notificações importantes
   */
  getImportantNotifications(): Notification[] {
    return this.getNotificationsByType('important');
  }

  /**
   * Obter notificações informativas
   */
  getInfoNotifications(): Notification[] {
    return this.getNotificationsByType('info');
  }

  /**
   * Obter notificações de sugestão
   */
  getSuggestionNotifications(): Notification[] {
    return this.getNotificationsByType('suggestion');
  }

  /**
   * Inscrever em mudanças de notificações
   */
  subscribe(listener: (notifications: Notification[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notificar listeners
   */
  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.notifications));
  }

  /**
   * Salvar notificações no AsyncStorage
   */
  private async saveNotifications() {
    try {
      await AsyncStorage.setItem('notifications', JSON.stringify(this.notifications));
    } catch (error) {
      console.error('Erro ao salvar notificações:', error);
    }
  }

  /**
   * Obter estatísticas de notificações
   */
  getStats() {
    return {
      total: this.notifications.length,
      unread: this.getUnreadCount(),
      critical: this.getCriticalNotifications().length,
      important: this.getImportantNotifications().length,
      info: this.getInfoNotifications().length,
      suggestions: this.getSuggestionNotifications().length,
    };
  }
}

// Exportar instância singleton
export const notificationSystem = new NotificationSystem();

/**
 * Hook para usar o sistema de notificações
 */
export function useNotifications() {
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);

  React.useEffect(() => {
    // Inicializar sistema
    notificationSystem.initialize();

    // Carregar notificações iniciais
    setNotifications(notificationSystem.getNotifications());
    setUnreadCount(notificationSystem.getUnreadCount());

    // Inscrever em mudanças
    const unsubscribe = notificationSystem.subscribe((newNotifications) => {
      setNotifications(newNotifications);
      setUnreadCount(notificationSystem.getUnreadCount());
    });

    return unsubscribe;
  }, []);

  return {
    notifications,
    unreadCount,
    addCritical: notificationSystem.addCriticalNotification.bind(notificationSystem),
    addImportant: notificationSystem.addImportantNotification.bind(notificationSystem),
    addInfo: notificationSystem.addInfoNotification.bind(notificationSystem),
    addSuggestion: notificationSystem.addSuggestionNotification.bind(notificationSystem),
    markAsRead: notificationSystem.markAsRead.bind(notificationSystem),
    markAllAsRead: notificationSystem.markAllAsRead.bind(notificationSystem),
    deleteNotification: notificationSystem.deleteNotification.bind(notificationSystem),
    clearAll: notificationSystem.clearAll.bind(notificationSystem),
    getStats: notificationSystem.getStats.bind(notificationSystem),
  };
}

// ============================================
// EXEMPLOS DE USO
// ============================================

/**
 * Exemplo 1: Adicionar notificação crítica
 * 
 * notificationSystem.addCriticalNotification(
 *   'Estoque Zerado',
 *   'O produto "Camiseta Azul" está sem estoque',
 *   {
 *     label: 'Repor Estoque',
 *     screen: 'estoque',
 *     params: { productId: '123' }
 *   }
 * );
 */

/**
 * Exemplo 2: Adicionar notificação importante
 * 
 * notificationSystem.addImportantNotification(
 *   'Ponto de Equilíbrio Próximo',
 *   'Você está a R$ 500 do ponto de equilíbrio',
 *   {
 *     label: 'Ver Análise',
 *     screen: 'financeiro',
 *     params: { tab: 'break-even' }
 *   }
 * );
 */

/**
 * Exemplo 3: Adicionar notificação informativa
 * 
 * notificationSystem.addInfoNotification(
 *   'Sincronização Concluída',
 *   'Seus dados foram sincronizados com sucesso'
 * );
 */

/**
 * Exemplo 4: Adicionar notificação de sugestão
 * 
 * notificationSystem.addSuggestionNotification(
 *   'Oportunidade de Reposição',
 *   'O produto "Calça Preta" está com estoque baixo. Considere fazer uma reposição.',
 *   {
 *     label: 'Repor Agora',
 *     screen: 'estoque',
 *     params: { productId: '456' }
 *   }
 * );
 */

/**
 * Exemplo 5: Usar no componente
 * 
 * export function MyComponent() {
 *   const { notifications, unreadCount, addCritical } = useNotifications();
 * 
 *   return (
 *     <View>
 *       <Text>Notificações não lidas: {unreadCount}</Text>
 *       {notifications.map(n => (
 *         <Text key={n.id}>{n.title}</Text>
 *       ))}
 *     </View>
 *   );
 * }
 */
