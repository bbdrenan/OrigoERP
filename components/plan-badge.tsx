import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useEntitlements } from '@/hooks/use-entitlements';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export interface PlanBadgeProps {
  onPress?: () => void;
  showUpgradeButton?: boolean;
}

/**
 * Componente que mostra o plano atual do usuário
 * Uso:
 * <PlanBadge onPress={() => navigation.navigate('Pricing')} />
 */
export function PlanBadge({
  onPress,
  showUpgradeButton = true,
}: PlanBadgeProps) {
  const colors = useColors();
  const { getPlan, getPlanDescription, getNextPlan } = useEntitlements();

  const plan = getPlan();
  const description = getPlanDescription();
  const nextPlan = getNextPlan();

  const planColors = {
    starter: { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500' },
    pro: { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500' },
    enterprise: { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500' },
  };

  const colors_plan = planColors[plan] || planColors.starter;

  return (
    <View className={cn('rounded-lg p-3 border', colors_plan.bg, colors_plan.border)}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className={cn('text-xs font-semibold uppercase', colors_plan.text)}>
            {plan}
          </Text>
          <Text className="text-sm text-foreground font-medium mt-1">
            {description}
          </Text>
        </View>

        {showUpgradeButton && nextPlan && (
          <TouchableOpacity
            onPress={onPress}
            className="ml-3 px-3 py-1 bg-primary rounded"
          >
            <Text className="text-xs font-semibold text-white">
              Upgrade
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
