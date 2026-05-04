import { ScrollView, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useMemo, useState } from 'react';

interface MonthlyStats {
  month: string;
  revenue: number;
  profit: number;
  salesCount: number;
  margin: number;
}

export default function MonthlyComparisonScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const [monthsToShow, setMonthsToShow] = useState(6);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const monthlyStats = useMemo(() => {
    const stats: Record<string, MonthlyStats> = {};

    state.sales.forEach((sale) => {
      const date = new Date(sale.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = new Intl.DateTimeFormat('pt-BR', {
        month: 'short',
        year: 'numeric',
      }).format(date);

      if (!stats[monthKey]) {
        stats[monthKey] = {
          month: monthLabel,
          revenue: 0,
          profit: 0,
          salesCount: 0,
          margin: 0,
        };
      }

      stats[monthKey].revenue += sale.total;
      stats[monthKey].salesCount += 1;

      sale.items.forEach((item) => {
        stats[monthKey].profit += item.profit;
      });
    });

    // Calcular margem
    Object.keys(stats).forEach((key) => {
      if (stats[key].revenue > 0) {
        stats[key].margin = (stats[key].profit / stats[key].revenue) * 100;
      }
    });

    return Object.values(stats)
      .sort((a, b) => {
        const aDate = new Date(a.month);
        const bDate = new Date(b.month);
        return aDate.getTime() - bDate.getTime();
      })
      .slice(-monthsToShow);
  }, [state.sales, monthsToShow]);

  const totalRevenue = useMemo(
    () => monthlyStats.reduce((sum, m) => sum + m.revenue, 0),
    [monthlyStats]
  );

  const totalProfit = useMemo(
    () => monthlyStats.reduce((sum, m) => sum + m.profit, 0),
    [monthlyStats]
  );

  const avgMargin = useMemo(
    () =>
      monthlyStats.length > 0
        ? monthlyStats.reduce((sum, m) => sum + m.margin, 0) / monthlyStats.length
        : 0,
    [monthlyStats]
  );

  const bestMonth = useMemo(
    () =>
      monthlyStats.length > 0
        ? monthlyStats.reduce((best, current) =>
            current.profit > best.profit ? current : best
          )
        : null,
    [monthlyStats]
  );

  const maxRevenue = useMemo(
    () => Math.max(...monthlyStats.map((m) => m.revenue), 1),
    [monthlyStats]
  );

  const maxProfit = useMemo(
    () => Math.max(...monthlyStats.map((m) => m.profit), 1),
    [monthlyStats]
  );

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/financial" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Comparativo Mensal</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Análise de tendências
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {monthlyStats.length > 0 ? (
            <>
              {/* Resumo Geral */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Resumo Geral</Text>

                <View className="grid gap-2">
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

                  <View className="flex-row gap-2">
                    <View className="flex-1 bg-purple-50 border border-purple-300 rounded-lg p-3">
                      <Text className="text-xs text-muted">Margem Média</Text>
                      <Text className="text-lg font-bold text-purple-600 mt-1">
                        {avgMargin.toFixed(1)}%
                      </Text>
                    </View>
                    <View className="flex-1 bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                      <Text className="text-xs text-muted">Meses</Text>
                      <Text className="text-lg font-bold text-yellow-600 mt-1">
                        {monthlyStats.length}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Melhor Mês */}
              {bestMonth && (
                <View className="bg-green-50 border-2 border-green-300 rounded-lg p-4 gap-2">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-2xl">🏆</Text>
                    <Text className="text-sm font-bold text-green-700">Melhor Mês</Text>
                  </View>
                  <Text className="text-lg font-bold text-foreground">
                    {bestMonth.month}
                  </Text>
                  <View className="flex-row gap-4 mt-2">
                    <View>
                      <Text className="text-xs text-muted">Receita</Text>
                      <Text className="text-base font-bold text-reluiz-primary mt-1">
                        {formatCurrency(bestMonth.revenue)}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-xs text-muted">Lucro</Text>
                      <Text className="text-base font-bold text-reluiz-success mt-1">
                        {formatCurrency(bestMonth.profit)}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-xs text-muted">Margem</Text>
                      <Text className="text-base font-bold text-purple-600 mt-1">
                        {bestMonth.margin.toFixed(1)}%
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Gráfico de Receita */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Receita Mensal</Text>

                {monthlyStats.map((stat) => {
                  const percentage = (stat.revenue / maxRevenue) * 100;
                  return (
                    <View key={stat.month} className="gap-1">
                      <View className="flex-row justify-between items-center">
                        <Text className="text-xs font-semibold text-foreground flex-1">
                          {stat.month}
                        </Text>
                        <Text className="text-xs font-bold text-reluiz-primary">
                          {formatCurrency(stat.revenue)}
                        </Text>
                      </View>
                      <View className="bg-gray-200 rounded-full h-3 overflow-hidden">
                        <View
                          className="bg-reluiz-primary h-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Gráfico de Lucro */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Lucro Mensal</Text>

                {monthlyStats.map((stat) => {
                  const percentage = (stat.profit / maxProfit) * 100;
                  return (
                    <View key={`profit-${stat.month}`} className="gap-1">
                      <View className="flex-row justify-between items-center">
                        <Text className="text-xs font-semibold text-foreground flex-1">
                          {stat.month}
                        </Text>
                        <Text className="text-xs font-bold text-reluiz-success">
                          {formatCurrency(stat.profit)}
                        </Text>
                      </View>
                      <View className="bg-gray-200 rounded-full h-3 overflow-hidden">
                        <View
                          className="bg-reluiz-success h-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Tabela Detalhada */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Detalhes</Text>

                {monthlyStats.map((stat) => (
                  <View
                    key={`detail-${stat.month}`}
                    className="bg-surface border border-border rounded-lg p-3 gap-2"
                  >
                    <View className="flex-row justify-between items-center mb-2">
                      <Text className="text-sm font-bold text-foreground">
                        {stat.month}
                      </Text>
                      <Text className="text-xs text-muted">
                        {stat.salesCount} vendas
                      </Text>
                    </View>

                    <View className="flex-row justify-between">
                      <View>
                        <Text className="text-xs text-muted">Receita</Text>
                        <Text className="text-sm font-bold text-reluiz-primary mt-1">
                          {formatCurrency(stat.revenue)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-xs text-muted">Lucro</Text>
                        <Text className="text-sm font-bold text-reluiz-success mt-1">
                          {formatCurrency(stat.profit)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-xs text-muted">Margem</Text>
                        <Text className="text-sm font-bold text-purple-600 mt-1">
                          {stat.margin.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* Controle de Períodos */}
              <View className="gap-3">
                <Text className="text-lg font-bold text-foreground">Período</Text>

                <View className="flex-row gap-2">
                  {[3, 6, 12].map((months) => (
                    <Pressable
                      key={months}
                      onPress={() => setMonthsToShow(months)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View
                        className={`flex-1 px-3 py-2 rounded-lg border ${
                          monthsToShow === months
                            ? 'bg-reluiz-primary border-reluiz-primary'
                            : 'bg-surface border-border'
                        }`}
                      >
                        <Text
                          className={`text-sm font-bold text-center ${
                            monthsToShow === months
                              ? 'text-white'
                              : 'text-foreground'
                          }`}
                        >
                          {months}m
                        </Text>
                      </View>
                    </Pressable>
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
                      • Receita média: {formatCurrency(totalRevenue / monthlyStats.length)}{'\n'}
                      • Lucro médio: {formatCurrency(totalProfit / monthlyStats.length)}{'\n'}
                      • Tendência: {
                        monthlyStats.length > 1 &&
                        monthlyStats[monthlyStats.length - 1].revenue >
                          monthlyStats[monthlyStats.length - 2].revenue
                          ? '📈 Crescimento'
                          : monthlyStats.length > 1 &&
                            monthlyStats[monthlyStats.length - 1].revenue <
                              monthlyStats[monthlyStats.length - 2].revenue
                          ? '📉 Queda'
                          : '➡️ Estável'
                      }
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
                Nenhuma venda registrada ainda. Comece a vender para ver o comparativo mensal.
              </Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
