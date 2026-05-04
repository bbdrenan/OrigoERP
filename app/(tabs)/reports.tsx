import { ScrollView, View, Text, Pressable, ActivityIndicator, FlatList, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { BackButton } from '@/components/back-button';
import { useState } from 'react';

type ReportType = 'sales' | 'products' | 'insights';

export default function ReportsScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [selectedReport, setSelectedReport] = useState<ReportType>('sales');

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
  };

  const handleDeleteSale = (saleId: string) => {
    const sale = state.sales.find((s) => s.id === saleId);
    if (!sale) return;

    // Devolver estoque dos produtos
    sale.items.forEach((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (product) {
        dispatch({
          type: 'UPDATE_PRODUCT',
          payload: {
            ...product,
            currentStock: product.currentStock + item.quantity,
          },
        });
      }
    });

    // Deletar venda
    dispatch({
      type: 'DELETE_SALE',
      payload: saleId,
    });

    Alert.alert('Sucesso', 'Venda cancelada e estoque restaurado');
  };

  // Relatório de Vendas
  const topProducts = state.products
    .map((p) => ({
      ...p,
      totalSales: state.sales.reduce((sum, sale) => {
        const item = sale.items.find((i) => i.productId === p.id);
        return sum + (item ? item.quantity : 0);
      }, 0),
      totalRevenue: state.sales.reduce((sum, sale) => {
        const item = sale.items.find((i) => i.productId === p.id);
        return sum + (item ? item.subtotal : 0);
      }, 0),
    }))
    .filter((p) => p.totalSales > 0)
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);

  // Produtos com Prejuízo
  const unprofitableProducts = state.products.filter((p) => {
    const margin = ((p.salePrice - p.costPrice) / p.salePrice) * 100;
    return margin < 0;
  });

  // Produtos com Estoque Crítico
  const criticalStockProducts = state.products.filter(
    (p) => p.currentStock <= p.minimumStock && p.currentStock > 0
  );

  // Produtos Sem Estoque
  const outOfStockProducts = state.products.filter((p) => p.currentStock === 0);

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Relatórios</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Análises e insights do seu negócio
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seletor de Relatórios */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Tipo de Relatório</Text>
            <View className="flex-row gap-2">
              {(['sales', 'products', 'insights'] as const).map((report) => (
                <Pressable
                  key={report}
                  onPress={() => setSelectedReport(report)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View
                    className={`px-4 py-2 rounded-full ${
                      selectedReport === report
                        ? 'bg-reluiz-primary'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        selectedReport === report
                          ? 'text-white'
                          : 'text-foreground'
                      }`}
                    >
                      {report === 'sales' ? 'Vendas' : report === 'products' ? 'Produtos' : 'Insights'}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Relatório de Vendas */}
          {selectedReport === 'sales' && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                Top 5 Produtos Mais Vendidos
              </Text>

              {topProducts.length > 0 ? (
                <View className="gap-2">
                  {topProducts.map((product, index) => (
                    <View
                      key={product.id}
                      className="bg-surface border border-border rounded-lg p-3"
                    >
                      <View className="flex-row items-start justify-between mb-2">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2">
                            <View className="w-6 h-6 bg-reluiz-primary rounded-full items-center justify-center">
                              <Text className="text-white text-xs font-bold">
                                {index + 1}
                              </Text>
                            </View>
                            <Text className="font-semibold text-foreground flex-1">
                              {product.name}
                            </Text>
                          </View>
                          <Text className="text-xs text-muted mt-1">
                            {product.totalSales} unidades vendidas
                          </Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-lg font-bold text-reluiz-success">
                            {formatCurrency(product.totalRevenue)}
                          </Text>
                          <Text className="text-xs text-muted">faturamento</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View className="bg-surface border border-border rounded-lg p-4 items-center">
                  <Text className="text-sm text-muted">
                    Nenhuma venda registrada ainda
                  </Text>
                </View>
              )}

              {/* Resumo de Vendas */}
              <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-2 mt-4">
                <Text className="font-semibold text-foreground">Resumo de Vendas</Text>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-foreground">Total de Vendas:</Text>
                  <Text className="font-bold text-foreground">
                    {state.sales.length}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-foreground">Faturamento Total:</Text>
                  <Text className="font-bold text-reluiz-success">
                    {formatCurrency(
                      state.sales.reduce((sum, sale) => sum + sale.total, 0)
                    )}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-foreground">Lucro Total:</Text>
                  <Text className="font-bold text-reluiz-success">
                    {formatCurrency(
                      state.sales.reduce((sum, sale) => sum + sale.totalProfit, 0)
                    )}
                  </Text>
                </View>
              </View>

              {/* Histórico de Vendas */}
              <View className="gap-3 mt-6">
                <Text className="text-lg font-bold text-foreground">Histórico de Vendas</Text>
                {state.sales.length > 0 ? (
                  <FlatList
                    data={state.sales}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                      <View className="bg-surface border border-border rounded-lg p-3 mb-2">
                        <View className="flex-row items-center justify-between mb-2">
                          <View className="flex-1">
                            <Text className="font-semibold text-foreground">
                              {formatDate(item.createdAt)}
                            </Text>
                            <Text className="text-xs text-muted mt-1">
                              {item.items.length} item(ns) • {formatCurrency(item.total)}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => handleDeleteSale(item.id)}
                            className="bg-reluiz-error rounded px-3 py-2"
                          >
                            <Text className="text-white text-xs font-semibold">Cancelar</Text>
                          </Pressable>
                        </View>
                      </View>
                    )}
                    scrollEnabled={false}
                  />
                ) : (
                  <View className="bg-surface border border-border rounded-lg p-4 items-center">
                    <Text className="text-sm text-muted">Nenhuma venda registrada</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Relatório de Produtos */}
          {selectedReport === 'products' && (
            <View className="gap-6">
              {/* Produtos com Prejuízo */}
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <View className="w-3 h-3 bg-reluiz-error rounded-full" />
                  <Text className="text-lg font-bold text-foreground">
                    Produtos com Prejuízo
                  </Text>
                </View>

                {unprofitableProducts.length > 0 ? (
                  <View className="gap-2">
                    {unprofitableProducts.map((product) => {
                      const loss = product.costPrice - product.salePrice;
                      return (
                        <View
                          key={product.id}
                          className="bg-red-50 border border-red-200 rounded-lg p-3"
                        >
                          <View className="flex-row justify-between items-start">
                            <View className="flex-1">
                              <Text className="font-semibold text-foreground">
                                {product.name}
                              </Text>
                              <Text className="text-xs text-muted mt-1">
                                Custo: R$ {product.costPrice.toFixed(2)} | Venda: R$ {product.salePrice.toFixed(2)}
                              </Text>
                            </View>
                            <Text className="text-lg font-bold text-reluiz-error">
                              -{formatCurrency(loss)}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View className="bg-surface border border-border rounded-lg p-4 items-center">
                    <Text className="text-sm text-muted">
                      ✓ Nenhum produto com prejuízo
                    </Text>
                  </View>
                )}
              </View>

              {/* Estoque Crítico */}
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <View className="w-3 h-3 bg-reluiz-warning rounded-full" />
                  <Text className="text-lg font-bold text-foreground">
                    Estoque Crítico ({criticalStockProducts.length})
                  </Text>
                </View>

                {criticalStockProducts.length > 0 ? (
                  <View className="gap-2">
                    {criticalStockProducts.map((product) => (
                      <View
                        key={product.id}
                        className="bg-yellow-50 border border-yellow-200 rounded-lg p-3"
                      >
                        <View className="flex-row justify-between items-start">
                          <View className="flex-1">
                            <Text className="font-semibold text-foreground">
                              {product.name}
                            </Text>
                            <Text className="text-xs text-muted mt-1">
                              Estoque: {product.currentStock} | Mínimo: {product.minimumStock}
                            </Text>
                          </View>
                          <Text className="text-lg font-bold text-reluiz-warning">
                            ⚠
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View className="bg-surface border border-border rounded-lg p-4 items-center">
                    <Text className="text-sm text-muted">
                      ✓ Nenhum produto com estoque crítico
                    </Text>
                  </View>
                )}
              </View>

              {/* Sem Estoque */}
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <View className="w-3 h-3 bg-gray-400 rounded-full" />
                  <Text className="text-lg font-bold text-foreground">
                    Sem Estoque ({outOfStockProducts.length})
                  </Text>
                </View>

                {outOfStockProducts.length > 0 ? (
                  <View className="gap-2">
                    {outOfStockProducts.map((product) => (
                      <View
                        key={product.id}
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3"
                      >
                        <Text className="font-semibold text-foreground">
                          {product.name}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          Preço: R$ {product.salePrice.toFixed(2)}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View className="bg-surface border border-border rounded-lg p-4 items-center">
                    <Text className="text-sm text-muted">
                      ✓ Todos os produtos têm estoque
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Insights */}
          {selectedReport === 'insights' && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                Insights Automáticos
              </Text>

              <View className="gap-3">
                {/* Insight 1: Margem Geral */}
                <View className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <View className="flex-row items-start gap-3">
                    <Text className="text-2xl">📊</Text>
                    <View className="flex-1">
                      <Text className="font-semibold text-foreground">
                        Margem Geral do Negócio
                      </Text>
                      <Text className="text-sm text-foreground mt-1">
                        {state.sales.length > 0
                          ? `Sua margem média é ${(
                              (state.sales.reduce((sum, s) => sum + s.totalProfit, 0) /
                                state.sales.reduce((sum, s) => sum + s.total, 0)) *
                              100
                            ).toFixed(1)}%. Mantenha acima de 20% para sustentabilidade.`
                          : 'Registre vendas para ver insights sobre sua margem.'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Insight 2: Produtos Problemáticos */}
                {unprofitableProducts.length > 0 && (
                  <View className="bg-red-50 rounded-lg p-4 border border-red-200">
                    <View className="flex-row items-start gap-3">
                      <Text className="text-2xl">⚠️</Text>
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">
                          Produtos com Prejuízo
                        </Text>
                        <Text className="text-sm text-foreground mt-1">
                          Você tem {unprofitableProducts.length} produto(s) vendendo com prejuízo. Revise os preços imediatamente.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Insight 3: Oportunidade de Crescimento */}
                {topProducts.length > 0 && (
                  <View className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <View className="flex-row items-start gap-3">
                      <Text className="text-2xl">📈</Text>
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">
                          Produto Estrela
                        </Text>
                        <Text className="text-sm text-foreground mt-1">
                          {topProducts[0].name} é seu produto mais vendido. Considere aumentar o estoque e investir em marketing.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Insight 4: Estoque */}
                {criticalStockProducts.length > 0 && (
                  <View className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <View className="flex-row items-start gap-3">
                      <Text className="text-2xl">📦</Text>
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">
                          Recompra Necessária
                        </Text>
                        <Text className="text-sm text-foreground mt-1">
                          {criticalStockProducts.length} produto(s) com estoque baixo. Faça recompra para evitar perda de vendas.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Insight 5: Diversificação */}
                {state.products.length < 5 && state.products.length > 0 && (
                  <View className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <View className="flex-row items-start gap-3">
                      <Text className="text-2xl">🎯</Text>
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">
                          Diversifique seu Catálogo
                        </Text>
                        <Text className="text-sm text-foreground mt-1">
                          Você tem apenas {state.products.length} produto(s). Diversificar reduz riscos e aumenta oportunidades de venda.
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
