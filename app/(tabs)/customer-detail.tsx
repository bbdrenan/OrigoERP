import { ScrollView, View, Text, ActivityIndicator, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

export default function CustomerDetailScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const { id } = useLocalSearchParams();
  const customerId = id as string;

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
    return new Intl.DateTimeFormat('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  // Obter vendas do cliente
  const customerSales = useMemo(() => {
    return state.sales.filter((sale) => sale.customerId === customerId);
  }, [state.sales, customerId]);

  // Calcular estatísticas
  const stats = useMemo(() => {
    const totalSpent = customerSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalProfit = customerSales.reduce((sum, sale) => sum + sale.totalProfit, 0);
    const averageTicket = customerSales.length > 0 ? totalSpent / customerSales.length : 0;
    const lastPurchase = customerSales.length > 0 
      ? new Date(customerSales[customerSales.length - 1].createdAt)
      : null;

    return {
      totalSpent,
      totalProfit,
      averageTicket,
      purchaseCount: customerSales.length,
      lastPurchase,
    };
  }, [customerSales]);

  const customerName = customerId !== 'unknown' ? `Cliente ${customerId.slice(0, 8)}` : 'Sem Cliente';

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">{customerName}</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Histórico de compras e análise
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Estatísticas Principais */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-4">
              <View className="flex-row justify-between items-center pb-4 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Total Gasto</Text>
                  <Text className="text-xs text-muted mt-1">
                    em {stats.purchaseCount} compra{stats.purchaseCount !== 1 ? 's' : ''}
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-success">
                  {formatCurrency(stats.totalSpent)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-4 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Ticket Médio</Text>
                  <Text className="text-xs text-muted mt-1">
                    valor médio por compra
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-primary">
                  {formatCurrency(stats.averageTicket)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-4 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Lucro Gerado</Text>
                  <Text className="text-xs text-muted mt-1">
                    lucro total das vendas
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-success">
                  {formatCurrency(stats.totalProfit)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-sm text-muted">Última Compra</Text>
                  <Text className="text-xs text-muted mt-1">
                    {stats.lastPurchase ? formatDate(stats.lastPurchase) : 'Sem compras'}
                  </Text>
                </View>
                <Text className="text-lg font-bold text-foreground">
                  {stats.purchaseCount}
                </Text>
              </View>
            </View>
          </View>

          {/* Frequência de Compras */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Frequência</Text>

            <View className="bg-surface border border-border rounded-lg p-4">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-muted">Compras por Período</Text>
                <Text className="text-lg font-bold text-foreground">
                  {stats.purchaseCount}
                </Text>
              </View>

              {stats.purchaseCount > 0 && (
                <View className="gap-2">
                  <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <View
                      className="h-full bg-reluiz-primary"
                      style={{ width: `${Math.min((stats.purchaseCount / 10) * 100, 100)}%` }}
                    />
                  </View>
                  <Text className="text-xs text-muted">
                    {stats.purchaseCount >= 5 ? '⭐ Cliente Recorrente' : stats.purchaseCount >= 3 ? '✓ Cliente Frequente' : '• Cliente Ocasional'}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Histórico de Compras */}
          {customerSales.length > 0 ? (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">
                Histórico de Compras ({customerSales.length})
              </Text>

              <FlatList
                data={customerSales}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View className="bg-surface border border-border rounded-lg p-4 mb-2">
                    <View className="flex-row justify-between items-start mb-3">
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-foreground">
                          {item.items.length} item{item.items.length !== 1 ? 's' : ''}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          {formatDate(item.createdAt)}
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-lg font-bold text-reluiz-success">
                          {formatCurrency(item.total)}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          Lucro: {formatCurrency(item.totalProfit)}
                        </Text>
                      </View>
                    </View>

                    {/* Itens da Venda */}
                    <View className="border-t border-border pt-3 gap-2">
                      {item.items.map((saleItem, idx) => (
                        <View key={idx} className="flex-row justify-between items-center">
                          <View className="flex-1">
                            <Text className="text-sm text-foreground">
                              {saleItem.productName}
                            </Text>
                            <Text className="text-xs text-muted">
                              {saleItem.quantity}x R$ {saleItem.unitPrice.toFixed(2)}
                            </Text>
                          </View>
                          <Text className="text-sm font-semibold text-foreground">
                            {formatCurrency(saleItem.subtotal)}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {/* Margem */}
                    <View className="border-t border-border mt-3 pt-3 flex-row justify-between items-center">
                      <Text className="text-xs text-muted">Margem</Text>
                      <Text className="text-sm font-bold text-reluiz-success">
                        {item.profitMargin.toFixed(1)}%
                      </Text>
                    </View>
                  </View>
                )}
                scrollEnabled={false}
              />
            </View>
          ) : (
            <View className="bg-surface border border-border rounded-lg p-6 items-center gap-3">
              <Text className="text-lg font-semibold text-foreground">
                Nenhuma compra registrada
              </Text>
              <Text className="text-sm text-muted text-center">
                Este cliente ainda não tem histórico de compras.
              </Text>
            </View>
          )}

          {/* Insights do Cliente */}
          {stats.purchaseCount > 0 && (
            <View className="gap-3 bg-purple-50 rounded-lg p-4 border border-purple-200">
              <Text className="font-semibold text-foreground">💡 Insights do Cliente</Text>
              <View className="gap-2">
                {stats.purchaseCount >= 5 && (
                  <Text className="text-sm text-foreground">
                    • ⭐ Cliente VIP: {stats.purchaseCount} compras. Invista em retenção!
                  </Text>
                )}
                {stats.averageTicket > 100 && (
                  <Text className="text-sm text-foreground">
                    • 💰 Alto valor: Ticket médio de {formatCurrency(stats.averageTicket)}. Priorize este cliente.
                  </Text>
                )}
                {stats.purchaseCount >= 3 && stats.purchaseCount < 5 && (
                  <Text className="text-sm text-foreground">
                    • ✓ Cliente frequente: Considere ofertas exclusivas.
                  </Text>
                )}
                {stats.totalProfit > 500 && (
                  <Text className="text-sm text-foreground">
                    • 📈 Muito lucrativo: Gerou {formatCurrency(stats.totalProfit)} de lucro.
                  </Text>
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
