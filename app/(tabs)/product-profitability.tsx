import { ScrollView, View, Text, Pressable, ActivityIndicator, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useMemo } from 'react';
import { useRouter } from 'expo-router';

interface ProductProfitability {
  productId: string;
  productName: string;
  totalSalesCount: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  averageUnitProfit: number;
  profitRanking: number;
}

export default function ProductProfitabilityScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state } = useBusiness();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Calcular rentabilidade por produto
  const productProfitability = useMemo(() => {
    const profitMap = new Map<string, ProductProfitability>();

    state.sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const existing = profitMap.get(item.productId) || {
          productId: item.productId,
          productName: item.productName,
          totalSalesCount: 0,
          totalRevenue: 0,
          totalCost: 0,
          totalProfit: 0,
          profitMargin: 0,
          averageUnitProfit: 0,
          profitRanking: 0,
        };

        existing.totalSalesCount += item.quantity;
        existing.totalRevenue += item.subtotal;
        existing.totalCost += item.unitCost * item.quantity;
        existing.totalProfit += item.profit;

        profitMap.set(item.productId, existing);
      });
    });

    // Calcular margem de lucro e ranking
    const profitabilities = Array.from(profitMap.values())
      .map((p) => ({
        ...p,
        profitMargin: p.totalRevenue > 0 ? (p.totalProfit / p.totalRevenue) * 100 : 0,
        averageUnitProfit: p.totalSalesCount > 0 ? p.totalProfit / p.totalSalesCount : 0,
      }))
      .sort((a, b) => b.totalProfit - a.totalProfit)
      .map((p, index) => ({
        ...p,
        profitRanking: index + 1,
      }));

    return profitabilities;
  }, [state.sales]);

  const totalRevenue = useMemo(
    () => productProfitability.reduce((sum, p) => sum + p.totalRevenue, 0),
    [productProfitability]
  );

  const totalProfit = useMemo(
    () => productProfitability.reduce((sum, p) => sum + p.totalProfit, 0),
    [productProfitability]
  );

  const topProducts = productProfitability.slice(0, 3);
  const bottomProducts = productProfitability.slice(-3).reverse();

  if (state.isLoading) {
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
          <BackButton fallbackRoute="/(tabs)/financial" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Rentabilidade</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Análise de lucro por produto
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {productProfitability.length > 0 ? (
            <>
              {/* Resumo Geral */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Resumo Geral</Text>

                <View className="flex-row gap-2">
                  <View className="flex-1 bg-blue-50 border border-blue-300 rounded-lg p-3">
                    <Text className="text-xs text-muted">Receita Total</Text>
                    <Text className="text-lg font-bold text-reluiz-primary mt-1">
                      {formatCurrency(totalRevenue)}
                    </Text>
                  </View>
                  <View className="flex-1 bg-green-50 border border-green-300 rounded-lg p-3">
                    <Text className="text-xs text-muted">Lucro Total</Text>
                    <Text className="text-lg font-bold text-reluiz-success mt-1">
                      {formatCurrency(totalProfit)}
                    </Text>
                  </View>
                </View>

                <View className="bg-purple-50 border border-purple-300 rounded-lg p-3">
                  <Text className="text-xs text-muted">Margem Média</Text>
                  <Text className="text-lg font-bold text-purple-600 mt-1">
                    {(
                      productProfitability.reduce((sum, p) => sum + p.profitMargin, 0) /
                      productProfitability.length
                    ).toFixed(1)}
                    %
                  </Text>
                </View>
              </View>

              {/* Produtos Mais Lucrativos */}
              {topProducts.length > 0 && (
                <View className="gap-3">
                  <Text className="text-lg font-bold text-foreground">🏆 Top 3 Produtos</Text>

                  {topProducts.map((product) => (
                    <Pressable
                      key={product.productId}
                      onPress={() =>
                        router.push({
                          pathname: '/(tabs)/stock-edit',
                          params: { productId: product.productId },
                        })
                      }
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View className="bg-green-50 border border-green-300 rounded-lg p-4 gap-2">
                        <View className="flex-row justify-between items-start">
                          <View className="flex-1">
                            <Text className="text-base font-bold text-foreground">
                              #{product.profitRanking} - {product.productName}
                            </Text>
                            <Text className="text-xs text-muted mt-1">
                              {product.totalSalesCount} unidades vendidas
                            </Text>
                          </View>
                          <Text className="text-2xl">💰</Text>
                        </View>

                        <View className="flex-row justify-between gap-2 mt-2">
                          <View className="flex-1">
                            <Text className="text-xs text-muted">Lucro Total</Text>
                            <Text className="text-lg font-bold text-reluiz-success">
                              {formatCurrency(product.totalProfit)}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-xs text-muted">Margem</Text>
                            <Text className="text-lg font-bold text-reluiz-success">
                              {product.profitMargin.toFixed(1)}%
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-xs text-muted">Lucro/Un.</Text>
                            <Text className="text-lg font-bold text-reluiz-success">
                              {formatCurrency(product.averageUnitProfit)}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Todos os Produtos */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Todos os Produtos</Text>

                <FlatList
                  data={productProfitability}
                  keyExtractor={(item) => item.productId}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: '/(tabs)/stock-edit',
                          params: { productId: item.productId },
                        })
                      }
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View className="bg-surface border border-border rounded-lg p-3 mb-2 flex-row items-center justify-between">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2 mb-1">
                            <Text className="text-xs font-bold text-muted">
                              #{item.profitRanking}
                            </Text>
                            <Text className="text-sm font-semibold text-foreground flex-1">
                              {item.productName}
                            </Text>
                          </View>
                          <Text className="text-xs text-muted">
                            {item.totalSalesCount} un. | {formatCurrency(item.totalRevenue)} receita
                          </Text>
                        </View>

                        <View className="items-end">
                          <Text className="text-sm font-bold text-reluiz-success">
                            {formatCurrency(item.totalProfit)}
                          </Text>
                          <Text className={`text-xs mt-1 ${
                            item.profitMargin >= 30 ? 'text-reluiz-success' :
                            item.profitMargin >= 15 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {item.profitMargin.toFixed(1)}%
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  )}
                />
              </View>

              {/* Produtos com Menor Lucro */}
              {bottomProducts.length > 0 && (
                <View className="gap-3">
                  <Text className="text-lg font-bold text-foreground">⚠️ Atenção</Text>

                  {bottomProducts.map((product) => (
                    <View
                      key={product.productId}
                      className="bg-yellow-50 border border-yellow-300 rounded-lg p-3"
                    >
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">
                            {product.productName}
                          </Text>
                          <Text className="text-xs text-muted mt-1">
                            Margem baixa: {product.profitMargin.toFixed(1)}%
                          </Text>
                        </View>
                        <Text className="text-lg">📉</Text>
                      </View>
                      <Text className="text-xs text-yellow-700">
                        💡 Considere aumentar o preço ou reduzir custos
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Insights */}
              <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
                <View className="flex-row items-start gap-2">
                  <Text className="text-2xl">💡</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-foreground">Recomendações</Text>
                    <Text className="text-xs text-foreground mt-2">
                      • Foque em vender mais dos produtos com maior margem{'\n'}
                      • Revise preços dos produtos com margem baixa{'\n'}
                      • Acompanhe tendências de vendas regularmente
                    </Text>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <View className="items-center justify-center gap-3 py-12">
              <Text className="text-3xl">📊</Text>
              <Text className="text-lg font-bold text-foreground">Sem Dados</Text>
              <Text className="text-sm text-muted text-center">
                Nenhuma venda registrada ainda. Comece a vender para ver a análise de rentabilidade.
              </Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
