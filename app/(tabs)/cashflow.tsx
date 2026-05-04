import { ScrollView, View, Text, Pressable, ActivityIndicator, TextInput, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useCashFlow } from '@/hooks/use-cash-flow';
import { useState, useMemo } from 'react';

export default function CashFlowScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const [initialBalance, setInitialBalance] = useState('0');
  const [showDetails, setShowDetails] = useState(false);

  const projection = useCashFlow(state.sales, parseFloat(initialBalance) || 0);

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
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return '#EF4444';
      case 'warning':
        return '#F59E0B';
      default:
        return '#22C55E';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'critical':
        return 'Crítico';
      case 'warning':
        return 'Atenção';
      default:
        return 'Saudável';
    }
  };

  // Agrupar por semanas
  const weeklyData = useMemo(() => {
    const weeks: Array<{
      week: number;
      startDate: Date;
      endDate: Date;
      days: typeof projection.projectionDays;
      totalInflow: number;
      totalOutflow: number;
      balance: number;
      status: string;
    }> = [];

    let currentWeek = 0;
    let weekDays: typeof projection.projectionDays = [];
    let weekStart: Date | null = null;

    projection.projectionDays.forEach((day, index) => {
      if (!weekStart) {
        weekStart = new Date(day.date);
      }

      weekDays.push(day);

      // Agrupar em semanas de 7 dias
      if (weekDays.length === 7 || index === projection.projectionDays.length - 1) {
        const totalInflow = weekDays.reduce((sum, d) => sum + d.inflow, 0);
        const totalOutflow = weekDays.reduce((sum, d) => sum + d.outflow, 0);
        const balance = weekDays[weekDays.length - 1].balance;

        let status = 'good';
        if (weekDays.some((d) => d.status === 'critical')) {
          status = 'critical';
        } else if (weekDays.some((d) => d.status === 'warning')) {
          status = 'warning';
        }

        weeks.push({
          week: currentWeek + 1,
          startDate: weekStart,
          endDate: new Date(weekDays[weekDays.length - 1].date),
          days: weekDays,
          totalInflow,
          totalOutflow,
          balance,
          status,
        });

        currentWeek++;
        weekDays = [];
        weekStart = null;
      }
    });

    return weeks;
  }, [projection.projectionDays]);

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Fluxo de Caixa</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Previsão de saldo para as próximas semanas
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Saldo Inicial */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Saldo Inicial</Text>

            <View className="gap-2">
              <TextInput
                placeholder="Digite seu saldo atual (R$)"
                value={initialBalance}
                onChangeText={setInitialBalance}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
              <Text className="text-xs text-muted">
                Este será o ponto de partida para a projeção de caixa
              </Text>
            </View>
          </View>

          {/* Indicador de Saúde */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Status de Caixa</Text>

            <View
              className="rounded-lg p-4 border-2"
              style={{
                borderColor: getStatusColor(projection.healthStatus),
                backgroundColor:
                  projection.healthStatus === 'critical'
                    ? '#FEE2E2'
                    : projection.healthStatus === 'warning'
                      ? '#FEF3C7'
                      : '#ECFDF5',
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-bold text-foreground">
                  {getStatusLabel(projection.healthStatus)}
                </Text>
                <Text
                  className="text-2xl font-bold"
                  style={{ color: getStatusColor(projection.healthStatus) }}
                >
                  {projection.healthStatus === 'critical'
                    ? '⚠️'
                    : projection.healthStatus === 'warning'
                      ? '⚡'
                      : '✓'}
                </Text>
              </View>

              {projection.healthStatus === 'critical' && (
                <Text className="text-sm text-foreground">
                  Seu saldo pode ficar negativo nos próximos 30 dias. Tome ações imediatas!
                </Text>
              )}
              {projection.healthStatus === 'warning' && (
                <Text className="text-sm text-foreground">
                  Seu saldo pode ficar baixo. Aumente vendas ou reduza custos.
                </Text>
              )}
              {projection.healthStatus === 'good' && (
                <Text className="text-sm text-foreground">
                  Seu fluxo de caixa está saudável. Continue assim!
                </Text>
              )}
            </View>
          </View>

          {/* Resumo Geral */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo (30 Dias)</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Saldo Atual</Text>
                  <Text className="text-xs text-muted mt-1">hoje</Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-primary">
                  {formatCurrency(projection.currentBalance)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Saldo Mínimo</Text>
                  <Text className="text-xs text-muted mt-1">projetado</Text>
                </View>
                <Text
                  className="text-2xl font-bold"
                  style={{
                    color: projection.minBalance < 0 ? '#EF4444' : '#22C55E',
                  }}
                >
                  {formatCurrency(projection.minBalance)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Saldo Máximo</Text>
                  <Text className="text-xs text-muted mt-1">projetado</Text>
                </View>
                <Text className="text-2xl font-bold text-reluiz-success">
                  {formatCurrency(projection.maxBalance)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-sm text-muted">Média Diária</Text>
                  <Text className="text-xs text-muted mt-1">
                    entradas vs saídas
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-sm text-reluiz-success">
                    ↓ {formatCurrency(projection.averageDailyInflow)}
                  </Text>
                  <Text className="text-sm text-red-500">
                    ↑ {formatCurrency(projection.averageDailyOutflow)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Alertas de Risco */}
          {projection.riskDays.length > 0 && (
            <View className="gap-3 bg-red-50 rounded-lg p-4 border border-red-200">
              <Text className="font-semibold text-foreground">⚠️ Alertas de Risco</Text>
              <View className="gap-2">
                <Text className="text-sm text-foreground">
                  Saldo negativo previsto em {projection.riskDays.length} dia{projection.riskDays.length !== 1 ? 's' : ''}:
                </Text>
                {projection.riskDays.slice(0, 3).map((day, idx) => (
                  <Text key={idx} className="text-sm text-foreground ml-2">
                    • {formatDate(day)}
                  </Text>
                ))}
                {projection.riskDays.length > 3 && (
                  <Text className="text-sm text-foreground ml-2">
                    • ... e mais {projection.riskDays.length - 3} dia(s)
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Projeção por Semana */}
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-bold text-foreground">
                Projeção por Semana
              </Text>
              <Pressable
                onPress={() => setShowDetails(!showDetails)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <Text className="text-sm text-reluiz-primary font-semibold">
                  {showDetails ? 'Ocultar' : 'Detalhes'}
                </Text>
              </Pressable>
            </View>

            <FlatList
              data={weeklyData}
              keyExtractor={(item) => item.week.toString()}
              renderItem={({ item }) => (
                <View className="bg-surface border border-border rounded-lg p-4 mb-2">
                  <View className="flex-row justify-between items-start mb-3">
                    <View>
                      <Text className="text-base font-bold text-foreground">
                        Semana {item.week}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {formatDate(item.startDate)} a {formatDate(item.endDate)}
                      </Text>
                    </View>
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{
                        backgroundColor:
                          item.status === 'critical'
                            ? '#FEE2E2'
                            : item.status === 'warning'
                              ? '#FEF3C7'
                              : '#ECFDF5',
                      }}
                    >
                      <Text
                        className="text-xs font-bold"
                        style={{ color: getStatusColor(item.status) }}
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row justify-between items-center pb-3 border-b border-border">
                    <Text className="text-sm text-muted">Entradas</Text>
                    <Text className="text-sm font-bold text-reluiz-success">
                      {formatCurrency(item.totalInflow)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-center pb-3 border-b border-border">
                    <Text className="text-sm text-muted">Saídas</Text>
                    <Text className="text-sm font-bold text-red-500">
                      {formatCurrency(item.totalOutflow)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between items-center bg-blue-50 -mx-4 px-4 py-2">
                    <Text className="text-sm font-semibold text-foreground">
                      Saldo Final
                    </Text>
                    <Text
                      className="text-lg font-bold"
                      style={{
                        color:
                          item.balance < 0
                            ? '#EF4444'
                            : item.balance < projection.averageDailyOutflow * 3
                              ? '#F59E0B'
                              : '#22C55E',
                      }}
                    >
                      {formatCurrency(item.balance)}
                    </Text>
                  </View>

                  {showDetails && (
                    <View className="mt-3 pt-3 border-t border-border gap-2">
                      <Text className="text-xs font-semibold text-foreground mb-2">
                        Detalhes Diários:
                      </Text>
                      {item.days.map((day, idx) => (
                        <View key={idx} className="flex-row justify-between items-center text-xs">
                          <Text className="text-muted">
                            {day.dayOfWeek} {formatDate(day.date)}
                          </Text>
                          <View className="flex-row gap-2 items-center">
                            <Text className="text-reluiz-success w-16 text-right">
                              +{formatCurrency(day.inflow)}
                            </Text>
                            <Text className="text-red-500 w-16 text-right">
                              -{formatCurrency(day.outflow)}
                            </Text>
                            <Text
                              className="w-16 text-right font-bold"
                              style={{
                                color: getStatusColor(day.status),
                              }}
                            >
                              {formatCurrency(day.balance)}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
              scrollEnabled={false}
            />
          </View>

          {/* Recomendações */}
          <View className="gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="font-semibold text-foreground">💡 Recomendações</Text>
            <View className="gap-2">
              {projection.averageDailyOutflow > projection.averageDailyInflow && (
                <Text className="text-sm text-foreground">
                  • Suas saídas excedem entradas. Aumente vendas ou reduza custos.
                </Text>
              )}
              {projection.minBalance < 0 && (
                <Text className="text-sm text-foreground">
                  • Considere uma linha de crédito para cobrir períodos críticos.
                </Text>
              )}
              {projection.minBalance < projection.averageDailyOutflow * 2 && (
                <Text className="text-sm text-foreground">
                  • Mantenha reserva de caixa de pelo menos 2-3 meses de custos.
                </Text>
              )}
              {projection.healthStatus === 'good' && (
                <Text className="text-sm text-foreground">
                  • Seu fluxo está saudável. Invista em crescimento!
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
