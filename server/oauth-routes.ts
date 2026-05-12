/**
 * OAuth Social REST Routes
 * Endpoints para autenticação com Google e GitHub
 */

import { Router, Request, Response } from "express";
import {
  generateOAuthAuthorizationUrl,
  exchangeCodeForToken,
  getOAuthUserInfo,
  findOrCreateOAuthUser,
  linkOAuthAccount,
  unlinkOAuthAccount,
  getUserOAuthAccounts,
} from "./oauth-service";
import { AuthServiceBackend } from "./auth-service";
import { verifyToken } from "./auth-middleware";

const router = Router();

/**
 * GET /api/oauth/authorize/:provider
 * Redirecionar para página de autorização do provider
 */
router.get("/authorize/:provider", (req: Request, res: Response) => {
  try {
    const { provider } = req.params;
    const { redirectUri } = req.query;

    if (!["google", "github"].includes(provider)) {
      return res.status(400).json({
        error: "Invalid provider",
      });
    }

    if (!redirectUri || typeof redirectUri !== "string") {
      return res.status(400).json({
        error: "redirectUri is required",
      });
    }

    const authUrl = generateOAuthAuthorizationUrl(
      provider as "google" | "github",
      redirectUri
    );

    return res.json({
      authUrl,
    });
  } catch (error) {
    console.error("[OAuth] Error generating auth URL:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate auth URL",
    });
  }
});

/**
 * POST /api/oauth/callback/:provider
 * Processar callback do OAuth provider
 */
router.post("/callback/:provider", async (req: Request, res: Response) => {
  try {
    const { provider } = req.params;
    const { code, redirectUri } = req.body;

    if (!["google", "github"].includes(provider)) {
      return res.status(400).json({
        error: "Invalid provider",
      });
    }

    if (!code || !redirectUri) {
      return res.status(400).json({
        error: "code and redirectUri are required",
      });
    }

    // Trocar código por token
    const { accessToken } = await exchangeCodeForToken(
      provider as "google" | "github",
      code,
      redirectUri
    );

    // Obter informações do usuário
    const userInfo = await getOAuthUserInfo(
      provider as "google" | "github",
      accessToken
    );

    // Encontrar ou criar usuário
    const { userId, isNewUser } = await findOrCreateOAuthUser(
      provider as "google" | "github",
      userInfo.id,
      userInfo.email,
      userInfo.name,
      userInfo.avatar
    );

    // Gerar tokens JWT
    const jwtAccessToken = AuthServiceBackend.generateToken(userId, 3600);
    const jwtRefreshToken = AuthServiceBackend.generateToken(userId, 30 * 24 * 3600);

    return res.json({
      success: true,
      user: {
        id: userId,
        email: userInfo.email,
        name: userInfo.name,
        avatar: userInfo.avatar,
      },
      accessToken: jwtAccessToken,
      refreshToken: jwtRefreshToken,
      isNewUser,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("[OAuth] Error processing callback:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to process callback",
    });
  }
});

/**
 * POST /api/oauth/link/:provider
 * Vincular conta OAuth a usuário existente
 */
router.post("/link/:provider", verifyToken, async (req: Request, res: Response) => {
  try {
    const { provider } = req.params;
    const { code, redirectUri } = req.body;
    const userId = (req as any).userId;

    if (!["google", "github"].includes(provider)) {
      return res.status(400).json({
        error: "Invalid provider",
      });
    }

    if (!code || !redirectUri) {
      return res.status(400).json({
        error: "code and redirectUri are required",
      });
    }

    // Trocar código por token
    const { accessToken } = await exchangeCodeForToken(
      provider as "google" | "github",
      code,
      redirectUri
    );

    // Obter informações do usuário
    const userInfo = await getOAuthUserInfo(
      provider as "google" | "github",
      accessToken
    );

    // Vincular conta
    const success = await linkOAuthAccount(
      userId,
      provider as "google" | "github",
      userInfo.id,
      userInfo.email,
      userInfo.name,
      userInfo.avatar
    );

    if (!success) {
      return res.status(500).json({
        error: "Failed to link account",
      });
    }

    return res.json({
      success: true,
      message: `${provider} account linked successfully`,
    });
  } catch (error) {
    console.error("[OAuth] Error linking account:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to link account",
    });
  }
});

/**
 * POST /api/oauth/unlink/:provider
 * Desvinculcar conta OAuth
 */
router.post("/unlink/:provider", verifyToken, async (req: Request, res: Response) => {
  try {
    const { provider } = req.params;
    const userId = (req as any).userId;

    if (!["google", "github"].includes(provider)) {
      return res.status(400).json({
        error: "Invalid provider",
      });
    }

    const success = await unlinkOAuthAccount(
      userId,
      provider as "google" | "github"
    );

    if (!success) {
      return res.status(500).json({
        error: "Failed to unlink account",
      });
    }

    return res.json({
      success: true,
      message: `${provider} account unlinked successfully`,
    });
  } catch (error) {
    console.error("[OAuth] Error unlinking account:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to unlink account",
    });
  }
});

/**
 * GET /api/oauth/accounts
 * Obter contas OAuth vinculadas
 */
router.get("/accounts", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const accounts = await getUserOAuthAccounts(userId);

    return res.json({
      accounts,
    });
  } catch (error) {
    console.error("[OAuth] Error getting OAuth accounts:", error);
    return res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to get OAuth accounts",
    });
  }
});

export default router;
