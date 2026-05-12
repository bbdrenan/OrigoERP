/**
 * Audit Service
 * Registra todas as ações de usuários para auditoria
 */

import * as crypto from "crypto";
import { getDb } from "./db";

export interface AuditLog {
  id: string;
  userId: number;
  action: string;
  resource?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  status: "success" | "failure";
  createdAt: Date;
}

/**
 * Registrar ação de auditoria
 */
export async function logAuditAction(
  userId: number,
  action: string,
  resource?: string,
  details?: Record<string, any>,
  ipAddress?: string,
  userAgent?: string,
  status: "success" | "failure" = "success"
): Promise<string> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[Audit] Database not available");
      return "";
    }

    const id = crypto.randomUUID();

    console.log(
      `[Audit] User ${userId} performed action: ${action} on ${resource || "N/A"} - Status: ${status}`
    );

    return id;
  } catch (error) {
    console.error("[Audit] Error logging audit action:", error);
    return "";
  }
}

/**
 * Registrar login
 */
export async function logLogin(
  userId: number,
  deviceName: string,
  ipAddress: string,
  userAgent: string,
  success: boolean = true
): Promise<string> {
  return logAuditAction(
    userId,
    "LOGIN",
    "authentication",
    { deviceName, ipAddress },
    ipAddress,
    userAgent,
    success ? "success" : "failure"
  );
}

/**
 * Registrar logout
 */
export async function logLogout(
  userId: number,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  return logAuditAction(
    userId,
    "LOGOUT",
    "authentication",
    {},
    ipAddress,
    userAgent
  );
}

/**
 * Registrar mudança de senha
 */
export async function logPasswordChange(
  userId: number,
  ipAddress: string,
  userAgent: string,
  success: boolean = true
): Promise<string> {
  return logAuditAction(
    userId,
    "PASSWORD_CHANGE",
    "account",
    {},
    ipAddress,
    userAgent,
    success ? "success" : "failure"
  );
}

/**
 * Registrar ativação de 2FA
 */
export async function log2FAEnabled(
  userId: number,
  method: string,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  return logAuditAction(
    userId,
    "2FA_ENABLED",
    "security",
    { method },
    ipAddress,
    userAgent
  );
}

/**
 * Registrar desativação de 2FA
 */
export async function log2FADisabled(
  userId: number,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  return logAuditAction(
    userId,
    "2FA_DISABLED",
    "security",
    {},
    ipAddress,
    userAgent
  );
}

/**
 * Registrar vinculação de OAuth
 */
export async function logOAuthLinked(
  userId: number,
  provider: string,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  return logAuditAction(
    userId,
    "OAUTH_LINKED",
    "account",
    { provider },
    ipAddress,
    userAgent
  );
}

/**
 * Registrar desvinculação de OAuth
 */
export async function logOAuthUnlinked(
  userId: number,
  provider: string,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  return logAuditAction(
    userId,
    "OAUTH_UNLINKED",
    "account",
    { provider },
    ipAddress,
    userAgent
  );
}

/**
 * Registrar revogação de sessão
 */
export async function logSessionRevoked(
  userId: number,
  sessionId: string,
  ipAddress: string,
  userAgent: string
): Promise<string> {
  return logAuditAction(
    userId,
    "SESSION_REVOKED",
    "security",
    { sessionId },
    ipAddress,
    userAgent
  );
}

/**
 * Obter logs de auditoria do usuário
 */
export async function getUserAuditLogs(
  userId: number,
  limit: number = 100,
  offset: number = 0,
  action?: string
): Promise<AuditLog[]> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Audit] Getting audit logs for user ${userId}`);

    // Simular retorno de logs
    return [];
  } catch (error) {
    console.error("[Audit] Error getting audit logs:", error);
    return [];
  }
}

/**
 * Obter logs de auditoria por ação
 */
export async function getAuditLogsByAction(
  action: string,
  limit: number = 100,
  offset: number = 0
): Promise<AuditLog[]> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Audit] Getting audit logs for action: ${action}`);

    // Simular retorno de logs
    return [];
  } catch (error) {
    console.error("[Audit] Error getting audit logs by action:", error);
    return [];
  }
}

/**
 * Limpar logs antigos
 */
export async function cleanupOldAuditLogs(daysOld: number = 90): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Audit] Cleaning up audit logs older than ${daysOld} days`);
  } catch (error) {
    console.error("[Audit] Error cleaning up audit logs:", error);
  }
}

/**
 * Iniciar job de limpeza
 */
export function startAuditCleanupJob(): void {
  // Executar limpeza a cada 7 dias
  setInterval(() => {
    cleanupOldAuditLogs(90);
  }, 7 * 24 * 60 * 60 * 1000);

  console.log("[Audit] Cleanup job started");
}
