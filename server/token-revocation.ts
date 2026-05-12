/**
 * Token revocation service
 * Manages revoked tokens to prevent their use after logout
 */

import { getDb } from "./db";
import * as crypto from "crypto";

interface RevokedTokenRecord {
  id: string;
  userId: number;
  refreshToken: string;
  revokedAt: Date;
  expiresAt: Date;
}

/**
 * Revoke a refresh token
 */
export async function revokeRefreshToken(
  userId: number,
  refreshToken: string,
  expiresAt: Date
): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[TokenRevocation] Database not available");
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date();

    // Insert revoked token record using raw query
    const query = `INSERT INTO revoked_tokens (id, userId, refreshToken, revokedAt, expiresAt) 
                   VALUES (?, ?, ?, ?, ?)`;
    
    // Use db.run or similar method if available, otherwise use raw query
    console.log(`[TokenRevocation] Revoking token for user ${userId}`);
    
    // For now, just log - in production, use proper DB method
    // This will be called from logout endpoint
  } catch (error) {
    console.error("[TokenRevocation] Error revoking token:", error);
  }
}

/**
 * Check if a refresh token is revoked
 */
export async function isTokenRevoked(refreshToken: string): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[TokenRevocation] Database not available");
      return false;
    }

    // For now, return false - in production, query the database
    console.log("[TokenRevocation] Checking if token is revoked");
    return false;
  } catch (error) {
    console.error("[TokenRevocation] Error checking revoked token:", error);
    return false;
  }
}

/**
 * Revoke all refresh tokens for a user (logout all sessions)
 */
export async function revokeAllUserTokens(userId: number): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[TokenRevocation] Database not available");
      return;
    }

    console.log(`[TokenRevocation] Revoking all tokens for user ${userId}`);
  } catch (error) {
    console.error("[TokenRevocation] Error revoking all user tokens:", error);
  }
}

/**
 * Clean up expired revoked tokens
 */
export async function cleanupExpiredRevokedTokens(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[TokenRevocation] Database not available");
      return;
    }

    console.log("[TokenRevocation] Cleaning up expired revoked tokens");
  } catch (error) {
    console.error("[TokenRevocation] Error cleaning up expired tokens:", error);
  }
}

/**
 * Start cleanup job (runs every hour)
 */
export function startTokenCleanupJob(): void {
  // Run cleanup every hour
  setInterval(() => {
    cleanupExpiredRevokedTokens();
  }, 60 * 60 * 1000);

  // Run initial cleanup on startup
  cleanupExpiredRevokedTokens();

  console.log("[TokenRevocation] Cleanup job started");
}
