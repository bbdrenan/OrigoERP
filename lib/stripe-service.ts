import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Servico de Pagamento com Stripe
 * 
 * Responsavel por:
 * - Criar sessoes de checkout
 * - Gerenciar assinaturas
 * - Processar webhooks
 * - Rastrear status de pagamento
 */

export type PlanType = 'starter' | 'pro' | 'enterprise';

export interface Plan {
  id: PlanType;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  stripeProductId?: string;
  stripePriceId?: string;
}

export interface CheckoutSession {
  id: string;
  userId: string;
  plan: PlanType;
  status: 'pending' | 'completed' | 'failed' | 'canceled';
  sessionId: string;
  createdAt: number;
  completedAt?: number;
}

export interface Subscription {
  id: string;
  userId: string;
  plan: PlanType;
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodStart: number;
  currentPeriodEnd: number;
  canceledAt?: number;
  stripeSubscriptionId: string;
}

const CHECKOUT_SESSIONS_KEY = 'stripe_checkout_sessions';
const SUBSCRIPTIONS_KEY = 'stripe_subscriptions';

// Planos disponiveis
export const PLANS: Record<PlanType, Plan> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 2900, // R$ 29.00 em centavos
    currency: 'BRL',
    interval: 'month',
    features: [
      '50 produtos',
      '50 clientes',
      '100 vendas/mes',
      'Relatorios basicos',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 7900, // R$ 79.00 em centavos
    currency: 'BRL',
    interval: 'month',
    features: [
      'Ilimitado',
      'Relatorios avancados',
      'Backup diario',
      'Suporte por email',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 19900, // R$ 199.00 em centavos
    currency: 'BRL',
    interval: 'month',
    features: [
      'Tudo do Pro',
      'Suporte dedicado',
      'API customizada',
      'Integracao NF-e',
    ],
  },
};

/**
 * Inicializar cliente Stripe (backend)
 * 
 * NOTA: Esta funcao deve ser usada apenas no backend (Node.js)
 * nao no frontend (React Native)
 */
export function initializeStripe(): any {
  throw new Error(
    'Stripe deve ser inicializado apenas no backend. ' +
    'Use a API do servidor para processar pagamentos.'
  );
}

/**
 * Criar sessao de checkout
 */
export async function createCheckoutSession(
  userId: string,
  planId: PlanType,
  successUrl: string,
  cancelUrl: string
): Promise<CheckoutSession | null> {
  try {
    const stripe = initializeStripe();
    const plan = PLANS[planId];

    if (!plan.stripePriceId) {
      throw new Error(`Preco do Stripe nao configurado para o plano ${planId}`);
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        userId,
        plan: planId,
      },
    });

    const checkoutSession: CheckoutSession = {
      id: `checkout-${userId}-${Date.now()}`,
      userId,
      plan: planId,
      status: 'pending',
      sessionId: session.id,
      createdAt: Date.now(),
    };

    await saveCheckoutSession(checkoutSession);

    console.log(`Sessao de checkout criada: ${session.id}`);
    return checkoutSession;
  } catch (error) {
    console.error('Erro ao criar sessao de checkout:', error);
    return null;
  }
}

/**
 * Recuperar sessao de checkout
 */
export async function retrieveCheckoutSession(sessionId: string): Promise<any> {
  try {
    const stripe = initializeStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session;
  } catch (error) {
    console.error('Erro ao recuperar sessao:', error);
    return null;
  }
}

/**
 * Confirmar pagamento
 */
export async function confirmPayment(sessionId: string): Promise<boolean> {
  try {
    const stripe = initializeStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      const userId = session.metadata?.userId;
      const planId = session.metadata?.plan as PlanType;

      if (userId && planId) {
        // Criar assinatura
        const subscription: Subscription = {
          id: `sub-${userId}-${Date.now()}`,
          userId,
          plan: planId,
          status: 'active',
          currentPeriodStart: Date.now(),
          currentPeriodEnd: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 dias
          stripeSubscriptionId: session.subscription as string,
        };

        await saveSubscription(subscription);

        // Atualizar sessao de checkout
        const sessions = await getCheckoutSessions();
        const updated = sessions.map((s) =>
          s.sessionId === sessionId
            ? { ...s, status: 'completed' as const, completedAt: Date.now() }
            : s
        );
        await AsyncStorage.setItem(CHECKOUT_SESSIONS_KEY, JSON.stringify(updated));

        console.log(`Pagamento confirmado para usuario ${userId}`);
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('Erro ao confirmar pagamento:', error);
    return false;
  }
}

/**
 * Obter assinatura do usuario
 */
export async function getUserSubscription(userId: string): Promise<Subscription | null> {
  try {
    const subscriptions = await getSubscriptions();
    return subscriptions.find((s) => s.userId === userId && s.status === 'active') || null;
  } catch (error) {
    console.error('Erro ao obter assinatura:', error);
    return null;
  }
}

/**
 * Cancelar assinatura
 */
export async function cancelSubscription(userId: string): Promise<boolean> {
  try {
    const stripe = initializeStripe();
    const subscription = await getUserSubscription(userId);

    if (!subscription) {
      throw new Error('Assinatura nao encontrada');
    }

    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    // Atualizar status localmente
    const subscriptions = await getSubscriptions();
    const updated = subscriptions.map((s) =>
      s.id === subscription.id
        ? { ...s, status: 'canceled' as const, canceledAt: Date.now() }
        : s
    );
    await AsyncStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(updated));

    console.log(`Assinatura cancelada para usuario ${userId}`);
    return true;
  } catch (error) {
    console.error('Erro ao cancelar assinatura:', error);
    return false;
  }
}

/**
 * Verificar se usuario tem plano ativo
 */
export async function hasActivePlan(userId: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId);
  return subscription !== null && subscription.status === 'active';
}

/**
 * Obter plano do usuario
 */
export async function getUserPlan(userId: string): Promise<PlanType | null> {
  const subscription = await getUserSubscription(userId);
  return subscription ? subscription.plan : null;
}

/**
 * Salvar sessao de checkout
 */
async function saveCheckoutSession(session: CheckoutSession): Promise<void> {
  try {
    const sessions = await getCheckoutSessions();
    sessions.push(session);
    await AsyncStorage.setItem(CHECKOUT_SESSIONS_KEY, JSON.stringify(sessions));
  } catch (error) {
    console.error('Erro ao salvar sessao:', error);
  }
}

/**
 * Obter sessoes de checkout
 */
async function getCheckoutSessions(): Promise<CheckoutSession[]> {
  try {
    const sessions = await AsyncStorage.getItem(CHECKOUT_SESSIONS_KEY);
    return sessions ? JSON.parse(sessions) : [];
  } catch (error) {
    console.error('Erro ao obter sessoes:', error);
    return [];
  }
}

/**
 * Salvar assinatura
 */
async function saveSubscription(subscription: Subscription): Promise<void> {
  try {
    const subscriptions = await getSubscriptions();
    subscriptions.push(subscription);
    await AsyncStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subscriptions));
  } catch (error) {
    console.error('Erro ao salvar assinatura:', error);
  }
}

/**
 * Obter assinaturas
 */
async function getSubscriptions(): Promise<Subscription[]> {
  try {
    const subscriptions = await AsyncStorage.getItem(SUBSCRIPTIONS_KEY);
    return subscriptions ? JSON.parse(subscriptions) : [];
  } catch (error) {
    console.error('Erro ao obter assinaturas:', error);
    return [];
  }
}

/**
 * Verificar se servico esta configurado
 */
export function isStripeConfigured(): boolean {
  return !!(process.env.STRIPE_SECRET_KEY && process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY);
}
