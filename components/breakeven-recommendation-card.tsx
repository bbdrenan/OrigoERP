import { View, Text, FlatList, Pressable } from 'react-native';
import { useState } from 'react';
import { useBreakEvenRecommendation } from '@/hooks/use-breakeven-recommendation';
import { useColors } from '@/hooks/use-colors';
import { formatCurrency } from '@/lib/validation';
import { BreakEvenSimulatorModal } from './breakeven-simulator-modal';
import { BreakEvenExportPdfButton } from './breakeven-export-pdf-button';

export function BreakEvenRecommendationCard() {
  const colors = useColors();
  const recommendation = useBreakEvenRecommendation();
  const [simulatorVisible, setSimulatorVisible] = useState(false);

  if (recommendation.products.length === 0) {
    return null;
  }

  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2">
        <Text className="text-xl font-bold text-foreground">🎯 Recomendação de Rateio</Text>
      </View>

      {/* Card Principal */}
      <View className="bg-gradient-to-r from-origo-primary to-blue-900 rounded-lg p-4 shadow-md">
        <Text className="text-white text-sm opacity-90 mb-2">Ponto de Equilíbrio</Text>
        <Text className="text-white text-3xl font-bold mb-4">
          {formatCurrency(recommendation.breakEvenPointValue)}
        </Text>
        <Text className="text-blue-100 text-xs leading-relaxed">
          {recommendation.explanation}
        </Text>
      </View>

      {/* Lista de Produtos Recomendados */}
      <View className="gap-2">
        <Text className="text-sm font-semibold text-foreground">Distribuição Recomendada:</Text>
        <FlatList
          data={recommendation.products}
          keyExtractor={(item) => item.productId}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View className="bg-surface rounded-lg p-3 border border-border mb-2 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">{item.productName}</Text>
                <View className="flex-row gap-2 mt-1">
                  <Text className="text-xs text-muted">
                    {item.historicalPercentage.toFixed(1)}% das vendas
                  </Text>
                  <Text className="text-xs text-origo-primary font-semibold">
                    {item.recommendedQuantity} un.
                  </Text>
                </View>
              </View>
              <View className="items-end">
                <Text className="text-sm font-bold text-origo-primary">
                  {formatCurrency(item.recommendedRevenue)}
                </Text>
                <Text className="text-xs text-muted">
                  @ {formatCurrency(item.salePrice)}
                </Text>
              </View>
            </View>
          )}
        />
      </View>

      {/* Resumo */}
      <View className="bg-origo-primary bg-opacity-10 rounded-lg p-3 border border-origo-primary border-opacity-30">
        <View className="flex-row justify-between items-center">
          <Text className="text-sm text-foreground font-semibold">Total Estimado:</Text>
          <View className="items-end">
            <Text className="text-lg font-bold text-origo-primary">
              {recommendation.totalRecommendedQuantity} unidades
            </Text>
            <Text className="text-xs text-muted">
              {formatCurrency(recommendation.breakEvenPointValue)}
            </Text>
          </View>
        </View>
      </View>

      {/* Dica */}
      <View className="bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
        <Text className="text-xs text-blue-900 dark:text-blue-100 leading-relaxed">
          💡 <Text className="font-semibold">Dica:</Text> Essa distribuição é baseada no seu histórico de vendas. Produtos que "saem mais" têm maior % recomendado.
        </Text>
      </View>

      {/* Botão Simulador */}
      <Pressable
        onPress={() => setSimulatorVisible(true)}
        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
      >
        <View className="bg-origo-primary rounded-lg p-4 items-center">
          <Text className="text-white font-semibold">🎯 Simular \"E se...\" para PE</Text>
        </View>
      </Pressable>

      {/* Modal Simulador */}
      <BreakEvenSimulatorModal
        visible={simulatorVisible}
        onClose={() => setSimulatorVisible(false)}
      />

      {/* Botão Exportar PDF */}
      <BreakEvenExportPdfButton />
    </View>
  );
}
