import { useState, useCallback } from 'react';

type NotificationPriority = 'critical' | 'high' | 'medium' | 'low';
type NotificationType = 'stock' | 'sales' | 'payment' | 'goal' | 'system' | 'financial';

interface SmartNotification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: {
    label: string;
    route: string;
  };
}

interface NotificationRule {
  id: string;
  trigger: string;
  condition: string;
  priority: NotificationPriority;
  enabled: boolean;
}

export function useSmartNotifications() {
  const [notifications, setNotifications] = useState<SmartNotification[]>([]);
  const [rules, setRules] = useState<NotificationRule[]>([
    {
      id: 'rule_1',
      trigger: 'Estoque crítico',
      condition: 'Quantidade < 10',
      priority: 'critical',
      enabled: true,
    },
    {
      id: 'rule_2',
      trigger: 'Meta atingida',
      condition: 'Vendas >= Meta',
      priority: 'high',
      enabled: true,
    },
    {
      id: 'rule_3',
      trigger: 'Pagamento vencido',
      condition: 'Data vencimento < hoje',
      priority: 'high',
      enabled: true,
    },
    {
      id: 'rule_4',
      trigger: 'Venda realizada',
      condition: 'Nova venda',
      priority: 'medium',
      enabled: true,
    },
  ]);

  const createNotification = useCallback(
    (
      type: NotificationType,
      title: string,
      message: string,
      priority: NotificationPriority = 'medium',
      action?: { label: string; route: string }
    ) => {
      const notification: SmartNotification = {
        id: `notif_${Date.now()}`,
        type,
        priority,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        action,
      };

      setNotifications([notification, ...notifications]);
      return notification;
    },
    [notifications]
  );

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(notifications.map(n => {
      if (n.id === notificationId) {
        return { ...n, read: true };
      }
      return n;
    }));
  }, [notifications]);

  const deleteNotification = useCallback((notificationId: string) => {
    setNotifications(notifications.filter(n => n.id !== notificationId));
  }, [notifications]);

  const getNotificationsByPriority = useCallback((priority: NotificationPriority) => {
    return notifications.filter(n => n.priority === priority);
  }, [notifications]);

  const getUnreadNotifications = useCallback(() => {
    return notifications.filter(n => !n.read);
  }, [notifications]);

  const getNotificationsByType = useCallback((type: NotificationType) => {
    return notifications.filter(n => n.type === type);
  }, [notifications]);

  const getPrioritizedNotifications = useCallback((limit: number = 10) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return notifications
      .sort((a, b) => {
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      })
      .slice(0, limit);
  }, [notifications]);

  const getNotificationStats = useCallback(() => {
    const critical = notifications.filter(n => n.priority === 'critical').length;
    const high = notifications.filter(n => n.priority === 'high').length;
    const medium = notifications.filter(n => n.priority === 'medium').length;
    const low = notifications.filter(n => n.priority === 'low').length;
    const unread = notifications.filter(n => !n.read).length;

    return {
      total: notifications.length,
      unread,
      byPriority: { critical, high, medium, low },
      needsAttention: critical + high,
    };
  }, [notifications]);

  const createRule = useCallback(
    (trigger: string, condition: string, priority: NotificationPriority) => {
      const rule: NotificationRule = {
        id: `rule_${Date.now()}`,
        trigger,
        condition,
        priority,
        enabled: true,
      };

      setRules([...rules, rule]);
      return rule;
    },
    [rules]
  );

  const updateRule = useCallback(
    (ruleId: string, updates: Partial<NotificationRule>) => {
      setRules(rules.map(r => {
        if (r.id === ruleId) {
          return { ...r, ...updates };
        }
        return r;
      }));
    },
    [rules]
  );

  const deleteRule = useCallback((ruleId: string) => {
    setRules(rules.filter(r => r.id !== ruleId));
  }, [rules]);

  const getEnabledRules = useCallback(() => {
    return rules.filter(r => r.enabled);
  }, [rules]);

  const evaluateRules = useCallback((data: Record<string, any>) => {
    const triggeredNotifications: SmartNotification[] = [];

    getEnabledRules().forEach(rule => {
      // Simular avaliação de regra
      if (Math.random() > 0.7) {
        const notification = createNotification(
          'system',
          rule.trigger,
          `Regra disparada: ${rule.condition}`,
          rule.priority
        );
        triggeredNotifications.push(notification);
      }
    });

    return triggeredNotifications;
  }, [getEnabledRules, createNotification]);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const clearReadNotifications = useCallback(() => {
    setNotifications(notifications.filter(n => !n.read));
  }, [notifications]);

  return {
    notifications,
    rules,
    createNotification,
    markAsRead,
    deleteNotification,
    getNotificationsByPriority,
    getUnreadNotifications,
    getNotificationsByType,
    getPrioritizedNotifications,
    getNotificationStats,
    createRule,
    updateRule,
    deleteRule,
    getEnabledRules,
    evaluateRules,
    clearAllNotifications,
    clearReadNotifications,
  };
}
