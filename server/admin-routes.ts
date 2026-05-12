/**
 * Admin REST Routes
 * Endpoints para dashboard administrativo
 */

import { Router, Request, Response } from "express";
import {
  getAdminStats,
  getUsers,
  getUserDetails,
  getSuspiciousUsers,
  disableUser,
  enableUser,
  resetFailedLoginAttempts,
  forceLogoutUser,
  getSecurityStats,
  getActivityReport,
} from "./admin-service";
import { verifyToken } from "./auth-middleware";

const router = Router();

// Middleware para verificar se é admin
async function verifyAdmin(req: Request, res: Response, next: Function) {
  try {
    const userId = (req as any).userId;
    // TODO: Verificar se usuário é admin no banco de dados
    // Por enquanto, apenas usuários com ID 1 são admins
    if (userId !== 1) {
      return res.status(403).json({
        error: "Access denied. Admin privileges required.",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      error: "Failed to verify admin privileges",
    });
  }
}

/**
 * GET /api/admin/stats
 * Obter estatísticas gerais do sistema
 */
router.get("/stats", verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  try {
    const stats = await getAdminStats();
    return res.json(stats);
  } catch (error) {
    console.error("[Admin] Error getting stats:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to get statistics",
    });
  }
});

/**
 * GET /api/admin/users
 * Obter lista de usuários
 */
router.get("/users", verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 500);
    const offset = parseInt(req.query.offset as string) || 0;
    const search = req.query.search as string | undefined;
    const suspicious = req.query.suspicious === "true";
    const twoFactorEnabled = req.query.twoFactorEnabled === "true";

    const users = await getUsers(limit, offset, {
      search,
      suspicious,
      twoFactorEnabled,
    });

    return res.json({
      users,
      count: users.length,
    });
  } catch (error) {
    console.error("[Admin] Error getting users:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to get users",
    });
  }
});

/**
 * GET /api/admin/users/:userId
 * Obter detalhes de um usuário
 */
router.get("/users/:userId", verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.userId);

    const user = await getUserDetails(userId);

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    return res.json(user);
  } catch (error) {
    console.error("[Admin] Error getting user details:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get user details",
    });
  }
});

/**
 * GET /api/admin/suspicious
 * Obter usuários com atividades suspeitas
 */
router.get("/suspicious", verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 500);
    const offset = parseInt(req.query.offset as string) || 0;

    const users = await getSuspiciousUsers(limit, offset);

    return res.json({
      users,
      count: users.length,
    });
  } catch (error) {
    console.error("[Admin] Error getting suspicious users:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get suspicious users",
    });
  }
});

/**
 * POST /api/admin/users/:userId/disable
 * Desabilitar conta de usuário
 */
router.post(
  "/users/:userId/disable",
  verifyToken,
  verifyAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          error: "reason is required",
        });
      }

      const success = await disableUser(userId, reason);

      if (!success) {
        return res.status(500).json({
          error: "Failed to disable user",
        });
      }

      return res.json({
        success: true,
        message: `User ${userId} has been disabled`,
      });
    } catch (error) {
      console.error("[Admin] Error disabling user:", error);
      return res.status(500).json({
        error: error instanceof Error ? error.message : "Failed to disable user",
      });
    }
  }
);

/**
 * POST /api/admin/users/:userId/enable
 * Habilitar conta de usuário
 */
router.post(
  "/users/:userId/enable",
  verifyToken,
  verifyAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);

      const success = await enableUser(userId);

      if (!success) {
        return res.status(500).json({
          error: "Failed to enable user",
        });
      }

      return res.json({
        success: true,
        message: `User ${userId} has been enabled`,
      });
    } catch (error) {
      console.error("[Admin] Error enabling user:", error);
      return res.status(500).json({
        error: error instanceof Error ? error.message : "Failed to enable user",
      });
    }
  }
);

/**
 * POST /api/admin/users/:userId/reset-failed-logins
 * Resetar tentativas de login falhadas
 */
router.post(
  "/users/:userId/reset-failed-logins",
  verifyToken,
  verifyAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);

      const success = await resetFailedLoginAttempts(userId);

      if (!success) {
        return res.status(500).json({
          error: "Failed to reset failed login attempts",
        });
      }

      return res.json({
        success: true,
        message: `Failed login attempts reset for user ${userId}`,
      });
    } catch (error) {
      console.error("[Admin] Error resetting failed logins:", error);
      return res.status(500).json({
        error:
          error instanceof Error ? error.message : "Failed to reset failed logins",
      });
    }
  }
);

/**
 * POST /api/admin/users/:userId/force-logout
 * Forçar logout de todas as sessões
 */
router.post(
  "/users/:userId/force-logout",
  verifyToken,
  verifyAdmin,
  async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);

      const success = await forceLogoutUser(userId);

      if (!success) {
        return res.status(500).json({
          error: "Failed to force logout",
        });
      }

      return res.json({
        success: true,
        message: `All sessions for user ${userId} have been terminated`,
      });
    } catch (error) {
      console.error("[Admin] Error forcing logout:", error);
      return res.status(500).json({
        error: error instanceof Error ? error.message : "Failed to force logout",
      });
    }
  }
);

/**
 * GET /api/admin/security
 * Obter estatísticas de segurança
 */
router.get("/security", verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  try {
    const stats = await getSecurityStats();
    return res.json(stats);
  } catch (error) {
    console.error("[Admin] Error getting security stats:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get security statistics",
    });
  }
});

/**
 * GET /api/admin/activity-report
 * Obter relatório de atividades
 */
router.get("/activity-report", verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  try {
    const days = Math.min(parseInt(req.query.days as string) || 7, 90);

    const report = await getActivityReport(days);

    return res.json({
      report,
      days,
    });
  } catch (error) {
    console.error("[Admin] Error getting activity report:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get activity report",
    });
  }
});

export default router;
