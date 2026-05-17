import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { subscriptions, checkoutSessions, Subscription, CheckoutSession, InsertSubscription, InsertCheckoutSession } from "../drizzle/schema";
import { randomUUID } from "crypto";

const uuidv4 = randomUUID;

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

/**
 * Criar sessão de checkout
 */
export async function createCheckoutSession(
  userId: number,
  sessionId: string,
  plan: "starter" | "pro" | "enterprise"
): Promise<CheckoutSession | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create checkout session: database not available");
    return null;
  }

  try {
    const id = uuidv4();
    const newSession: InsertCheckoutSession = {
      id,
      userId,
      sessionId,
      plan,
      status: "pending",
    };

    await db.insert(checkoutSessions).values(newSession);
    
    const result = await db
      .select()
      .from(checkoutSessions)
      .where(eq(checkoutSessions.id, id))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create checkout session:", error);
    return null;
  }
}

/**
 * Obter sessão de checkout por sessionId
 */
export async function getCheckoutSessionBySessionId(sessionId: string): Promise<CheckoutSession | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(checkoutSessions)
      .where(eq(checkoutSessions.sessionId, sessionId))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get checkout session:", error);
    return null;
  }
}

/**
 * Atualizar status de checkout session
 */
export async function updateCheckoutSessionStatus(
  sessionId: string,
  status: "pending" | "completed" | "failed" | "canceled"
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(checkoutSessions)
      .set({ status, completedAt: status === "completed" ? new Date() : undefined })
      .where(eq(checkoutSessions.sessionId, sessionId));

    return true;
  } catch (error) {
    console.error("[Database] Failed to update checkout session status:", error);
    return false;
  }
}

/**
 * Criar assinatura
 */
export async function createSubscription(
  userId: number,
  plan: "starter" | "pro" | "enterprise",
  stripeSubscriptionId: string,
  stripeCustomerId?: string
): Promise<Subscription | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create subscription: database not available");
    return null;
  }

  try {
    const id = uuidv4();
    const now = new Date();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 dias

    const newSubscription: InsertSubscription = {
      id,
      userId,
      plan,
      status: "active",
      stripeSubscriptionId,
      stripeCustomerId,
      currentPeriodStart: now,
      currentPeriodEnd: endDate,
    };

    await db.insert(subscriptions).values(newSubscription);

    const result = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create subscription:", error);
    return null;
  }
}

/**
 * Obter assinatura ativa do usuário
 */
export async function getActiveSubscription(userId: number): Promise<Subscription | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, userId),
          eq(subscriptions.status, "active")
        )
      )
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get active subscription:", error);
    return null;
  }
}

/**
 * Obter assinatura por Stripe subscription ID
 */
export async function getSubscriptionByStripeId(stripeSubscriptionId: string): Promise<Subscription | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get subscription by Stripe ID:", error);
    return null;
  }
}

/**
 * Atualizar status de assinatura
 */
export async function updateSubscriptionStatus(
  stripeSubscriptionId: string,
  status: "active" | "canceled" | "past_due" | "trial"
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    const updateData: any = { status };
    
    if (status === "canceled") {
      updateData.canceledAt = new Date();
    }

    await db
      .update(subscriptions)
      .set(updateData)
      .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId));

    return true;
  } catch (error) {
    console.error("[Database] Failed to update subscription status:", error);
    return false;
  }
}

/**
 * Cancelar assinatura
 */
export async function cancelSubscription(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(subscriptions)
      .set({ status: "canceled", canceledAt: new Date() })
      .where(
        and(
          eq(subscriptions.userId, userId),
          eq(subscriptions.status, "active")
        )
      );

    return true;
  } catch (error) {
    console.error("[Database] Failed to cancel subscription:", error);
    return false;
  }
}

/**
 * Obter plano do usuário
 */
export async function getUserPlan(userId: number): Promise<"starter" | "pro" | "enterprise" | null> {
  const subscription = await getActiveSubscription(userId);
  return subscription ? subscription.plan : null;
}

/**
 * Verificar se usuário tem assinatura ativa
 */
export async function hasActiveSubscription(userId: number): Promise<boolean> {
  const subscription = await getActiveSubscription(userId);
  return subscription !== null;
}
