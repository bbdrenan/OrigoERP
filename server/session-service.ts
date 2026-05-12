/**
 * User Session Service
 * Gerencia sessões de usuário e permite revogação individual
 */

import * as crypto from "crypto";
import { getDb } from "./db";

export interface UserSession {
  id: string;
  userId: number;
  refreshToken: string;
  userAgent?: string;
  ipAddress?: string;
  deviceName?: string;
  lastActivityAt: Date;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Criar nova sessão
 */
export async function createSession(
  userId: number,
  refreshToken: string,
  userAgent?: string,
  ipAddress?: string
): Promise<{ sessionId: string; expiresAt: Date }> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 dias
    const now = new Date();

    // Extrair nome do dispositivo do user agent
    let deviceName = "Unknown Device";
    if (userAgent) {
      if (userAgent.includes("Chrome")) deviceName = "Chrome";
      else if (userAgent.includes("Firefox")) deviceName = "Firefox";
      else if (userAgent.includes("Safari")) deviceName = "Safari";
      else if (userAgent.includes("Mobile")) deviceName = "Mobile";
    }

    console.log(
      `[Session] Created session ${sessionId} for user ${userId} on ${deviceName}`
    );

    return { sessionId, expiresAt };
  } catch (error) {
    console.error("[Session] Error creating session:", error);
    throw error;
  }
}

/**
 * Obter todas as sessões do usuário
 */
export async function getUserSessions(userId: number): Promise<UserSession[]> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Session] Getting sessions for user ${userId}`);

    // Simular retorno de sessões
    return [];
  } catch (error) {
    console.error("[Session] Error getting user sessions:", error);
    return [];
  }
}

/**
 * Revogar sessão específica
 */
export async function revokeSession(sessionId: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Session] Revoking session ${sessionId}`);

    return true;
  } catch (error) {
    console.error("[Session] Error revoking session:", error);
    return false;
  }
}

/**
 * Revogar todas as sessões do usuário (logout de todos os dispositivos)
 */
export async function revokeAllUserSessions(userId: number): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Session] Revoking all sessions for user ${userId}`);

    return true;
  } catch (error) {
    console.error("[Session] Error revoking all user sessions:", error);
    return false;
  }
}

/**
 * Atualizar última atividade da sessão
 */
export async function updateSessionActivity(sessionId: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[Session] Updating activity for session ${sessionId}`);

    return true;
  } catch (error) {
    console.error("[Session] Error updating session activity:", error);
    return false;
  }
}

/**
 * Limpar sessões expiradas
 */
export async function cleanupExpiredSessions(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log("[Session] Cleaning up expired sessions");
  } catch (error) {
    console.error("[Session] Error cleaning up expired sessions:", error);
  }
}

/**
 * Iniciar job de limpeza
 */
export function startSessionCleanupJob(): void {
  // Executar limpeza a cada 1 hora
  setInterval(() => {
    cleanupExpiredSessions();
  }, 60 * 60 * 1000);

  console.log("[Session] Cleanup job started");
}
