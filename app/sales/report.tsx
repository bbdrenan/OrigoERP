import { View, Text, ScrollView, ActivityIndicator, Pressable, Dimensions } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function SalesReportScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const sales = state.sales || [];

  // Calcular período
  const now = new Date();
  let startDate = new Date();
  if (selectedPeriod === 'week') {
    startDate.setDate(now.getDate() - 7);
  } else if (selectedPeriod === 'month') {
    startDate.setMonth(now.getMonth() - 1);
  } else {
    startDate.setFullYear(now.getFullYear() - 1);
  }

  const periodSales = sales.filter((s) => new Date(s.createdAt) >= startDate);

  // Calcular métricas
  const totalSales = periodSales.length;
  const totalRevenue = periodSales.reduce((sum, s) => sum + s.total, 0);
  const totalCost = periodSales.reduce((sum, s) => sum + s.totalCost, 0);
  const totalProfit = totalRevenue - totalCost;
  const avgTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  // Vendas por dia
  const salesByDay: { [key: string]: number } = {};
  periodSales.forEach((sale) => {
    const date = new Date(sale.createdAt).toLocaleDateString('pt-BR');
    salesByDay[date] = (salesByDay[date] || 0) + sale.total;
  });

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toLocaleDateString('pt-BR');
  }).reverse();

  const lineChartData = {
    labels: last7Days.map((d) => d.split('/')[0]),
    datasets: [
      {
        data: last7Days.map((d) => salesByDay[d] || 0),
        color: () => colors.primary,
        strokeWidth: 2,
      },
    ],
  };

  // Vendas por modo de pagamento
  const paymentMethods: { [key: string]: number } = {};
  periodSales.forEach((sale) => {
    const method = sale.paymentMethod || 'Não especificado';
    paymentMethods[method] = (paymentMethods[method] || 0) + sale.total;
  });

  const paymentMethodsArray = Object.entries(paymentMethods).map(([method, value]) => ({
    name: method,
    value: parseFloat(value.toFixed(2)),
    color: colors.primary,
    legendFontColor: colors.foreground,
    legendFontSize: 12,
  }));

  // Produtos mais vendidos
  const productSales: { [key: string]: { quantity: number; revenue: number } } = {};
  periodSales.forEach((sale) => {
    sale.items.forEach((item) => {
      if (!productSales[item.productName]) {
        productSales[item.productName] = { quantity: 0, revenue: 0 };
      }
      productSales[item.productName].quantity += item.quantity;
      productSales[item.productName].revenue += item.subtotal;
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 5);

  return (
    <ScreenContainer className="p-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-origo-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Relatório de Vendas</Text>
          </View>
        </View>

        {/* Seletor de Período */}
        <View className="px-4 py-4 gap-3">
          <Text className="text-sm font-semibold text-foreground">Período</Text>
          <View className="flex-row gap-2">
            {(['week', 'month', 'year'] as const).map((period) => (
              <Pressable
                key={period}
                onPress={() => setSelectedPeriod(period)}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View
                  className={`rounded-lg px-4 py-2 ${
                    selectedPeriod === period ? 'bg-origo-primary' : 'bg-surface border border-border'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      selectedPeriod === period ? 'text-white' : 'text-foreground'
                    }`}
                  >
                    {period === 'week' ? 'Semana' : period === 'month' ? 'Mês' : 'Ano'}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Métricas Principais */}
        <View className="px-4 gap-3">
          <View className="bg-origo-primary rounded-lg p-4">
            <Text className="text-white text-sm opacity-80">Receita Total</Text>
            <Text className="text-white text-3xl font-bold mt-1">R$ {totalRevenue.toFixed(2)}</Text>
          </View>

          <View className="grid grid-cols-2 gap-3">
            <View className="bg-origo-success rounded-lg p-4">
              <Text className="text-white text-xs opacity-80">Lucro</Text>
              <Text className="text-white text-2xl font-bold mt-1">R$ {totalProfit.toFixed(2)}</Text>
              <Text className="text-white text-xs mt-2">{profitMargin.toFixed(1)}% margem</Text>
            </View>

            <View className="bg-origo-warning rounded-lg p-4">
              <Text className="text-white text-xs opacity-80">Ticket Médio</Text>
              <Text className="text-white text-2xl font-bold mt-1">R$ {avgTicket.toFixed(2)}</Text>
              <Text className="text-white text-xs mt-2">{totalSales} vendas</Text>
            </View>
          </View>
        </View>

        {/* Gráfico de Linha - Vendas por Dia */}
        <View className="px-4 py-6">
          <Text className="text-lg font-bold text-foreground mb-4">Vendas nos Últimos 7 Dias</Text>
          <View className="bg-surface rounded-lg p-4 border border-border">
            <LineChart
              data={lineChartData}
              width={screenWidth - 40}
              height={220}
              chartConfig={{
                backgroundColor: colors.surface,
                backgroundGradientFrom: colors.surface,
                backgroundGradientTo: colors.surface,
                color: () => colors.primary,
                labelColor: () => colors.muted,
                style: { borderRadius: 8 },
              }}
              bezier
            />
          </View>
        </View>

        {/* Gráfico de Pizza - Modo de Pagamento */}
        {paymentMethodsArray.length > 0 && (
          <View className="px-4 py-6">
            <Text className="text-lg font-bold text-foreground mb-4">Vendas por Modo de Pagamento</Text>
            <View className="bg-surface rounded-lg p-4 border border-border items-center">
              <PieChart
                data={paymentMethodsArray}
                width={screenWidth - 40}
                height={220}
                chartConfig={{
                  color: () => colors.primary,
                }}
                accessor="value"
                backgroundColor="transparent"
                paddingLeft="0"
              />
            </View>
          </View>
        )}

        {/* Produtos Mais Vendidos */}
        {topProducts.length > 0 && (
          <View className="px-4 py-6">
            <Text className="text-lg font-bold text-foreground mb-4">Top 5 Produtos Mais Vendidos</Text>
            <View className="gap-2">
              {topProducts.map(([product, data], index) => (
                <View key={index} className="bg-surface rounded-lg p-4 border border-border">
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-sm font-bold text-foreground flex-1">{product}</Text>
                    <Text className="text-xs font-semibold text-origo-primary">#{index + 1}</Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-xs text-muted">{data.quantity} unidades vendidas</Text>
                    <Text className="text-sm font-bold text-origo-success">R$ {data.revenue.toFixed(2)}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Resumo */}
        <View className="px-4 py-6 pb-10">
          <View className="bg-surface rounded-lg p-4 border border-border gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo do Período</Text>
            <View className="flex-row justify-between items-center py-2 border-b border-border">
              <Text className="text-sm text-muted">Total de Vendas</Text>
              <Text className="text-sm font-bold text-foreground">{totalSales}</Text>
            </View>
            <View className="flex-row justify-between items-center py-2 border-b border-border">
              <Text className="text-sm text-muted">Custo Total</Text>
              <Text className="text-sm font-bold text-foreground">R$ {totalCost.toFixed(2)}</Text>
            </View>
            <View className="flex-row justify-between items-center py-2">
              <Text className="text-sm text-muted">Lucro Líquido</Text>
              <Text className="text-sm font-bold text-origo-success">R$ {totalProfit.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
