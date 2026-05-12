/**
 * Audit REST Routes
 * Endpoints para visualizar logs de auditoria
 */

import { Router, Request, Response } from "express";
import { getUserAuditLogs, getAuditLogsByAction } from "./audit-service";
import { verifyToken } from "./auth-middleware";

const router = Router();

/**
 * GET /api/audit/logs
 * Obter logs de auditoria do usuário
 */
router.get("/logs", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const limit = Math.min(parseInt(req.query.limit as string) || 100, 500);
    const offset = parseInt(req.query.offset as string) || 0;
    const action = req.query.action as string | undefined;

    let logs;
    if (action) {
      logs = await getAuditLogsByAction(action, limit, offset);
    } else {
      logs = await getUserAuditLogs(userId, limit, offset);
    }

    return res.json({
      logs,
      count: logs.length,
    });
  } catch (error) {
    console.error("[Audit] Error getting audit logs:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get audit logs",
    });
  }
});

/**
 * GET /api/audit/summary
 * Obter resumo de atividades
 */
router.get("/summary", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const logs = await getUserAuditLogs(userId, 1000);

    // Contar ações por tipo
    const actionCounts: Record<string, number> = {};
    logs.forEach((log) => {
      actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
    });

    // Contar falhas
    const failureCount = logs.filter((log) => log.status === "failure").length;

    // Últimos 7 dias
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentLogins = logs.filter(
      (log) =>
        log.action === "LOGIN" &&
        new Date(log.createdAt) > sevenDaysAgo
    ).length;

    return res.json({
      summary: {
        totalActions: logs.length,
        failureCount,
        actionCounts,
        recentLogins,
        lastActivity: logs[0]?.createdAt || null,
      },
    });
  } catch (error) {
    console.error("[Audit] Error getting audit summary:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get audit summary",
    });
  }
});

/**
 * GET /api/audit/suspicious
 * Obter atividades suspeitas
 */
router.get("/suspicious", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const logs = await getUserAuditLogs(userId, 1000);

    // Filtrar atividades suspeitas (falhas de login, mudanças de segurança, etc)
    const suspicious = logs.filter(
      (log) =>
        (log.action === "LOGIN" && log.status === "failure") ||
        log.action === "PASSWORD_CHANGE" ||
        log.action === "2FA_DISABLED" ||
        log.action === "OAUTH_UNLINKED"
    );

    return res.json({
      suspicious,
      count: suspicious.length,
    });
  } catch (error) {
    console.error("[Audit] Error getting suspicious activities:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get suspicious activities",
    });
  }
});

export default router;
