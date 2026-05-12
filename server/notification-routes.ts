/**
 * Notification REST Routes
 * Endpoints para gerenciar notificações
 */

import { Router, Request, Response } from "express";
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "./notification-service";
import { verifyToken } from "./auth-middleware";

const router = Router();

/**
 * GET /api/notifications
 * Obter notificações do usuário
 */
router.get("/", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const notifications = await getUserNotifications(userId, limit, offset);

    return res.json({
      notifications,
      count: notifications.length,
    });
  } catch (error) {
    console.error("[Notification] Error getting notifications:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get notifications",
    });
  }
});

/**
 * POST /api/notifications/:notificationId/read
 * Marcar notificação como lida
 */
router.post("/:notificationId/read", verifyToken, async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;

    const success = await markNotificationAsRead(notificationId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to mark notification as read",
      });
    }

    return res.json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    console.error("[Notification] Error marking notification as read:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to mark notification as read",
    });
  }
});

/**
 * POST /api/notifications/read-all
 * Marcar todas as notificações como lidas
 */
router.post("/read-all", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const success = await markAllNotificationsAsRead(userId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to mark all notifications as read",
      });
    }

    return res.json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("[Notification] Error marking all notifications as read:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to mark all notifications as read",
    });
  }
});

/**
 * DELETE /api/notifications/:notificationId
 * Deletar notificação
 */
router.delete("/:notificationId", verifyToken, async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;

    const success = await deleteNotification(notificationId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to delete notification",
      });
    }

    return res.json({
      success: true,
      message: "Notification deleted",
    });
  } catch (error) {
    console.error("[Notification] Error deleting notification:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to delete notification",
    });
  }
});

export default router;
