import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useSales } from '@/lib/sales-context';
import { useProducts } from '@/lib/products-context';

export default function SalesChartsScreen() {
  const { sales } = useSales();
  const { products } = useProducts();

  // Calcular dados dos gráficos
  const chartData = useMemo(() => {
    // Vendas por dia (últimos 7 dias)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const salesByDay = last7Days.map((day) => {
      const daySales = sales.filter((s) => s.createdAt.startsWith(day));
      return {
        date: day,
        sales: daySales.length,
        revenue: daySales.reduce((sum, s) => sum + s.total, 0),
      };
    });

    // Produtos mais vendidos
    const productSales = new Map<string, { name: string; quantity: number; revenue: number }>();
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (product) {
          const current = productSales.get(item.productId) || {
            name: product.name,
            quantity: 0,
            revenue: 0,
          };
          current.quantity += item.quantity;
          current.revenue += item.total;
          productSales.set(item.productId, current);
        }
      });
    });

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      salesByDay,
      topProducts,
    };
  }, [sales, products]);

  // Calcular totais
  const totals = useMemo(() => {
    const totalSales = sales.reduce((sum, s) => sum + s.items.length, 0);
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const avgTicket = sales.length > 0 ? totalRevenue / sales.length : 0;
    const maxSale = sales.length > 0 ? Math.max(...sales.map((s) => s.total)) : 0;

    return {
      totalSales,
      totalRevenue,
      avgTicket,
      maxSale,
    };
  }, [sales]);

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        <View className="gap-6">
          {/* Header */}
          <View>
            <Text className="text-3xl font-bold text-foreground">Análise de Vendas</Text>
            <Text className="text-sm text-muted mt-1">Últimos 7 dias</Text>
          </View>

          {/* Métricas Principais */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo</Text>

            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted">Total de Vendas</Text>
                <Text className="text-2xl font-bold text-foreground mt-2">{totals.totalSales}</Text>
              </View>

              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted">Receita Total</Text>
                <Text className="text-lg font-bold text-success mt-2">
                  R$ {totals.totalRevenue.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted">Ticket Médio</Text>
                <Text className="text-lg font-bold text-primary mt-2">
                  R$ {totals.avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </Text>
              </View>

              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted">Maior Venda</Text>
                <Text className="text-lg font-bold text-foreground mt-2">
                  R$ {totals.maxSale.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </Text>
              </View>
            </View>
          </View>

          {/* Vendas por Dia */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Vendas por Dia</Text>

            {chartData.salesByDay.map((day) => (
              <View key={day.date} className="bg-surface rounded-lg p-4 border border-border">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm font-semibold text-foreground">{day.date}</Text>
                  <Text className="text-xs bg-primary text-white px-2 py-1 rounded-full">
                    {day.sales} venda{day.sales !== 1 ? 's' : ''}
                  </Text>
                </View>

                {/* Barra de progresso */}
                <View className="bg-border rounded-full h-2 overflow-hidden">
                  <View
                    className="bg-primary h-full"
                    style={{
                      width: `${Math.min(
                        (day.revenue / (totals.totalRevenue / 7 || 1)) * 100,
                        100
                      )}%`,
                    }}
                  />
                </View>

                <Text className="text-xs text-muted mt-2">
                  R$ {day.revenue.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                </Text>
              </View>
            ))}
          </View>

          {/* Produtos Mais Vendidos */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Top 5 Produtos</Text>

            {chartData.topProducts.length === 0 ? (
              <View className="bg-surface rounded-lg p-4 border border-border items-center">
                <Text className="text-sm text-muted">Nenhuma venda registrada</Text>
              </View>
            ) : (
              chartData.topProducts.map((product, index) => (
                <View key={product.name} className="bg-surface rounded-lg p-4 border border-border">
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2">
                        <View className="bg-primary rounded-full w-6 h-6 items-center justify-center">
                          <Text className="text-white text-xs font-bold">{index + 1}</Text>
                        </View>
                        <Text className="text-sm font-semibold text-foreground flex-1">{product.name}</Text>
                      </View>
                    </View>
                    <Text className="text-xs bg-success text-white px-2 py-1 rounded-full">
                      {product.quantity}x
                    </Text>
                  </View>

                  {/* Barra de progresso */}
                  <View className="bg-border rounded-full h-2 overflow-hidden mb-2">
                    <View
                      className="bg-success h-full"
                      style={{
                        width: `${(product.revenue / (chartData.topProducts[0]?.revenue || 1)) * 100}%`,
                      }}
                    />
                  </View>

                  <Text className="text-xs text-muted">
                    R$ {product.revenue.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Espaço para scroll */}
          <View className="h-10" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
