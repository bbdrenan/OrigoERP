import { ScrollView, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { usePriceHistory } from '@/hooks/use-price-history';
import { useColors } from '@/hooks/use-colors';
import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';

export default function PriceHistoryScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const { priceHistory, loadPriceHistory, getPriceStats } = usePriceHistory();
  const [isLoading, setIsLoading] = useState(true);

  const product = state.products.find((p) => p.id === productId);

  useEffect(() => {
    if (productId) {
      loadPriceHistory(productId).then(() => setIsLoading(false));
    }
  }, [productId, loadPriceHistory]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  const stats = getPriceStats(productId || '');

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/stock" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Histórico de Preços</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {product?.name || 'Produto'}
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {priceHistory.length > 0 ? (
            <>
              {/* Estatísticas */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Estatísticas</Text>

                <View className="grid gap-2">
                  {/* Preço Atual */}
                  <View className="bg-blue-50 border border-blue-300 rounded-lg p-4">
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="text-sm text-muted">Preço Atual</Text>
                        <Text className="text-2xl font-bold text-reluiz-primary mt-1">
                          {formatCurrency(stats.currentPrice)}
                        </Text>
                      </View>
                      <Text className="text-3xl">📊</Text>
                    </View>
                  </View>

                  {/* Preço Mínimo e Máximo */}
                  <View className="flex-row gap-2">
                    <View className="flex-1 bg-green-50 border border-green-300 rounded-lg p-3">
                      <Text className="text-xs text-muted">Preço Mínimo</Text>
                      <Text className="text-xl font-bold text-reluiz-success mt-1">
                        {formatCurrency(stats.minPrice)}
                      </Text>
                    </View>
                    <View className="flex-1 bg-red-50 border border-red-300 rounded-lg p-3">
                      <Text className="text-xs text-muted">Preço Máximo</Text>
                      <Text className="text-xl font-bold text-red-600 mt-1">
                        {formatCurrency(stats.maxPrice)}
                      </Text>
                    </View>
                  </View>

                  {/* Preço Médio */}
                  <View className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="text-sm text-muted">Preço Médio</Text>
                        <Text className="text-2xl font-bold text-yellow-600 mt-1">
                          {formatCurrency(stats.avgPrice)}
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-xs text-muted">Tendência</Text>
                        <Text className={`text-lg font-bold mt-1 ${
                          stats.trend === 'up' ? 'text-reluiz-success' :
                          stats.trend === 'down' ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>
                          {stats.trend === 'up' ? '📈 Alta' :
                           stats.trend === 'down' ? '📉 Baixa' :
                           '➡️ Estável'}
                        </Text>
                        <Text className={`text-xs mt-1 ${
                          stats.changePercent > 0 ? 'text-reluiz-success' :
                          stats.changePercent < 0 ? 'text-red-600' :
                          'text-yellow-600'
                        }`}>
                          {stats.changePercent > 0 ? '+' : ''}{stats.changePercent.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* Histórico Detalhado */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Histórico Detalhado</Text>

                <View className="gap-2">
                  {[...priceHistory]
                    .reverse()
                    .map((entry, index) => (
                      <View
                        key={`${entry.productId}-${entry.date}`}
                        className="bg-surface border border-border rounded-lg p-3 flex-row items-center justify-between"
                      >
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">
                            {formatCurrency(entry.price)}
                          </Text>
                          <Text className="text-xs text-muted mt-1">
                            {formatDate(entry.date)}
                          </Text>
                        </View>
                        {entry.changePercent !== undefined && (
                          <View className={`px-3 py-1 rounded-lg ${
                            entry.changePercent > 0 ? 'bg-red-100' :
                            entry.changePercent < 0 ? 'bg-green-100' :
                            'bg-gray-100'
                          }`}>
                            <Text className={`text-xs font-bold ${
                              entry.changePercent > 0 ? 'text-red-600' :
                              entry.changePercent < 0 ? 'text-reluiz-success' :
                              'text-gray-600'
                            }`}>
                              {entry.changePercent > 0 ? '+' : ''}{entry.changePercent.toFixed(1)}%
                            </Text>
                          </View>
                        )}
                      </View>
                    ))}
                </View>
              </View>

              {/* Insights */}
              <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
                <View className="flex-row items-start gap-2">
                  <Text className="text-2xl">💡</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-foreground">Insights</Text>
                    <Text className="text-xs text-foreground mt-2">
                      {stats.trend === 'up'
                        ? `O preço está em alta. Considere aumentar ainda mais se a demanda permitir.`
                        : stats.trend === 'down'
                        ? `O preço está em queda. Verifique se a margem de lucro está adequada.`
                        : `O preço está estável. Bom momento para revisar a estratégia de precificação.`}
                    </Text>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <View className="items-center justify-center gap-3 py-12">
              <Text className="text-3xl">📊</Text>
              <Text className="text-lg font-bold text-foreground">Sem Histórico</Text>
              <Text className="text-sm text-muted text-center">
                Nenhuma alteração de preço registrada para este produto ainda.
              </Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
