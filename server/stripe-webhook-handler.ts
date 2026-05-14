import { Request, Response } from "express";
import Stripe from "stripe";
import * as dbSub from "./db-subscriptions";

// Initialize Stripe only if key is provided
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

/**
 * Processar webhook do Stripe
 * Deve ser chamado em: POST /api/webhooks/stripe
 */
export async function handleStripeWebhook(req: Request, res: Response) {
  if (!stripe || !webhookSecret) {
    console.warn("[Stripe Webhook] Stripe not configured, skipping webhook");
    return res.status(200).json({ ok: true });
  }

  const sig = req.headers["stripe-signature"] as string;

  if (!sig) {
    console.error("[Stripe Webhook] Missing signature");
    return res.status(400).json({ error: "Missing signature" });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err);
    return res.status(400).json({ error: "Signature verification failed" });
  }

  console.log(`[Stripe Webhook] Received event: ${event.type}`);

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "customer.subscription.created":
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error("[Stripe Webhook] Error processing event:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * Checkout session completada
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  try {
    const userId = parseInt(session.metadata?.userId || "0");
    const planId = session.metadata?.planId as "starter" | "pro" | "enterprise" | undefined;

    if (!userId || !planId) {
      console.error("[Stripe Webhook] Missing userId or planId in metadata");
      return;
    }

    console.log(`[Stripe Webhook] Checkout completed for user ${userId}, plan ${planId}`);

    // Atualizar status da sessão de checkout
    await dbSub.updateCheckoutSessionStatus(session.id, "completed");

    // Criar assinatura no banco de dados
    const stripeSubscriptionId = session.subscription as string;
    const stripeCustomerId = session.customer as string;

    const subscription = await dbSub.createSubscription(
      userId,
      planId,
      stripeSubscriptionId,
      stripeCustomerId
    );

    if (subscription) {
      console.log(`[Stripe Webhook] Subscription created: ${subscription.id}`);
    }
  } catch (error) {
    console.error("[Stripe Webhook] Error handling checkout completed:", error);
  }
}

/**
 * Assinatura criada
 */
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  try {
    const userId = parseInt(subscription.metadata?.userId || "0");
    const planId = subscription.metadata?.planId as "starter" | "pro" | "enterprise" | undefined;

    if (!userId) {
      console.error("[Stripe Webhook] Missing userId in subscription metadata");
      return;
    }

    console.log(`[Stripe Webhook] Subscription created for user ${userId}`);

    // Atualizar status para active
    await dbSub.updateSubscriptionStatus(subscription.id, "active");
  } catch (error) {
    console.error("[Stripe Webhook] Error handling subscription created:", error);
  }
}

/**
 * Assinatura atualizada
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  try {
    const userId = parseInt(subscription.metadata?.userId || "0");
    const status = subscription.status as "active" | "canceled" | "past_due" | "trial";

    console.log(`[Stripe Webhook] Subscription updated for user ${userId}, status: ${status}`);

    // Atualizar status no banco de dados
    await dbSub.updateSubscriptionStatus(subscription.id, status);
  } catch (error) {
    console.error("[Stripe Webhook] Error handling subscription updated:", error);
  }
}

/**
 * Assinatura deletada/cancelada
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  try {
    const userId = parseInt(subscription.metadata?.userId || "0");

    console.log(`[Stripe Webhook] Subscription canceled for user ${userId}`);

    // Atualizar status para canceled
    await dbSub.updateSubscriptionStatus(subscription.id, "canceled");
  } catch (error) {
    console.error("[Stripe Webhook] Error handling subscription deleted:", error);
  }
}

/**
 * Pagamento de fatura bem-sucedido
 */
async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  try {
    const subscriptionId = (invoice as any).subscription as string;

    console.log(`[Stripe Webhook] Invoice payment succeeded for subscription ${subscriptionId}`);

    // Atualizar status para active
    if (subscriptionId) {
      await dbSub.updateSubscriptionStatus(subscriptionId, "active");
    }
  } catch (error) {
    console.error("[Stripe Webhook] Error handling invoice payment succeeded:", error);
  }
}

/**
 * Pagamento de fatura falhou
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  try {
    const subscriptionId = (invoice as any).subscription as string;

    console.log(`[Stripe Webhook] Invoice payment failed for subscription ${subscriptionId}`);

    // Atualizar status para past_due
    if (subscriptionId) {
      await dbSub.updateSubscriptionStatus(subscriptionId, "past_due");
    }
  } catch (error) {
    console.error("[Stripe Webhook] Error handling invoice payment failed:", error);
  }
}
