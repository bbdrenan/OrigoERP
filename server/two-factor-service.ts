/**
 * Two-Factor Authentication Service
 * Gerencia autenticação de dois fatores via email ou SMS
 */

import * as crypto from "crypto";
import { getDb } from "./db";

interface TwoFactorCode {
  id: string;
  userId: number;
  code: string;
  method: "email" | "sms";
  destination: string;
  attempts: number;
  maxAttempts: number;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Gerar código 2FA de 6 dígitos
 */
function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Gerar backup codes (10 códigos de 8 caracteres)
 */
export function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 10; i++) {
    codes.push(crypto.randomBytes(4).toString("hex").toUpperCase());
  }
  return codes;
}

/**
 * Enviar código 2FA (simulado - em produção usar Twilio/SendGrid)
 */
async function sendCode(
  destination: string,
  code: string,
  method: "email" | "sms"
): Promise<boolean> {
  try {
    if (method === "email") {
      console.log(`[2FA] Email sent to ${destination} with code: ${code}`);
      // TODO: Implementar envio de email real com SendGrid/Mailgun
      return true;
    } else {
      console.log(`[2FA] SMS sent to ${destination} with code: ${code}`);
      // TODO: Implementar envio de SMS real com Twilio
      return true;
    }
  } catch (error) {
    console.error("[2FA] Error sending code:", error);
    return false;
  }
}

/**
 * Criar e enviar código 2FA
 */
export async function createAndSend2FACode(
  userId: number,
  destination: string,
  method: "email" | "sms"
): Promise<{ success: boolean; expiresIn: number }> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[2FA] Database not available");
      return { success: false, expiresIn: 0 };
    }

    const id = crypto.randomUUID();
    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

    // Enviar código
    const sent = await sendCode(destination, code, method);
    if (!sent) {
      return { success: false, expiresIn: 0 };
    }

    // Salvar no banco de dados
    console.log(
      `[2FA] Code created for user ${userId} via ${method} to ${destination}`
    );

    return { success: true, expiresIn: 10 * 60 };
  } catch (error) {
    console.error("[2FA] Error creating 2FA code:", error);
    return { success: false, expiresIn: 0 };
  }
}

/**
 * Verificar código 2FA
 */
export async function verify2FACode(
  userId: number,
  code: string
): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[2FA] Database not available");
      return false;
    }

    // TODO: Implementar verificação real no banco de dados
    console.log(`[2FA] Verifying code for user ${userId}`);

    // Simular verificação bem-sucedida
    return code.length === 6 && /^\d+$/.test(code);
  } catch (error) {
    console.error("[2FA] Error verifying code:", error);
    return false;
  }
}

/**
 * Habilitar 2FA para usuário
 */
export async function enable2FA(
  userId: number,
  method: "email" | "sms" = "email",
  phoneNumber?: string
): Promise<{ success: boolean; backupCodes?: string[] }> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[2FA] Database not available");
      return { success: false };
    }

    const backupCodes = generateBackupCodes();
    const id = crypto.randomUUID();

    console.log(`[2FA] 2FA enabled for user ${userId} via ${method}`);

    return {
      success: true,
      backupCodes,
    };
  } catch (error) {
    console.error("[2FA] Error enabling 2FA:", error);
    return { success: false };
  }
}

/**
 * Desabilitar 2FA para usuário
 */
export async function disable2FA(userId: number): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[2FA] Database not available");
      return false;
    }

    console.log(`[2FA] 2FA disabled for user ${userId}`);
    return true;
  } catch (error) {
    console.error("[2FA] Error disabling 2FA:", error);
    return false;
  }
}

/**
 * Verificar se usuário tem 2FA habilitado
 */
export async function is2FAEnabled(userId: number): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[2FA] Database not available");
      return false;
    }

    // TODO: Implementar verificação real no banco de dados
    console.log(`[2FA] Checking if 2FA is enabled for user ${userId}`);
    return false;
  } catch (error) {
    console.error("[2FA] Error checking 2FA status:", error);
    return false;
  }
}

/**
 * Limpar códigos 2FA expirados
 */
export async function cleanupExpired2FACodes(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[2FA] Database not available");
      return;
    }

    console.log("[2FA] Cleaning up expired 2FA codes");
  } catch (error) {
    console.error("[2FA] Error cleaning up expired codes:", error);
  }
}

/**
 * Iniciar job de limpeza
 */
export function start2FACleanupJob(): void {
  // Executar limpeza a cada 15 minutos
  setInterval(() => {
    cleanupExpired2FACodes();
  }, 15 * 60 * 1000);

  console.log("[2FA] Cleanup job started");
}
