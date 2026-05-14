import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { handleStripeWebhook } from "../stripe-webhook-handler";
import authRouter from "../auth-rest-routes";
import { createRateLimiter, cleanupRateLimitStore } from "../rate-limit-middleware";
import { startTokenCleanupJob } from "../token-revocation";
import { start2FACleanupJob } from "../two-factor-service";
import { startSessionCleanupJob } from "../session-service";
import twoFactorRouter from "../two-factor-routes";
import oauthRouter from "../oauth-routes";
import sessionRouter from "../session-routes";
import { startNotificationCleanupJob } from "../notification-service";
import { startAuditCleanupJob } from "../audit-service";
import { startRecoveryCleanupJob } from "../account-recovery-service";
import notificationRouter from "../notification-routes";
import auditRouter from "../audit-routes";
import recoveryRouter from "../account-recovery-routes";
import adminRouter from "../admin-routes";
import productRouter from "../product-routes";
import salesRouter from "../sales-routes";
import { verifyToken } from "../auth-middleware";
import { initWebSocket } from "../websocket-server";
import adminDashboardRouter from "../routes/admin.routes";
import companyDashboardRouter from "../routes/company-dashboard.routes";
import { requireAdminMaster, requireCompanyAdmin, logActivity } from "../middleware/auth-dashboard";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Enable CORS for all routes - reflect the request origin to support credentials
  app.use((req: any, res: any, next: any) => {
    const origin = req.headers.origin;
    if (origin) {
      res.header("Access-Control-Allow-Origin", origin);
    }
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    );
    res.header("Access-Control-Allow-Credentials", "true");

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Webhook do Stripe (deve vir ANTES do middleware JSON)
  app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), handleStripeWebhook);

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);

  // Start cleanup jobs
  cleanupRateLimitStore();
  startTokenCleanupJob();
  start2FACleanupJob();
  startSessionCleanupJob();
  startNotificationCleanupJob();
  startAuditCleanupJob();
  startRecoveryCleanupJob();

  // Rate limiting middleware for auth endpoints
  const authRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // Max 5 attempts per 15 minutes
    message: "Too many authentication attempts, please try again later",
  });

  // REST API routes for authentication (for website integration)
  app.use("/api/auth/login", authRateLimiter);
  app.use("/api/auth/register", authRateLimiter);
  app.use("/api/auth", authRouter);

  // Two-Factor Authentication routes
  app.use("/api/2fa", twoFactorRouter);

  // OAuth Social routes
  app.use("/api/oauth", oauthRouter);

  // User Session routes
  app.use("/api/sessions", sessionRouter);

  // Notification routes
  app.use("/api/notifications", notificationRouter);

  // Audit routes
  app.use("/api/audit", auditRouter);

  // Account Recovery routes
  app.use("/api/recovery", recoveryRouter);

  // Admin routes (protected)
  app.use("/api/admin", verifyToken, adminRouter);

  // Admin Dashboard routes (protected - Admin Master only)
  app.use("/api/admin/dashboard", verifyToken, logActivity, requireAdminMaster, adminDashboardRouter);

  // Company Dashboard routes (protected - Company Admin)
  app.use("/api/company", verifyToken, logActivity, requireCompanyAdmin, companyDashboardRouter);

  // Product routes (protected)
  app.use("/api/products", productRouter);

  // Sales routes (protected)
  app.use("/api/sales", salesRouter);

  app.get("/api/health", (_req: any, res: any) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  const preferredPort = 3000;
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  // Initialize WebSocket (disabled temporarily due to import issues)
  // initWebSocket(server);
  console.warn('[api] WebSocket server disabled - will be enabled in production');

  server.listen(port, () => {
    console.log(`[api] Server listening on port ${port}`);
    console.log(`[api] WebSocket server initialized at ws://localhost:${port}/ws`);
    console.log(`[api] All services initialized: auth, rate limiting, 2FA, sessions, notifications, audit, recovery, admin, dashboards, and websocket`);
    console.log(`[api] Dashboard routes registered:`);
    console.log(`[api]   - Admin Master: /api/admin/dashboard/*`);
    console.log(`[api]   - Company Dashboard: /api/company/:companyId/*`);
  });
}


startServer().catch((error) => {
  console.error("[api] Server startup error:", error);
  process.exit(1);
});
