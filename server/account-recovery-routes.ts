/**
 * Account Recovery REST Routes
 * Endpoints para recuperação de conta
 */

import { Router, Request, Response } from "express";
import {
  initiateAccountRecovery,
  verifyRecoveryCode,
  resetPasswordWithRecoveryCode,
  getRecoveryStatus,
  cancelAccountRecovery,
} from "./account-recovery-service";

const router = Router();

/**
 * POST /api/recovery/initiate
 * Iniciar processo de recuperação
 */
router.post("/initiate", async (req: Request, res: Response) => {
  try {
    const { email, method } = req.body;

    if (!email) {
      return res.status(400).json({
        error: "email is required",
      });
    }

    if (method && !["email", "sms"].includes(method)) {
      return res.status(400).json({
        error: "method must be 'email' or 'sms'",
      });
    }

    const result = await initiateAccountRecovery(email, method || "email");

    if (!result.success) {
      return res.status(500).json({
        error: "Failed to initiate account recovery",
      });
    }

    return res.json({
      success: true,
      message: `Recovery code sent to ${email}`,
      expiresIn: result.expiresIn,
    });
  } catch (error) {
    console.error("[Recovery] Error initiating recovery:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to initiate recovery",
    });
  }
});

/**
 * POST /api/recovery/verify
 * Verificar código de recuperação
 */
router.post("/verify", async (req: Request, res: Response) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        error: "email and code are required",
      });
    }

    const { valid } = await verifyRecoveryCode(email, code);

    if (!valid) {
      return res.status(401).json({
        error: "Invalid recovery code",
      });
    }

    return res.json({
      success: true,
      message: "Recovery code verified",
    });
  } catch (error) {
    console.error("[Recovery] Error verifying recovery code:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to verify recovery code",
    });
  }
});

/**
 * POST /api/recovery/reset-password
 * Resetar senha com código de recuperação
 */
router.post("/reset-password", async (req: Request, res: Response) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        error: "email, code, and newPassword are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters",
      });
    }

    const result = await resetPasswordWithRecoveryCode(email, code, newPassword);

    if (!result.success) {
      return res.status(500).json({
        error: result.message,
      });
    }

    return res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("[Recovery] Error resetting password:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to reset password",
    });
  }
});

/**
 * GET /api/recovery/status
 * Obter status de recuperação
 */
router.get("/status", async (req: Request, res: Response) => {
  try {
    const { email } = req.query;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        error: "email is required",
      });
    }

    const status = await getRecoveryStatus(email);

    return res.json(status);
  } catch (error) {
    console.error("[Recovery] Error getting recovery status:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get recovery status",
    });
  }
});

/**
 * POST /api/recovery/cancel
 * Cancelar recuperação de conta
 */
router.post("/cancel", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: "email is required",
      });
    }

    const success = await cancelAccountRecovery(email);

    if (!success) {
      return res.status(500).json({
        error: "Failed to cancel account recovery",
      });
    }

    return res.json({
      success: true,
      message: "Account recovery canceled",
    });
  } catch (error) {
    console.error("[Recovery] Error canceling recovery:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to cancel recovery",
    });
  }
});

export default router;
