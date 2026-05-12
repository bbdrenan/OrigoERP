/**
 * Push Notification Service
 * Handles push notifications for sync events
 */

export interface PushNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'sync-success' | 'sync-failed' | 'conflict' | 'backup' | 'alert';
  data?: Record<string, any>;
  timestamp: number;
  read: boolean;
}

export interface PushSubscription {
  userId: string;
  endpoint: string;
  auth: string;
  p256dh: string;
}

export class PushNotificationService {
  private static subscriptions: Map<string, PushSubscription> = new Map();
  private static notifications: PushNotification[] = [];

  /**
   * Subscribe user to push notifications
   */
  static async subscribe(
    userId: string,
    subscription: PushSubscription
  ): Promise<void> {
    this.subscriptions.set(`${userId}_${subscription.endpoint}`, subscription);
    console.log(`User ${userId} subscribed to push notifications`);
  }

  /**
   * Unsubscribe user from push notifications
   */
  static async unsubscribe(userId: string, endpoint: string): Promise<void> {
    this.subscriptions.delete(`${userId}_${endpoint}`);
    console.log(`User ${userId} unsubscribed from push notifications`);
  }

  /**
   * Send sync success notification
   */
  static async notifySyncSuccess(
    userId: string,
    itemsCount: number
  ): Promise<void> {
    const notification: PushNotification = {
      id: `notif_${Date.now()}`,
      userId,
      title: '✓ Sincronização Concluída',
      message: `${itemsCount} item(s) sincronizado(s) com sucesso`,
      type: 'sync-success',
      data: { itemsCount },
      timestamp: Date.now(),
      read: false,
    };

    await this.sendNotification(notification);
  }

  /**
   * Send sync failed notification
   */
  static async notifySyncFailed(
    userId: string,
    error: string
  ): Promise<void> {
    const notification: PushNotification = {
      id: `notif_${Date.now()}`,
      userId,
      title: '✗ Erro na Sincronização',
      message: `Falha ao sincronizar: ${error}`,
      type: 'sync-failed',
      data: { error },
      timestamp: Date.now(),
      read: false,
    };

    await this.sendNotification(notification);
  }

  /**
   * Send conflict detected notification
   */
  static async notifyConflict(
    userId: string,
    resourceType: string,
    resourceId: number
  ): Promise<void> {
    const notification: PushNotification = {
      id: `notif_${Date.now()}`,
      userId,
      title: '⚠️ Conflito Detectado',
      message: `Conflito encontrado em ${resourceType} #${resourceId}. Toque para resolver.`,
      type: 'conflict',
      data: { resourceType, resourceId },
      timestamp: Date.now(),
      read: false,
    };

    await this.sendNotification(notification);
  }

  /**
   * Send backup notification
   */
  static async notifyBackupCompleted(
    userId: string,
    backupId: string,
    itemsCount: number
  ): Promise<void> {
    const notification: PushNotification = {
      id: `notif_${Date.now()}`,
      userId,
      title: '💾 Backup Concluído',
      message: `Backup de ${itemsCount} item(s) realizado com sucesso`,
      type: 'backup',
      data: { backupId, itemsCount },
      timestamp: Date.now(),
      read: false,
    };

    await this.sendNotification(notification);
  }

  /**
   * Send generic alert
   */
  static async sendAlert(
    userId: string,
    title: string,
    message: string
  ): Promise<void> {
    const notification: PushNotification = {
      id: `notif_${Date.now()}`,
      userId,
      title,
      message,
      type: 'alert',
      timestamp: Date.now(),
      read: false,
    };

    await this.sendNotification(notification);
  }

  /**
   * Send notification to user
   */
  private static async sendNotification(
    notification: PushNotification
  ): Promise<void> {
    try {
      // Store notification
      this.notifications.push(notification);

      // Get user subscriptions
      const userSubscriptions = Array.from(this.subscriptions.values()).filter(
        s => s.userId === notification.userId
      );

      if (userSubscriptions.length === 0) {
        console.log(`No subscriptions found for user ${notification.userId}`);
        return;
      }

      // Send to each subscription (simulated - would use web-push library in production)
      for (const subscription of userSubscriptions) {
        await this.sendToSubscription(notification, subscription);
      }

      console.log(
        `Notification sent to ${userSubscriptions.length} device(s) for user ${notification.userId}`
      );
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }

  /**
   * Send notification to specific subscription
   */
  private static async sendToSubscription(
    notification: PushNotification,
    subscription: PushSubscription
  ): Promise<void> {
    // In production, use web-push library:
    // const webpush = require('web-push');
    // await webpush.sendNotification(subscription, JSON.stringify(notification));

    // For now, simulate sending
    console.log(
      `Sending notification to ${subscription.endpoint}: "${notification.title}"`
    );

    return new Promise(resolve => {
      setTimeout(() => {
        console.log(`Notification delivered`);
        resolve();
      }, 500);
    });
  }

  /**
   * Get user notifications
   */
  static getUserNotifications(userId: string): PushNotification[] {
    return this.notifications.filter(n => n.userId === userId);
  }

  /**
   * Get unread notifications
   */
  static getUnreadNotifications(userId: string): PushNotification[] {
    return this.notifications.filter(n => n.userId === userId && !n.read);
  }

  /**
   * Mark notification as read
   */
  static markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  /**
   * Mark all notifications as read
   */
  static markAllAsRead(userId: string): void {
    this.notifications
      .filter(n => n.userId === userId && !n.read)
      .forEach(n => {
        n.read = true;
      });
  }

  /**
   * Delete notification
   */
  static deleteNotification(notificationId: string): void {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
  }

  /**
   * Get notification statistics
   */
  static getNotificationStats(userId: string) {
    const userNotifications = this.getUserNotifications(userId);
    const unread = this.getUnreadNotifications(userId).length;

    const byType = {
      'sync-success': userNotifications.filter(n => n.type === 'sync-success').length,
      'sync-failed': userNotifications.filter(n => n.type === 'sync-failed').length,
      conflict: userNotifications.filter(n => n.type === 'conflict').length,
      backup: userNotifications.filter(n => n.type === 'backup').length,
      alert: userNotifications.filter(n => n.type === 'alert').length,
    };

    return {
      total: userNotifications.length,
      unread,
      byType,
    };
  }

  /**
   * Get all subscriptions count
   */
  static getSubscriptionCount(): number {
    return this.subscriptions.size;
  }

  /**
   * Get subscriptions for user
   */
  static getUserSubscriptions(userId: string): PushSubscription[] {
    return Array.from(this.subscriptions.values()).filter(s => s.userId === userId);
  }
}
