import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as dbSub from "./db-subscriptions";
import Stripe from "stripe";
import { randomUUID } from "crypto";

// Inicializar Stripe com chave secreta
// Use chave de teste para desenvolvimento: sk_test_4eC39HqLyjWDarhtT657tB32
const stripeKey = process.env.STRIPE_SECRET_KEY || "sk_test_4eC39HqLyjWDarhtT657tB32";
const stripe = new Stripe(stripeKey);

const PLANS = {
  starter: {
    name: "Starter",
    price: 2900, // R$ 29.00 em centavos
    currency: "brl",
  },
  pro: {
    name: "Pro",
    price: 7900, // R$ 79.00 em centavos
    currency: "brl",
  },
  enterprise: {
    name: "Enterprise",
    price: 19900, // R$ 199.00 em centavos
    currency: "brl",
  },
};

export const stripeRouter = router({
  /**
   * Criar sessão de checkout
   * POST /trpc/stripe.createCheckout
   */
  createCheckout: protectedProcedure
    .input(
      z.object({
        planId: z.enum(["starter", "pro", "enterprise"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const userId = ctx.user?.id;
        if (!userId) {
          throw new Error("User not authenticated");
        }

        const plan = PLANS[input.planId];
        if (!plan) {
          throw new Error("Invalid plan");
        }

        // Criar sessão de checkout no Stripe
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: plan.currency,
                product_data: {
                  name: `Origo - Plano ${plan.name}`,
                  description: `Assinatura mensal do plano ${plan.name}`,
                },
                unit_amount: plan.price,
                recurring: {
                  interval: "month",
                },
              },
              quantity: 1,
            },
          ],
          mode: "subscription",
          success_url: `${process.env.APP_URL || "http://localhost:8081"}/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${process.env.APP_URL || "http://localhost:8081"}/pricing`,
          metadata: {
            userId: userId.toString(),
            planId: input.planId,
          },
        });

        // Salvar sessão no banco de dados
        const checkoutSession = await dbSub.createCheckoutSession(
          userId,
          session.id,
          input.planId
        );

        if (!checkoutSession) {
          throw new Error("Failed to save checkout session");
        }

        return {
          sessionId: session.id,
          clientSecret: session.client_secret,
          url: session.url,
        };
      } catch (error) {
        console.error("[Stripe] Error creating checkout session:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to create checkout session"
        );
      }
    }),

  /**
   * Confirmar pagamento
   * POST /trpc/stripe.confirmPayment
   */
  confirmPayment: protectedProcedure
    .input(
      z.object({
        sessionId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const userId = ctx.user?.id;
        if (!userId) {
          throw new Error("User not authenticated");
        }

        // Obter sessão de checkout do banco
        const checkoutSession = await dbSub.getCheckoutSessionBySessionId(input.sessionId);
        if (!checkoutSession) {
          throw new Error("Checkout session not found");
        }

        if (checkoutSession.userId !== userId) {
          throw new Error("Unauthorized");
        }

        // Recuperar sessão do Stripe
        const stripeSession = await stripe.checkout.sessions.retrieve(input.sessionId);

        if (stripeSession.payment_status !== "paid") {
          throw new Error("Payment not completed");
        }

        // Atualizar status da sessão de checkout
        await dbSub.updateCheckoutSessionStatus(input.sessionId, "completed");

        // Criar assinatura no banco de dados
        const stripeSubscriptionId = stripeSession.subscription as string;
        const stripeCustomerId = stripeSession.customer as string;

        const subscription = await dbSub.createSubscription(
          userId,
          checkoutSession.plan,
          stripeSubscriptionId,
          stripeCustomerId
        );

        if (!subscription) {
          throw new Error("Failed to create subscription");
        }

        return {
          success: true,
          subscription: {
            id: subscription.id,
            plan: subscription.plan,
            status: subscription.status,
          },
        };
      } catch (error) {
        console.error("[Stripe] Error confirming payment:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to confirm payment"
        );
      }
    }),

  /**
   * Obter assinatura ativa do usuário
   * GET /trpc/stripe.getSubscription
   */
  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    try {
      const userId = ctx.user?.id;
      if (!userId) {
        throw new Error("User not authenticated");
      }

      const subscription = await dbSub.getActiveSubscription(userId);

      return {
        subscription: subscription
          ? {
              id: subscription.id,
              plan: subscription.plan,
              status: subscription.status,
              currentPeriodStart: subscription.currentPeriodStart,
              currentPeriodEnd: subscription.currentPeriodEnd,
            }
          : null,
      };
    } catch (error) {
      console.error("[Stripe] Error getting subscription:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to get subscription"
      );
    }
  }),

  /**
   * Cancelar assinatura
   * POST /trpc/stripe.cancelSubscription
   */
  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const userId = ctx.user?.id;
      if (!userId) {
        throw new Error("User not authenticated");
      }

      const subscription = await dbSub.getActiveSubscription(userId);
      if (!subscription || !subscription.stripeSubscriptionId) {
        throw new Error("No active subscription found");
      }

      // Cancelar assinatura no Stripe
      await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);

      // Atualizar status no banco de dados
      await dbSub.updateSubscriptionStatus(subscription.stripeSubscriptionId, "canceled");

      return { success: true };
    } catch (error) {
      console.error("[Stripe] Error canceling subscription:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to cancel subscription"
      );
    }
  }),

  /**
   * Verificar se usuário tem assinatura ativa
   * GET /trpc/stripe.hasActiveSubscription
   */
  hasActiveSubscription: protectedProcedure.query(async ({ ctx }) => {
    try {
      const userId = ctx.user?.id;
      if (!userId) {
        return { hasActive: false };
      }

      const hasActive = await dbSub.hasActiveSubscription(userId);
      const plan = await dbSub.getUserPlan(userId);

      return { hasActive, plan };
    } catch (error) {
      console.error("[Stripe] Error checking active subscription:", error);
      return { hasActive: false, plan: null };
    }
  }),
});
