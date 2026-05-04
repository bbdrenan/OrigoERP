import { ScrollView, View, Text, Pressable, ActivityIndicator, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { KPICard } from '@/components/kpi-card';
import { ConsultantCard } from '@/components/consultant-card';
import { StockAlertCard } from '@/components/stock-alert-card';
import { useFinancialIndicators } from '@/hooks/use-financial-indicators';
import { useConsultantInsights } from '@/hooks/use-consultant-insights';
import { useBusiness } from '@/lib/business-context';
import { Link } from 'expo-router';
import { useColors } from '@/hooks/use-colors';

export default function DashboardScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const indicators = useFinancialIndicators();
  const insights = useConsultantInsights(state.products, state.sales);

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

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-3xl font-bold">ReLuiz Business</Text>
          <Text className="text-blue-100 text-sm mt-1">
            {state.config?.name || 'Seu Negócio'}
          </Text>
        </View>

        {/* Conteúdo Principal */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Alerta de Estoque Crítico */}
          <StockAlertCard />

          {/* Resumo Rápido */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Resumo Rápido</Text>
            
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Faturamento</Text>
                <Text className="text-lg font-bold text-foreground">
                  {formatCurrency(indicators.totalRevenue)}
                </Text>
              </View>
              
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Lucro</Text>
                <Text className="text-lg font-bold text-reluiz-success">
                  {formatCurrency(indicators.totalProfit)}
                </Text>
              </View>
            </View>
          </View>

          {/* Modo Consultor - Insights Automáticos */}
          {insights.length > 0 && (
            <View className="gap-3">
              <View className="flex-row items-center gap-2">
                <Text className="text-xl font-bold text-foreground">🧠 Modo Consultor</Text>
                <View className="bg-reluiz-primary rounded-full px-2 py-1">
                  <Text className="text-white text-xs font-bold">{insights.length}</Text>
                </View>
              </View>
              <Text className="text-xs text-muted">
                Análises automáticas para otimizar seu negócio
              </Text>
              <FlatList
                data={insights.slice(0, 3)}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <ConsultantCard insight={item} />
                )}
                scrollEnabled={false}
              />
              {insights.length > 3 && (
                <Link href="/(tabs)/reports" asChild>
                  <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                    <Text className="text-sm text-reluiz-primary font-semibold text-center mt-2">
                      Ver todos os {insights.length} insights →
                    </Text>
                  </Pressable>
                </Link>
              )}
            </View>
          )}

          {/* Indicadores Principais */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Indicadores</Text>
            
            <KPICard
              title="Margem de Lucro"
              value={indicators.profitMargin.toFixed(1)}
              unit="%"
              status={indicators.status.profitMargin}
              description="Percentual do faturamento que vira lucro"
            />
            
            <KPICard
              title="Ticket Médio"
              value={formatCurrency(indicators.averageTicket)}
              status={indicators.status.averageTicket}
              description="Valor médio por venda"
            />
            
            <KPICard
              title="Ponto de Equilíbrio"
              value={formatCurrency(indicators.breakEvenPoint)}
              status={indicators.status.breakEvenPoint}
              description="Valor mínimo por venda para cobrir custos"
            />
            
            <KPICard
              title="Giro de Estoque"
              value={indicators.stockTurnover}
              unit="dias"
              status={indicators.status.stockTurnover}
              description="Tempo médio para esgotar o estoque"
            />
          </View>

          {/* Estatísticas */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Estatísticas</Text>
            
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-2">Produtos</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {indicators.productCount}
                </Text>
              </View>
              
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-2">Vendas</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {indicators.saleCount}
                </Text>
              </View>
              
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-2">Clientes</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {indicators.customerCount}
                </Text>
              </View>
            </View>
          </View>

          {/* Atalhos Rápidos */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Ações Rápidas</Text>
            
            <Link href="/(tabs)/sales" asChild>
              <Pressable
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <View className="bg-reluiz-primary rounded-lg p-4 flex-row items-center justify-between">
                  <Text className="text-white font-semibold text-base">Registrar Venda</Text>
                  <Text className="text-white text-xl">→</Text>
                </View>
              </Pressable>
            </Link>
            
            <Link href="/(tabs)/stock" asChild>
              <Pressable
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <View className="bg-reluiz-success rounded-lg p-4 flex-row items-center justify-between">
                  <Text className="text-white font-semibold text-base">Novo Produto</Text>
                  <Text className="text-white text-xl">→</Text>
                </View>
              </Pressable>
            </Link>
          </View>

          {/* Espaço vazio se não há dados */}
          {indicators.saleCount === 0 && indicators.productCount === 0 && (
            <View className="bg-surface rounded-lg p-6 border border-border items-center gap-3">
              <Text className="text-lg font-semibold text-foreground text-center">
                Comece a usar o ReLuiz Business
              </Text>
              <Text className="text-sm text-muted text-center">
                Crie seus primeiros produtos e registre vendas para ver os indicadores em ação.
              </Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
