/**
 * OAuth Social Service
 * Gerencia autenticação com Google e GitHub
 */

import * as crypto from "crypto";
import { getDb } from "./db";

export type OAuthProvider = "google" | "github";

interface OAuthAccount {
  id: string;
  userId: number;
  provider: OAuthProvider;
  providerAccountId: string;
  email?: string;
  name?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Gerar URL de autorização OAuth
 */
export function generateOAuthAuthorizationUrl(
  provider: OAuthProvider,
  redirectUri: string
): string {
  const clientId = process.env[`${provider.toUpperCase()}_CLIENT_ID`];

  if (!clientId) {
    throw new Error(`${provider.toUpperCase()}_CLIENT_ID not configured`);
  }

  const state = crypto.randomBytes(16).toString("hex");

  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid profile email",
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === "github") {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "user:email",
      state,
    });
    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  throw new Error(`Unknown OAuth provider: ${provider}`);
}

/**
 * Trocar código OAuth por token de acesso
 */
export async function exchangeCodeForToken(
  provider: OAuthProvider,
  code: string,
  redirectUri: string
): Promise<{ accessToken: string; refreshToken?: string }> {
  const clientId = process.env[`${provider.toUpperCase()}_CLIENT_ID`];
  const clientSecret = process.env[`${provider.toUpperCase()}_CLIENT_SECRET`];

  if (!clientId || !clientSecret) {
    throw new Error(`${provider.toUpperCase()} credentials not configured`);
  }

  try {
    if (provider === "google") {
      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }).toString(),
      });

      const data = (await response.json()) as any;
      return {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
      };
    } else if (provider === "github") {
      const response = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }).toString(),
      });

      const data = (await response.json()) as any;
      return {
        accessToken: data.access_token,
      };
    }

    throw new Error(`Unknown OAuth provider: ${provider}`);
  } catch (error) {
    console.error(`[OAuth] Error exchanging code for ${provider}:`, error);
    throw error;
  }
}

/**
 * Obter informações do usuário do OAuth provider
 */
export async function getOAuthUserInfo(
  provider: OAuthProvider,
  accessToken: string
): Promise<{ id: string; email: string; name: string; avatar?: string }> {
  try {
    if (provider === "google") {
      const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const data = (await response.json()) as any;
      return {
        id: data.id,
        email: data.email,
        name: data.name,
        avatar: data.picture,
      };
    } else if (provider === "github") {
      const response = await fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const data = (await response.json()) as any;

      // Obter email se não estiver disponível no perfil
      let email = data.email;
      if (!email) {
        const emailResponse = await fetch("https://api.github.com/user/emails", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const emails = (await emailResponse.json()) as any[];
        email = emails.find((e: any) => e.primary)?.email || emails[0]?.email;
      }

      return {
        id: data.id.toString(),
        email: email || "",
        name: data.name || data.login,
        avatar: data.avatar_url,
      };
    }

    throw new Error(`Unknown OAuth provider: ${provider}`);
  } catch (error) {
    console.error(`[OAuth] Error getting user info from ${provider}:`, error);
    throw error;
  }
}

/**
 * Encontrar ou criar usuário OAuth
 */
export async function findOrCreateOAuthUser(
  provider: OAuthProvider,
  providerAccountId: string,
  email: string,
  name: string,
  avatar?: string
): Promise<{ userId: number; isNewUser: boolean }> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    // TODO: Implementar lógica real de busca/criação no banco de dados
    console.log(
      `[OAuth] Finding or creating user for ${provider} account ${providerAccountId}`
    );

    // Simular criação de novo usuário
    const userId = Math.floor(Math.random() * 100000);
    return { userId, isNewUser: true };
  } catch (error) {
    console.error("[OAuth] Error finding or creating OAuth user:", error);
    throw error;
  }
}

/**
 * Vincular conta OAuth a usuário existente
 */
export async function linkOAuthAccount(
  userId: number,
  provider: OAuthProvider,
  providerAccountId: string,
  email?: string,
  name?: string,
  avatar?: string
): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const id = crypto.randomUUID();

    console.log(
      `[OAuth] Linking ${provider} account to user ${userId}`
    );

    return true;
  } catch (error) {
    console.error("[OAuth] Error linking OAuth account:", error);
    return false;
  }
}

/**
 * Desvinculcar conta OAuth
 */
export async function unlinkOAuthAccount(
  userId: number,
  provider: OAuthProvider
): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[OAuth] Unlinking ${provider} account from user ${userId}`);

    return true;
  } catch (error) {
    console.error("[OAuth] Error unlinking OAuth account:", error);
    return false;
  }
}

/**
 * Obter contas OAuth vinculadas do usuário
 */
export async function getUserOAuthAccounts(userId: number): Promise<OAuthAccount[]> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    console.log(`[OAuth] Getting OAuth accounts for user ${userId}`);

    return [];
  } catch (error) {
    console.error("[OAuth] Error getting user OAuth accounts:", error);
    return [];
  }
}
