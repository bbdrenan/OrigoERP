/**
 * Two-Factor Authentication REST Routes
 * Endpoints para gerenciar 2FA
 */

import { Router, Request, Response } from "express";
import {
  createAndSend2FACode,
  verify2FACode,
  enable2FA,
  disable2FA,
  is2FAEnabled,
  generateBackupCodes,
} from "./two-factor-service";
import { verifyToken } from "./auth-middleware";

// Middleware para verificar token
const verifyAuthToken = verifyToken;

const router = Router();

/**
 * POST /api/2fa/send-code
 * Enviar código 2FA para email ou SMS
 */
router.post("/send-code", verifyAuthToken, async (req: Request, res: Response) => {
  try {
    const { method, destination } = req.body;
    const userId = (req as any).userId;

    if (!method || !destination) {
      return res.status(400).json({
        error: "method and destination are required",
      });
    }

    if (!["email", "sms"].includes(method)) {
      return res.status(400).json({
        error: "method must be 'email' or 'sms'",
      });
    }

    const result = await createAndSend2FACode(userId, destination, method);

    if (!result.success) {
      return res.status(500).json({
        error: "Failed to send code",
      });
    }

    return res.json({
      success: true,
      message: `Code sent to ${destination}`,
      expiresIn: result.expiresIn,
    });
  } catch (error) {
    console.error("[2FA] Error sending code:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to send code",
    });
  }
});

/**
 * POST /api/2fa/verify-code
 * Verificar código 2FA
 */
router.post("/verify-code", verifyAuthToken, async (req: Request, res: Response) => {
  try {
    const { code } = req.body;
    const userId = (req as any).userId;

    if (!code) {
      return res.status(400).json({
        error: "code is required",
      });
    }

    const isValid = await verify2FACode(userId, code);

    if (!isValid) {
      return res.status(401).json({
        error: "Invalid code",
      });
    }

    return res.json({
      success: true,
      message: "Code verified successfully",
    });
  } catch (error) {
    console.error("[2FA] Error verifying code:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to verify code",
    });
  }
});

/**
 * POST /api/2fa/enable
 * Habilitar 2FA para usuário
 */
router.post("/enable", verifyAuthToken, async (req: Request, res: Response) => {
  try {
    const { method, phoneNumber } = req.body;
    const userId = (req as any).userId;

    const result = await enable2FA(userId, method || "email", phoneNumber);

    if (!result.success) {
      return res.status(500).json({
        error: "Failed to enable 2FA",
      });
    }

    return res.json({
      success: true,
      message: "2FA enabled successfully",
      backupCodes: result.backupCodes,
    });
  } catch (error) {
    console.error("[2FA] Error enabling 2FA:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to enable 2FA",
    });
  }
});

/**
 * POST /api/2fa/disable
 * Desabilitar 2FA para usuário
 */
router.post("/disable", verifyAuthToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const success = await disable2FA(userId);

    if (!success) {
      return res.status(500).json({
        error: "Failed to disable 2FA",
      });
    }

    return res.json({
      success: true,
      message: "2FA disabled successfully",
    });
  } catch (error) {
    console.error("[2FA] Error disabling 2FA:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to disable 2FA",
    });
  }
});

/**
 * GET /api/2fa/status
 * Verificar status de 2FA
 */
router.get("/status", verifyAuthToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const enabled = await is2FAEnabled(userId);

    return res.json({
      enabled,
      message: enabled ? "2FA is enabled" : "2FA is disabled",
    });
  } catch (error) {
    console.error("[2FA] Error checking 2FA status:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to check 2FA status",
    });
  }
});

/**
 * POST /api/2fa/backup-codes
 * Gerar novos backup codes
 */
router.post("/backup-codes", verifyAuthToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const backupCodes = generateBackupCodes();

    return res.json({
      success: true,
      backupCodes,
      message: "Backup codes generated successfully",
    });
  } catch (error) {
    console.error("[2FA] Error generating backup codes:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to generate backup codes",
    });
  }
});

export default router;
