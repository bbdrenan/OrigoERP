import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { trpc } from '@/lib/trpc';

export type PlanType = 'starter' | 'pro' | 'enterprise';

export interface StripePaymentState {
  loading: boolean;
  error: string | null;
  sessionId: string | null;
  clientSecret: string | null;
  success: boolean;
}

export interface UserSubscription {
  id: string;
  plan: PlanType;
  status: 'active' | 'canceled' | 'past_due' | 'trial';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
}

/**
 * Hook para gerenciar fluxo de pagamento com Stripe
 * Responsável por:
 * - Criar sessão de checkout
 * - Confirmar pagamento
 * - Gerenciar assinatura
 * - Cancelar assinatura
 */
export function useStripePayment() {
  const [state, setState] = useState<StripePaymentState>({
    loading: false,
    error: null,
    sessionId: null,
    clientSecret: null,
    success: false,
  });

  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [hasActive, setHasActive] = useState(false);

  // Queries e mutations do TRPC
  const createCheckoutMutation = trpc.stripe.createCheckout.useMutation();
  const confirmPaymentMutation = trpc.stripe.confirmPayment.useMutation();
  const getSubscriptionQuery = trpc.stripe.getSubscription.useQuery();
  const cancelSubscriptionMutation = trpc.stripe.cancelSubscription.useMutation();
  const hasActiveSubscriptionQuery = trpc.stripe.hasActiveSubscription.useQuery();

  /**
   * Criar sessão de checkout
   */
  const createCheckout = async (planId: PlanType) => {
    setState({ loading: true, error: null, sessionId: null, clientSecret: null, success: false });

    try {
      const result = await createCheckoutMutation.mutateAsync({ planId });

      setState({
        loading: false,
        error: null,
        sessionId: result.sessionId,
        clientSecret: result.clientSecret || null,
        success: false,
      });

      // Salvar sessionId para confirmar depois
      await AsyncStorage.setItem('stripe_session_id', result.sessionId);

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Falha ao criar checkout';
      setState({ loading: false, error: errorMessage, sessionId: null, clientSecret: null, success: false });
      throw error;
    }
  };

  /**
   * Confirmar pagamento após checkout bem-sucedido
   */
  const confirmPayment = async (sessionId?: string) => {
    setState({ ...state, loading: true, error: null });

    try {
      const id = sessionId || (await AsyncStorage.getItem('stripe_session_id'));

      if (!id) {
        throw new Error('Session ID not found');
      }

      const result = await confirmPaymentMutation.mutateAsync({ sessionId: id });

      // Salvar assinatura localmente
      await AsyncStorage.setItem(
        'user_subscription',
        JSON.stringify({
          plan: result.subscription.plan,
          status: result.subscription.status,
          activatedAt: new Date().toISOString(),
        })
      );

      setState({
        loading: false,
        error: null,
        sessionId: id,
        clientSecret: null,
        success: true,
      });

      // Limpar session ID
      await AsyncStorage.removeItem('stripe_session_id');

      // Recarregar assinatura
      await loadSubscription();

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Falha ao confirmar pagamento';
      setState({ ...state, loading: false, error: errorMessage });
      throw error;
    }
  };

  /**
   * Carregar assinatura atual do usuário
   */
  const loadSubscription = async () => {
    try {
      const result = await getSubscriptionQuery.refetch();

      if (result.data?.subscription) {
        const sub = result.data.subscription;
        setSubscription({
          id: sub.id,
          plan: sub.plan,
          status: sub.status,
          currentPeriodStart: new Date(sub.currentPeriodStart),
          currentPeriodEnd: new Date(sub.currentPeriodEnd),
        });
      } else {
        setSubscription(null);
      }
    } catch (error) {
      console.error('Failed to load subscription:', error);
      setSubscription(null);
    }
  };

  /**
   * Verificar se usuário tem assinatura ativa
   */
  const checkActiveSubscription = async () => {
    try {
      const result = await hasActiveSubscriptionQuery.refetch();

      if (result.data) {
        setHasActive(result.data.hasActive);
        return result.data.hasActive;
      }

      return false;
    } catch (error) {
      console.error('Failed to check active subscription:', error);
      setHasActive(false);
      return false;
    }
  };

  /**
   * Cancelar assinatura
   */
  const cancelSubscription = async () => {
    setState({ ...state, loading: true, error: null });

    try {
      await cancelSubscriptionMutation.mutateAsync();

      // Limpar assinatura local
      await AsyncStorage.removeItem('user_subscription');
      setSubscription(null);
      setHasActive(false);

      setState({ ...state, loading: false, error: null });

      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Falha ao cancelar assinatura';
      setState({ ...state, loading: false, error: errorMessage });
      throw error;
    }
  };

  /**
   * Obter plano do usuário
   */
  const getUserPlan = (): PlanType | null => {
    return subscription?.plan || null;
  };

  /**
   * Verificar se usuário tem acesso a feature
   */
  const hasFeatureAccess = (feature: string): boolean => {
    const plan = getUserPlan();

    if (!plan) {
      return feature === 'dashboard' || feature === 'products' || feature === 'sales';
    }

    const features = {
      starter: ['dashboard', 'products', 'sales', 'customers'],
      pro: ['dashboard', 'products', 'sales', 'customers', 'reports', 'consultant', 'notifications'],
      enterprise: ['*'], // Tudo
    };

    return features[plan].includes(feature) || features[plan].includes('*');
  };

  // Carregar assinatura ao montar
  useEffect(() => {
    loadSubscription();
    checkActiveSubscription();
  }, []);

  return {
    // State
    state,
    subscription,
    hasActive,

    // Methods
    createCheckout,
    confirmPayment,
    loadSubscription,
    checkActiveSubscription,
    cancelSubscription,
    getUserPlan,
    hasFeatureAccess,

    // Loading states
    isLoading: state.loading,
    isSuccess: state.success,
    error: state.error,
  };
}
