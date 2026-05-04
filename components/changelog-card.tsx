import React from 'react';
import { View, Text } from 'react-native';
import { ProductChangeLog } from '@/shared/types';

interface ChangeLogCardProps {
  log: ProductChangeLog;
}

const fieldLabels: Record<string, string> = {
  name: 'Nome',
  salePrice: 'Preço de Venda',
  costPrice: 'Custo',
  minimumStock: 'Estoque Mínimo',
};

const formatValue = (field: string, value: string | number): string => {
  if (field === 'salePrice' || field === 'costPrice') {
    return `R$ ${Number(value).toFixed(2)}`;
  }
  return String(value);
};

export function ChangeLogCard({ log }: ChangeLogCardProps) {
  const date = new Date(log.changedAt);
  const dateStr = date.toLocaleDateString('pt-BR');
  const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <View className="bg-surface rounded-lg p-4 border border-border mb-2">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-sm font-semibold text-foreground">
          {fieldLabels[log.field] || log.field}
        </Text>
        <Text className="text-xs text-muted">{dateStr} {timeStr}</Text>
      </View>

      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <Text className="text-xs text-muted">De:</Text>
          <Text className="text-sm font-semibold text-reluiz-error">
            {formatValue(log.field, log.oldValue)}
          </Text>
        </View>

        <Text className="text-lg text-muted">→</Text>

        <View className="flex-1">
          <Text className="text-xs text-muted">Para:</Text>
          <Text className="text-sm font-semibold text-reluiz-success">
            {formatValue(log.field, log.newValue)}
          </Text>
        </View>
      </View>
    </View>
  );
}
