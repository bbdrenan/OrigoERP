import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from './ui/icon-symbol';

export function StockAlertCard() {
  const router = useRouter();
  const colors = useColors();
  const { state } = useBusiness();

  // Produtos com estoque abaixo do mínimo
  const criticalProducts = state.products.filter(
    (p) => p.currentStock < p.minimumStock
  );

  if (criticalProducts.length === 0) {
    return null;
  }

  return (
    <View className="bg-red-50 dark:bg-red-950 rounded-2xl p-4 mb-6 border border-red-200 dark:border-red-800">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2 flex-1">
          <Text className="text-2xl">⚠️</Text>
          <Text className="text-lg font-bold text-red-700 dark:text-red-200 flex-1">
            {criticalProducts.length} Produto{criticalProducts.length !== 1 ? 's' : ''} com Estoque Crítico
          </Text>
        </View>
      </View>

      {/* Lista de Produtos Críticos */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <View className="flex-row gap-2">
          {criticalProducts.slice(0, 3).map((product) => (
            <View
              key={product.id}
              className="bg-white dark:bg-slate-800 rounded-lg p-3 min-w-[150px] border border-red-300 dark:border-red-700"
            >
              <Text className="font-semibold text-foreground text-sm truncate">
                {product.name}
              </Text>
              <Text className="text-xs text-muted mt-1">
                Estoque: {product.currentStock} / {product.minimumStock}
              </Text>
              <View className="mt-2 bg-red-100 dark:bg-red-900 rounded px-2 py-1">
                <Text className="text-xs font-bold text-red-700 dark:text-red-200">
                  Faltam {product.minimumStock - product.currentStock}
                </Text>
              </View>
            </View>
          ))}
          {criticalProducts.length > 3 && (
            <View className="bg-white dark:bg-slate-800 rounded-lg p-3 min-w-[150px] border border-red-300 dark:border-red-700 items-center justify-center">
              <Text className="text-lg font-bold text-red-600 dark:text-red-300">
                +{criticalProducts.length - 3}
              </Text>
              <Text className="text-xs text-muted">mais produtos</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Botão de Ação */}
      <Pressable
        onPress={() => router.push('/(tabs)/business')}
        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        className="bg-red-600 rounded-lg py-3 flex-row items-center justify-center gap-2"
      >
        <IconSymbol name="chevron.right" size={20} color={colors.background} />
        <Text className="text-white font-semibold">Ir para Estoque</Text>
      </Pressable>
    </View>
  );
}
