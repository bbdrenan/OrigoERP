import { useStripePayment, PlanType } from './use-stripe-payment';

export type Feature = 
  | 'dashboard'
  | 'products'
  | 'sales'
  | 'customers'
  | 'reports'
  | 'consultant'
  | 'notifications'
  | 'api'
  | 'nfe'
  | 'advanced_permissions';

export interface FeatureLimit {
  products: number;
  sales: number;
  customers: number;
  api_calls: number;
  storage_gb: number;
}

/**
 * Define quais features estão disponíveis em cada plano
 */
const PLAN_FEATURES: Record<PlanType | 'starter', Feature[]> = {
  starter: [
    'dashboard',
    'products',
    'sales',
    'customers',
  ],
  pro: [
    'dashboard',
    'products',
    'sales',
    'customers',
    'reports',
    'consultant',
    'notifications',
  ],
  enterprise: [
    'dashboard',
    'products',
    'sales',
    'customers',
    'reports',
    'consultant',
    'notifications',
    'api',
    'nfe',
    'advanced_permissions',
  ],
};

/**
 * Define os limites de uso para cada plano
 */
const PLAN_LIMITS: Record<PlanType | 'starter', FeatureLimit> = {
  starter: {
    products: 100,
    sales: 1000,
    customers: 500,
    api_calls: 1000,
    storage_gb: 5,
  },
  pro: {
    products: 10000,
    sales: 100000,
    customers: 50000,
    api_calls: 100000,
    storage_gb: 100,
  },
  enterprise: {
    products: Infinity,
    sales: Infinity,
    customers: Infinity,
    api_calls: Infinity,
    storage_gb: Infinity,
  },
};

/**
 * Hook para gerenciar entitlements e features do usuário
 * Responsável por:
 * - Verificar acesso a features
 * - Verificar limites de uso
 * - Mostrar paywall quando necessário
 */
export function useEntitlements() {
  const { getUserPlan, hasActive } = useStripePayment();

  /**
   * Obter plano do usuário
   */
  const getPlan = (): PlanType | 'starter' => {
    return getUserPlan() || 'starter';
  };

  /**
   * Verificar se usuário tem acesso a uma feature
   */
  const hasFeature = (feature: Feature): boolean => {
    const plan = getPlan();
    return PLAN_FEATURES[plan].includes(feature);
  };

  /**
   * Obter lista de features disponíveis
   */
  const getAvailableFeatures = (): Feature[] => {
    const plan = getPlan();
    return PLAN_FEATURES[plan];
  };

  /**
   * Obter limites do plano
   */
  const getLimits = (): FeatureLimit => {
    const plan = getPlan();
    return PLAN_LIMITS[plan];
  };

  /**
   * Verificar se usuário atingiu limite
   */
  const hasReachedLimit = (limitType: keyof FeatureLimit, currentValue: number): boolean => {
    const limits = getLimits();
    return currentValue >= limits[limitType];
  };

  /**
   * Obter limite restante
   */
  const getRemainingLimit = (limitType: keyof FeatureLimit, currentValue: number): number => {
    const limits = getLimits();
    const limit = limits[limitType];
    
    if (limit === Infinity) {
      return Infinity;
    }

    return Math.max(0, limit - currentValue);
  };

  /**
   * Obter percentual de uso
   */
  const getUsagePercentage = (limitType: keyof FeatureLimit, currentValue: number): number => {
    const limits = getLimits();
    const limit = limits[limitType];

    if (limit === Infinity) {
      return 0;
    }

    return Math.min(100, (currentValue / limit) * 100);
  };

  /**
   * Verificar se deve mostrar aviso de limite
   */
  const shouldShowLimitWarning = (limitType: keyof FeatureLimit, currentValue: number): boolean => {
    const percentage = getUsagePercentage(limitType, currentValue);
    return percentage >= 80; // Mostrar aviso quando atingir 80%
  };

  /**
   * Obter mensagem de limite
   */
  const getLimitMessage = (limitType: keyof FeatureLimit, currentValue: number): string => {
    const limits = getLimits();
    const limit = limits[limitType];
    const remaining = getRemainingLimit(limitType, currentValue);

    if (limit === Infinity) {
      return 'Limite ilimitado';
    }

    if (remaining === 0) {
      return `Limite atingido: ${limit} ${limitType}`;
    }

    return `${remaining} de ${limit} ${limitType} restantes`;
  };

  /**
   * Obter descrição do plano
   */
  const getPlanDescription = (): string => {
    const plan = getPlan();
    const descriptions = {
      starter: 'Plano Starter - Perfeito para pequenos negócios',
      pro: 'Plano Pro - Ideal para empresas em crescimento',
      enterprise: 'Plano Enterprise - Solução completa',
    };

    return descriptions[plan] || 'Plano Gratuito';
  };

  /**
   * Obter próximo plano sugerido
   */
  const getNextPlan = (): PlanType | null => {
    const plan = getPlan();
    const nextPlans = {
      starter: 'pro' as PlanType,
      pro: 'enterprise' as PlanType,
      enterprise: null,
    };

    return nextPlans[plan];
  };

  /**
   * Verificar se deve mostrar paywall
   */
  const shouldShowPaywall = (feature: Feature): boolean => {
    return !hasFeature(feature) && !hasActive;
  };

  /**
   * Obter mensagem de paywall
   */
  const getPaywallMessage = (feature: Feature): string => {
    const plan = getPlan();
    const nextPlan = getNextPlan();

    if (plan === 'starter' && nextPlan) {
      return `Este recurso está disponível apenas no plano Pro e acima. Faça upgrade para continuar.`;
    }

    if (plan === 'pro' && nextPlan) {
      return `Este recurso está disponível apenas no plano Enterprise. Faça upgrade para continuar.`;
    }

    return `Este recurso requer um plano premium. Faça upgrade para continuar.`;
  };

  return {
    // Getters
    getPlan,
    getAvailableFeatures,
    getLimits,
    getPlanDescription,
    getNextPlan,

    // Feature checks
    hasFeature,
    shouldShowPaywall,
    getPaywallMessage,

    // Limit checks
    hasReachedLimit,
    getRemainingLimit,
    getUsagePercentage,
    shouldShowLimitWarning,
    getLimitMessage,
  };
}
