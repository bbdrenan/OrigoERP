import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { cn } from '@/lib/utils';
import { HealthStatus } from '@/shared/types';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  status?: HealthStatus;
  trend?: 'up' | 'down' | 'stable';
  trendPercent?: number;
  description?: string;
  onPress?: () => void;
  className?: string;
}

const statusColors: Record<HealthStatus, string> = {
  [HealthStatus.GOOD]: 'bg-reluiz-success',
  [HealthStatus.WARNING]: 'bg-reluiz-warning',
  [HealthStatus.CRITICAL]: 'bg-reluiz-error',
};

export function KPICard({
  title,
  value,
  unit,
  status = HealthStatus.GOOD,
  trend,
  trendPercent,
  description,
  onPress,
  className,
}: KPICardProps) {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
  const trendColor = trend === 'up' ? 'text-reluiz-success' : trend === 'down' ? 'text-reluiz-error' : 'text-muted';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
    >
      <View
        className={cn(
          'rounded-lg p-4 border border-border',
          'bg-surface',
          className
        )}
      >
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-medium text-muted flex-1">{title}</Text>
          {status && (
            <View
              className={cn(
                'w-2 h-2 rounded-full',
                statusColors[status]
              )}
            />
          )}
        </View>

        <View className="mb-2">
          <Text className="text-3xl font-bold text-foreground">
            {value}
          </Text>
          {unit && (
            <Text className="text-sm text-muted ml-1">{unit}</Text>
          )}
        </View>

        {trend && trendPercent !== undefined && (
          <View className="flex-row items-center gap-1 mb-2">
            <Text className={cn('text-lg', trendColor)}>{trendIcon}</Text>
            <Text className={cn('text-sm font-semibold', trendColor)}>
              {Math.abs(trendPercent)}%
            </Text>
          </View>
        )}

        {description && (
          <Text className="text-xs text-muted leading-relaxed">
            {description}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
