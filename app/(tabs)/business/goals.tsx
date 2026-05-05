import { ScrollView, View, Text, Pressable, ActivityIndicator, TextInput, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useGrowthSimulator } from '@/hooks/use-growth-simulator';
import { useState, useMemo } from 'react';

export default function GoalsScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const { currentMetrics, scenarios, projectGrowth } = useGrowthSimulator(state.sales, state.products);
  const [selectedScenario, setSelectedScenario] = useState(0);
  const [targetMonthlyProfit, setTargetMonthlyProfit] = useState('');
  const [projectionMonths, setProjectionMonths] = useState('12');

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

  const projection = projectGrowth(scenarios[selectedScenario], parseInt(projectionMonths) || 12);

  // Calcular tempo para atingir meta
  const monthsToReachGoal = useMemo(() => {
    if (!targetMonthlyProfit) return null;
    const target = parseFloat(targetMonthlyProfit);
    const month = projection.projections.find((p) => p.profit >= target);
    return month ? month.month : null;
  }, [targetMonthlyProfit, projection]);

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Metas & Simulador</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Planeje seu crescimento e projete lucros futuros
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Situação Atual */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Situação Atual (Mês)</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <Text className="text-sm text-muted">Faturamento</Text>
                <Text className="text-lg font-bold text-foreground">
                  {formatCurrency(currentMetrics.monthlyRevenue)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <Text className="text-sm text-muted">Custos</Text>
                <Text className="text-lg font-bold text-foreground">
                  {formatCurrency(currentMetrics.monthlyCosts)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border bg-green-50 -mx-4 px-4 py-2">
                <Text className="text-sm font-semibold text-foreground">Lucro</Text>
                <Text className="text-lg font-bold text-reluiz-success">
                  {formatCurrency(currentMetrics.monthlyProfit)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Margem</Text>
                <Text className="text-lg font-bold text-reluiz-primary">
                  {currentMetrics.profitMargin.toFixed(1)}%
                </Text>
              </View>
            </View>
          </View>

          {/* Meta de Lucro */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Sua Meta de Lucro Mensal</Text>

            <View className="gap-2">
              <TextInput
                placeholder="Digite sua meta de lucro (R$)"
                value={targetMonthlyProfit}
                onChangeText={setTargetMonthlyProfit}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />

              {targetMonthlyProfit && monthsToReachGoal && (
                <View className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <Text className="text-sm font-semibold text-foreground mb-1">
                    ✓ Meta Atingível
                  </Text>
                  <Text className="text-sm text-foreground">
                    Com o cenário "{scenarios[selectedScenario].name}", você atingirá {formatCurrency(parseFloat(targetMonthlyProfit))} de lucro em aproximadamente {monthsToReachGoal} mês{monthsToReachGoal !== 1 ? 'es' : ''}.
                  </Text>
                </View>
              )}

              {targetMonthlyProfit && !monthsToReachGoal && (
                <View className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <Text className="text-sm font-semibold text-foreground mb-1">
                    ⚠️ Meta Ambiciosa
                  </Text>
                  <Text className="text-sm text-foreground">
                    Esta meta não será atingida em {projectionMonths} meses com o cenário "{scenarios[selectedScenario].name}". Considere um cenário mais agressivo.
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Seletor de Cenários */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Cenários de Crescimento</Text>

            <FlatList
              data={scenarios}
              keyExtractor={(_, index) => index.toString()}
              renderItem={({ item, index }) => (
                <Pressable
                  onPress={() => setSelectedScenario(index)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View
                    className={`rounded-lg p-4 mb-2 border ${
                      selectedScenario === index
                        ? 'bg-reluiz-primary border-reluiz-primary'
                        : 'bg-surface border-border'
                    }`}
                  >
                    <View className="flex-row items-start justify-between">
                      <View className="flex-1">
                        <Text
                          className={`text-base font-bold ${
                            selectedScenario === index ? 'text-white' : 'text-foreground'
                          }`}
                        >
                          {item.name}
                        </Text>
                        <Text
                          className={`text-sm mt-1 ${
                            selectedScenario === index ? 'text-blue-100' : 'text-muted'
                          }`}
                        >
                          {item.description}
                        </Text>
                      </View>
                      {selectedScenario === index && (
                        <View className="w-6 h-6 bg-white rounded-full items-center justify-center">
                          <Text className="text-reluiz-primary font-bold">✓</Text>
                        </View>
                      )}
                    </View>

                    {/* Detalhes do Cenário */}
                    <View className="mt-3 pt-3 border-t border-opacity-20 border-current gap-2">
                      <View className="flex-row justify-between text-xs">
                        <Text
                          className={
                            selectedScenario === index ? 'text-blue-100' : 'text-muted'
                          }
                        >
                          Crescimento de Receita: +{item.revenueGrowth}%
                        </Text>
                        <Text
                          className={
                            selectedScenario === index ? 'text-blue-100' : 'text-muted'
                          }
                        >
                          Redução de Custos: -{item.costReduction}%
                        </Text>
                      </View>
                      <View className="flex-row justify-between text-xs">
                        <Text
                          className={
                            selectedScenario === index ? 'text-blue-100' : 'text-muted'
                          }
                        >
                          Novos Produtos: +{item.newProducts}
                        </Text>
                        <Text
                          className={
                            selectedScenario === index ? 'text-blue-100' : 'text-muted'
                          }
                        >
                          Aumento de Preço: +{item.priceIncrease}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              )}
              scrollEnabled={false}
            />
          </View>

          {/* Período de Projeção */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Período de Projeção</Text>

            <View className="flex-row gap-2">
              {['3', '6', '12', '24'].map((months) => (
                <Pressable
                  key={months}
                  onPress={() => setProjectionMonths(months)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View
                    className={`flex-1 px-3 py-2 rounded-lg border ${
                      projectionMonths === months
                        ? 'bg-reluiz-primary border-reluiz-primary'
                        : 'bg-surface border-border'
                    }`}
                  >
                    <Text
                      className={`text-center font-semibold text-sm ${
                        projectionMonths === months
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

          {/* Resumo da Projeção */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">
              Projeção - {scenarios[selectedScenario].name}
            </Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Lucro Mensal Final</Text>
                  <Text className="text-xs text-muted mt-1">
                    no mês {projectionMonths}
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-success">
                  {formatCurrency(projection.projections[projection.projections.length - 1]?.profit || 0)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Lucro Total Acumulado</Text>
                  <Text className="text-xs text-muted mt-1">
                    nos {projectionMonths} meses
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-primary">
                  {formatCurrency(projection.totalProjectedProfit)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Aumento de Lucro</Text>
                  <Text className="text-xs text-muted mt-1">
                    comparado com crescimento zero
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-2xl font-bold text-reluiz-success">
                    {formatCurrency(projection.profitIncrease)}
                  </Text>
                  <Text className="text-xs text-reluiz-success font-bold mt-1">
                    +{projection.profitIncreasePercent.toFixed(1)}%
                  </Text>
                </View>
              </View>

              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-sm text-muted">Margem Final</Text>
                  <Text className="text-xs text-muted mt-1">
                    no mês {projectionMonths}
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-primary">
                  {projection.projections[projection.projections.length - 1]?.margin.toFixed(1) || '0'}%
                </Text>
              </View>
            </View>
          </View>

          {/* Gráfico de Evolução */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Evolução de Lucro</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              {projection.projections.slice(0, 6).map((proj) => {
                const maxProfit = Math.max(
                  ...projection.projections.map((p) => p.profit),
                  currentMetrics.monthlyProfit
                );
                const percentage = (proj.profit / maxProfit) * 100;

                return (
                  <View key={proj.month} className="gap-1">
                    <View className="flex-row justify-between items-center">
                      <Text className="text-xs font-semibold text-foreground">
                        Mês {proj.month}
                      </Text>
                      <Text className="text-xs font-bold text-reluiz-success">
                        {formatCurrency(proj.profit)}
                      </Text>
                    </View>
                    <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <View
                        className="h-full bg-reluiz-success"
                        style={{ width: `${percentage}%` }}
                      />
                    </View>
                  </View>
                );
              })}
              {projection.projections.length > 6 && (
                <Text className="text-xs text-muted text-center mt-2">
                  ... mostrando primeiros 6 meses de {projectionMonths}
                </Text>
              )}
            </View>
          </View>

          {/* Dicas */}
          <View className="gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="font-semibold text-foreground">💡 Dicas para Crescimento</Text>
            <View className="gap-2">
              {projection.scenario.revenueGrowth > 0 && (
                <Text className="text-sm text-foreground">
                  • Aumente o volume de vendas com marketing e promoções
                </Text>
              )}
              {projection.scenario.costReduction > 0 && (
                <Text className="text-sm text-foreground">
                  • Negocie melhores preços com fornecedores
                </Text>
              )}
              {projection.scenario.newProducts > 0 && (
                <Text className="text-sm text-foreground">
                  • Diversifique seu catálogo com novos produtos
                </Text>
              )}
              {projection.scenario.priceIncrease > 0 && (
                <Text className="text-sm text-foreground">
                  • Aumente preços gradualmente sem perder clientes
                </Text>
              )}
            </View>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
