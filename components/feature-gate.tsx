import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { useEntitlements, Feature } from '@/hooks/use-entitlements';
import { useColors } from '@/hooks/use-colors';
import { CheckoutModal } from './checkout-modal';
import { PlanType } from '@/hooks/use-stripe-payment';

export interface FeatureGateProps {
  feature: Feature;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onUpgrade?: () => void;
}

/**
 * Componente que bloqueia features premium e mostra paywall
 * Uso:
 * <FeatureGate feature="reports">
 *   <ReportsScreen />
 * </FeatureGate>
 */
export function FeatureGate({
  feature,
  children,
  fallback,
  onUpgrade,
}: FeatureGateProps) {
  const colors = useColors();
  const { hasFeature, getPaywallMessage, getNextPlan } = useEntitlements();
  const [showPaywall, setShowPaywall] = useState(false);

  if (hasFeature(feature)) {
    return <>{children}</>;
  }

  const nextPlan = getNextPlan();
  const message = getPaywallMessage(feature);

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <>
      <View className="flex-1 items-center justify-center p-6 gap-4">
        <View className="w-16 h-16 rounded-full bg-primary/20 items-center justify-center">
          <Text className="text-3xl">🔒</Text>
        </View>

        <Text className="text-2xl font-bold text-foreground text-center">
          Recurso Premium
        </Text>

        <Text className="text-base text-muted text-center leading-relaxed">
          {message}
        </Text>

        <TouchableOpacity
          onPress={() => setShowPaywall(true)}
          className="mt-4 px-6 py-3 bg-primary rounded-lg"
        >
          <Text className="text-white font-semibold text-center">
            Fazer Upgrade
          </Text>
        </TouchableOpacity>
      </View>

      {nextPlan && (
        <CheckoutModal
          visible={showPaywall}
          planId={nextPlan}
          planName={nextPlan === 'pro' ? 'Pro' : 'Enterprise'}
          price={nextPlan === 'pro' ? 7900 : 19900}
          description={nextPlan === 'pro' ? 'Ideal para empresas em crescimento' : 'Solucao completa para grandes empresas'}
          features={nextPlan === 'pro' 
            ? ['Dashboard completo', 'Produtos ilimitados', 'Relatorios avancados', 'Modo Consultor', 'Suporte prioritario']
            : ['Tudo do Pro', 'Suporte 24/7', 'API customizada', 'Integracao NF-e', 'Permissoes avancadas']
          }
          onClose={() => setShowPaywall(false)}
          onSuccess={() => {
            setShowPaywall(false);
            onUpgrade?.();
          }}
        />
      )}
    </>
  );
}
