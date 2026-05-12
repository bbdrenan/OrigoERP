import { Router, Request, Response } from "express";
import * as dbAuth from "./db-auth";
import { AuthServiceBackend } from "./auth-service";

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user with email and password
 */
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        error: "Missing required fields: name, email, password",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters",
      });
    }

    // Check if user already exists
    let existingUser;
    try {
      existingUser = await dbAuth.getUserByEmail(email);
    } catch (error) {
      console.error("[Auth] Error checking existing user:", error);
      // Continue with registration even if check fails
      existingUser = null;
    }
    
    if (existingUser) {
      return res.status(400).json({
        error: "User already exists",
      });
    }

    // Hash password
    const passwordHash = await dbAuth.hashPassword(password);

    // Create user (openId is generated internally)
    const user = await dbAuth.createUser({
      email,
      name,
      passwordHash,
      loginMethod: "email",
    });

    // Generate tokens
    const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
    const refreshToken = AuthServiceBackend.generateRefreshToken(user.id);

    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      accessToken,
      refreshToken,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("[Auth] Register error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Registration failed",
    });
  }
});

/**
 * POST /api/auth/login
 * Login with email and password
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        error: "Missing required fields: email, password",
      });
    }

    // Validate credentials
    const result = await dbAuth.validateCredentials(email, password);
    if (!result) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const { user, tokens } = result;

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("[Auth] Login error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Login failed",
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout user (revoke tokens and clear session)
 */
router.post("/logout", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;

    // Extract user ID from token if available
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decoded = AuthServiceBackend.verifyToken(token);

      if (decoded && decoded.userId) {
        console.log(`[Auth] User ${decoded.userId} logging out`);
        // Token revocation will be implemented in token-revocation service
      }
    }

    // Clear session cookie
    res.clearCookie("session", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    console.error("[Auth] Logout error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Logout failed",
    });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post("/refresh", async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        error: "Missing refresh token",
      });
    }

    // Verify refresh token
    const decoded = AuthServiceBackend.verifyToken(refreshToken);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({
        error: "Invalid or expired refresh token",
      });
    }

    // Get user from database
    const user = await dbAuth.getUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    // Generate new tokens
    const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
    const newRefreshToken = AuthServiceBackend.generateRefreshToken(user.id);

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("[Auth] Refresh error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Token refresh failed",
    });
  }
});

/**
 * GET /api/auth/me
 * Get current user info (requires authentication)
 */
router.get("/me", async (req: Request, res: Response) => {
  try {
    // Get user from context (set by auth middleware if available)
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({
        error: "Not authenticated",
      });
    }

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("[Auth] Me error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to get user info",
    });
  }
});

export default router;
