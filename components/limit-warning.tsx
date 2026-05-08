import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useEntitlements, FeatureLimit } from '@/hooks/use-entitlements';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export interface LimitWarningProps {
  limitType: keyof FeatureLimit;
  currentValue: number;
  onUpgrade?: () => void;
}

/**
 * Componente que mostra aviso quando usuário está perto do limite
 * Uso:
 * <LimitWarning limitType="products" currentValue={95} />
 */
export function LimitWarning({
  limitType,
  currentValue,
  onUpgrade,
}: LimitWarningProps) {
  const colors = useColors();
  const { shouldShowLimitWarning, getLimitMessage, getUsagePercentage } = useEntitlements();

  if (!shouldShowLimitWarning(limitType, currentValue)) {
    return null;
  }

  const percentage = getUsagePercentage(limitType, currentValue);
  const message = getLimitMessage(limitType, currentValue);
  const isWarning = percentage >= 80 && percentage < 100;
  const isError = percentage >= 100;

  return (
    <View
      className={cn(
        'rounded-lg p-3 flex-row items-center justify-between',
        isError ? 'bg-error/10 border border-error' : 'bg-warning/10 border border-warning'
      )}
    >
      <View className="flex-1 gap-1">
        <Text className={cn(
          'text-sm font-semibold',
          isError ? 'text-error' : 'text-warning'
        )}>
          {isError ? 'Limite Atingido' : 'Limite Proximo'}
        </Text>
        <Text className="text-xs text-muted">
          {message}
        </Text>
      </View>

      {onUpgrade && (
        <TouchableOpacity
          onPress={onUpgrade}
          className="ml-3 px-3 py-1 bg-primary rounded"
        >
          <Text className="text-xs font-semibold text-white">
            Upgrade
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
