/**
 * Authentication middleware for protecting routes
 * Validates JWT tokens and attaches user info to request
 */

import { Request, Response, NextFunction } from "express";
import { AuthServiceBackend } from "./auth-service";
import * as dbAuth from "./db-auth";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
  token?: string;
}

/**
 * Middleware to verify JWT token from Authorization header
 */
export async function verifyToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing or invalid authorization header" });
      return;
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix
    const decoded = AuthServiceBackend.verifyToken(token);

    if (!decoded || !decoded.userId) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    // Get user from database
    const user = await dbAuth.getUserById(decoded.userId);
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: (user.email as string) || "",
      name: (user.name as string) || "",
    };
    req.token = token;

    next();
  } catch (error) {
    console.error("[Auth Middleware] Error:", error);
    res.status(401).json({ error: "Authentication failed" });
  }
}

/**
 * Middleware to verify optional JWT token
 * Does not fail if token is missing, but validates if present
 */
export async function verifyTokenOptional(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      next();
      return;
    }

    const token = authHeader.substring(7);
    const decoded = AuthServiceBackend.verifyToken(token);

    if (decoded && decoded.userId) {
      const user = await dbAuth.getUserById(decoded.userId);
      if (user) {
        req.user = {
          id: user.id,
          email: (user.email as string) || "",
          name: (user.name as string) || "",
        };
        if (token) {
          req.token = token;
        }
      }
    }

    next();
  } catch (error) {
    console.error("[Auth Middleware Optional] Error:", error);
    // Continue without auth on error
    next();
  }
}

/**
 * Require authentication
 * Use this as middleware for protected routes
 */
export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

/**
 * Require admin role
 */
export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  // TODO: Check user role from database
  // For now, just check if user exists
  next();
}
