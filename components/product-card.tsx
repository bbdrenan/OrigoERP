import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { cn } from '@/lib/utils';
import { Product, StockStatus } from '@/shared/types';

interface ProductCardProps {
  product: Product;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onHistory?: () => void;
  onQuickRestock?: () => void;
}

function getStockStatus(product: Product): StockStatus {
  if (product.currentStock <= 0) return StockStatus.CRITICAL;
  if (product.currentStock <= product.minimumStock) return StockStatus.LOW;
  if (product.currentStock >= product.maximumStock) return StockStatus.EXCESS;
  return StockStatus.OK;
}

const statusColors: Record<StockStatus, string> = {
  [StockStatus.CRITICAL]: 'bg-origo-error',
  [StockStatus.LOW]: 'bg-origo-warning',
  [StockStatus.OK]: 'bg-origo-success',
  [StockStatus.EXCESS]: 'bg-origo-primary',
};

const statusLabels: Record<StockStatus, string> = {
  [StockStatus.CRITICAL]: 'Crítico',
  [StockStatus.LOW]: 'Baixo',
  [StockStatus.OK]: 'OK',
  [StockStatus.EXCESS]: 'Excesso',
};

export function ProductCard({
  product,
  onPress,
  onEdit,
  onDelete,
  onHistory,
  onQuickRestock,
}: ProductCardProps) {
  const status = getStockStatus(product);
  const margin = ((product.salePrice - product.costPrice) / product.salePrice) * 100;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
    >
      <View className="bg-surface rounded-lg p-4 border border-border mb-3">
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">
              {product.name}
            </Text>
            <Text className="text-xs text-muted">SKU: {product.sku}</Text>
          </View>
          <View
            className={cn(
              'px-2 py-1 rounded',
              statusColors[status]
            )}
          >
            <Text className="text-xs font-semibold text-white">
              {statusLabels[status]}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between mb-3">
          <View>
            <Text className="text-xs text-muted">Estoque</Text>
            <Text className="text-lg font-bold text-foreground">
              {product.currentStock}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-muted">Preço</Text>
            <Text className="text-lg font-bold text-origo-primary">
              R$ {product.salePrice.toFixed(2)}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-muted">Margem</Text>
            <Text className="text-lg font-bold text-origo-success">
              {margin.toFixed(0)}%
            </Text>
          </View>
        </View>

        <View className="flex-row gap-2">
          {(status === StockStatus.CRITICAL || status === StockStatus.LOW) && onQuickRestock && (
            <Pressable
              onPress={onQuickRestock}
              className="flex-1 bg-origo-warning py-2 rounded"
            >
              <Text className="text-white text-center text-sm font-semibold">
                + Adicionar
              </Text>
            </Pressable>
          )}
          {onEdit && (
            <Pressable
              onPress={onEdit}
              className="flex-1 bg-origo-primary py-2 rounded"
            >
              <Text className="text-white text-center text-sm font-semibold">
                Editar
              </Text>
            </Pressable>
          )}
          {onHistory && (
            <Pressable
              onPress={onHistory}
              className="flex-1 bg-blue-500 py-2 rounded"
            >
              <Text className="text-white text-center text-sm font-semibold">
                Histórico
              </Text>
            </Pressable>
          )}
          {onDelete && (
            <Pressable
              onPress={onDelete}
              className="flex-1 bg-origo-error py-2 rounded"
            >
              <Text className="text-white text-center text-sm font-semibold">
                Deletar
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}
