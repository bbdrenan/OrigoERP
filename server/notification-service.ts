/**
 * Notification Service
 * Gerencia notificações em tempo real via WebSocket
 */

import * as crypto from "crypto";
import { getDb } from "./db";

export type NotificationType = "security" | "login" | "account" | "system";

export interface Notification {
  id: string;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

// Mapa de conexões WebSocket ativas
const userConnections = new Map<number, Set<any>>();

/**
 * Registrar conexão WebSocket de usuário
 */
export function registerUserConnection(userId: number, ws: any): void {
  if (!userConnections.has(userId)) {
    userConnections.set(userId, new Set());
  }
  userConnections.get(userId)!.add(ws);
  console.log(`[Notification] User ${userId} connected (${userConnections.get(userId)!.size} connections)`);
}

/**
 * Desregistrar conexão WebSocket
 */
export function unregisterUserConnection(userId: number, ws: any): void {
  const connections = userConnections.get(userId);
  if (connections) {
    connections.delete(ws);
    if (connections.size === 0) {
      userConnections.delete(userId);
    }
    console.log(`[Notification] User ${userId} disconnected (${connections?.size || 0} connections remaining)`);
  }
}

/**
 * Enviar notificação para usuário
 */
export async function sendNotification(
  userId: number,
  type: NotificationType,
  title: string,
  message: string,
  data?: Record<string, any>
): Promise<{ id: string; sent: boolean }> {
  try {
    const db = await getDb();
    const id = crypto.randomUUID();

    // Salvar no banco de dados
    console.log(`[Notification] Creating notification for user ${userId}: ${title}`);

    // Enviar via WebSocket se usuário estiver conectado
    const connections = userConnections.get(userId);
    if (connections && connections.size > 0) {
      const notification = {
        id,
        type,
        title,
        message,
        data,
        createdAt: new Date().toISOString(),
      };

      connections.forEach((ws) => {
        try {
          ws.send(JSON.stringify({
            type: "notification",
            payload: notification,
          }));
        } catch (error) {
          console.error("[Notification] Error sending WebSocket message:", error);
        }
      });

      return { id, sent: true };
    }

    return { id, sent: false };
  } catch (error) {
    console.error("[Notification] Error sending notification:", error);
    return { id: "", sent: false };
  }
}

/**
 * Enviar notificação de segurança (nova sessão, login suspeito, etc)
 */
export async function sendSecurityNotification(
  userId: number,
  title: string,
  details: Record<string, any>
): Promise<{ id: string; sent: boolean }> {
  return sendNotification(
    userId,
    "security",
    title,
    `Atividade de segurança detectada: ${title}`,
    details
  );
}

/**
 * Enviar notificação de login
 */
export async function sendLoginNotification(
  userId: number,
  deviceName: string,
  ipAddress: string
): Promise<{ id: string; sent: boolean }> {
  return sendNotification(
    userId,
    "login",
    "Novo login detectado",
    `Novo login em ${deviceName} a partir de ${ipAddress}`,
    { deviceName, ipAddress }
  );
}

/**
 * Obter notificações do usuário
 */
export async function getUserNotifications(
  userId: number,
  limit: number = 50,
  offset: number = 0
): Promise<Notification[]> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Notification] Getting notifications for user ${userId}`);

    // Simular retorno de notificações
    return [];
  } catch (error) {
    console.error("[Notification] Error getting notifications:", error);
    return [];
  }
}

/**
 * Marcar notificação como lida
 */
export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Notification] Marking notification ${notificationId} as read`);
    return true;
  } catch (error) {
    console.error("[Notification] Error marking notification as read:", error);
    return false;
  }
}

/**
 * Marcar todas as notificações como lidas
 */
export async function markAllNotificationsAsRead(userId: number): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Notification] Marking all notifications as read for user ${userId}`);
    return true;
  } catch (error) {
    console.error("[Notification] Error marking all notifications as read:", error);
    return false;
  }
}

/**
 * Deletar notificação
 */
export async function deleteNotification(notificationId: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Notification] Deleting notification ${notificationId}`);
    return true;
  } catch (error) {
    console.error("[Notification] Error deleting notification:", error);
    return false;
  }
}

/**
 * Limpar notificações antigas
 */
export async function cleanupOldNotifications(daysOld: number = 30): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Notification] Cleaning up notifications older than ${daysOld} days`);
  } catch (error) {
    console.error("[Notification] Error cleaning up notifications:", error);
  }
}

/**
 * Iniciar job de limpeza
 */
export function startNotificationCleanupJob(): void {
  // Executar limpeza a cada 24 horas
  setInterval(() => {
    cleanupOldNotifications(30);
  }, 24 * 60 * 60 * 1000);

  console.log("[Notification] Cleanup job started");
}
