/**
 * User Session REST Routes
 * Endpoints para gerenciar sessões de usuário
 */

import { Router, Request, Response } from "express";
import {
  createSession,
  getUserSessions,
  revokeSession,
  revokeAllUserSessions,
  updateSessionActivity,
} from "./session-service";
import { verifyToken } from "./auth-middleware";

const router = Router();

/**
 * GET /api/sessions
 * Obter todas as sessões do usuário
 */
router.get("/", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const sessions = await getUserSessions(userId);

    return res.json({
      sessions,
      count: sessions.length,
    });
  } catch (error) {
    console.error("[Session] Error getting sessions:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get sessions",
    });
  }
});

/**
 * POST /api/sessions/:sessionId/revoke
 * Revogar sessão específica
 */
router.post("/:sessionId/revoke", verifyToken, async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const userId = (req as any).userId;

    // TODO: Verificar se a sessão pertence ao usuário

    const success = await revokeSession(sessionId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to revoke session",
      });
    }

    return res.json({
      success: true,
      message: "Session revoked successfully",
    });
  } catch (error) {
    console.error("[Session] Error revoking session:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to revoke session",
    });
  }
});

/**
 * POST /api/sessions/revoke-all
 * Revogar todas as sessões (logout de todos os dispositivos)
 */
router.post("/revoke-all", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const success = await revokeAllUserSessions(userId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to revoke all sessions",
      });
    }

    return res.json({
      success: true,
      message: "All sessions revoked successfully",
    });
  } catch (error) {
    console.error("[Session] Error revoking all sessions:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to revoke all sessions",
    });
  }
});

/**
 * POST /api/sessions/:sessionId/activity
 * Atualizar última atividade da sessão
 */
router.post("/:sessionId/activity", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const success = await updateSessionActivity(sessionId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to update session activity",
      });
    }

    return res.json({
      success: true,
      message: "Session activity updated",
    });
  } catch (error) {
    console.error("[Session] Error updating session activity:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to update session activity",
    });
  }
});

export default router;
