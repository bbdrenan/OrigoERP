import { ScrollView, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useFinancialIndicators } from '@/hooks/use-financial-indicators';
import { useExportReports } from '@/hooks/use-export-reports';
import { useWhatsAppShare } from '@/hooks/use-whatsapp-share';
import { useColors } from '@/hooks/use-colors';
import { formatCurrency } from '@/lib/validation';
import { useState } from 'react';
import { KPICard } from '@/components/kpi-card';
import { DateRangeSelector } from '@/components/date-range-selector';
import { LoadingOverlay } from '@/components/loading-overlay';
import { SuccessMessage } from '@/components/success-message';

type TimePeriod = 'week' | 'month' | 'all';

export default function FinancialScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const indicators = useFinancialIndicators();
  const { shareFinancialReport, openWhatsApp } = useWhatsAppShare();
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { exportFinancialCSV, exportFinancialPDF } = useExportReports(
    setIsLoading,
    (message) => {
      setSuccessMessage(message);
      setShowSuccess(true);
    }
  );
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }



  const getFilteredSales = () => {
    if (customStartDate && customEndDate) {
      return state.sales.filter((sale) => {
        const saleDate = new Date(sale.createdAt);
        return saleDate >= customStartDate && saleDate <= new Date(customEndDate.getTime() + 86400000);
      });
    }

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return state.sales.filter((sale) => {
      const saleDate = new Date(sale.createdAt);
      if (selectedPeriod === 'week') return saleDate >= startOfWeek;
      if (selectedPeriod === 'month') return saleDate >= startOfMonth;
      return true;
    });
  };

  const filteredSales = getFilteredSales();
  const periodRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const periodVariableCost = filteredSales.reduce((sum, sale) => sum + sale.totalCost, 0);
  const periodProfit = filteredSales.reduce((sum, sale) => sum + sale.totalProfit, 0);
  const periodMargin = periodRevenue > 0 ? (periodProfit / periodRevenue) * 100 : 0;

  // Calcular custos fixos para o período
  const getFilteredExpenses = () => {
    if (customStartDate && customEndDate) {
      return state.expenses.filter((expense) => expense.isActive);
    }
    return state.expenses.filter((expense) => expense.isActive);
  };

  const filteredExpenses = getFilteredExpenses();
  const periodFixedCost = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalCost = periodVariableCost + periodFixedCost;
  const grossProfit = periodRevenue - periodVariableCost;
  const netProfit = grossProfit - periodFixedCost;

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/finance" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Financeiro</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Análise completa do seu negócio
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          <DateRangeSelector
            label="Período Personalizado"
            onDateRangeChange={(start, end) => {
              setCustomStartDate(start);
              setCustomEndDate(end);
            }}
          />

          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Períodos Rápidos</Text>
            <View className="flex-row gap-2">
              {(['week', 'month', 'all'] as const).map((period) => (
                <Pressable
                  key={period}
                  onPress={() => setSelectedPeriod(period)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View
                    className={`px-4 py-2 rounded-full ${
                      selectedPeriod === period
                        ? 'bg-reluiz-primary'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        selectedPeriod === period
                          ? 'text-white'
                          : 'text-foreground'
                      }`}
                    >
                      {period === 'week' ? 'Semana' : period === 'month' ? 'Mês' : 'Tudo'}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">
              Demonstração de Resultado (DRE)
            </Text>
            <Text className="text-xs text-muted">
              Resumo simplificado do seu desempenho financeiro
            </Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Receita Total</Text>
                  <Text className="text-xs text-muted mt-1">
                    {filteredSales.length} vendas
                  </Text>
                </View>
                <Text className="text-2xl font-bold text-foreground">
                  {formatCurrency(periodRevenue)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Custos Variáveis</Text>
                  <Text className="text-xs text-muted mt-1">
                    Custo dos produtos vendidos
                  </Text>
                </View>
                <Text className="text-lg font-semibold text-reluiz-error">
                  -{formatCurrency(periodVariableCost)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border bg-blue-50 -mx-4 px-4 py-2">
                <View>
                  <Text className="text-sm font-semibold text-foreground">Lucro Bruto</Text>
                  <Text className="text-xs text-muted mt-1">
                    Receita - Custos Variáveis
                  </Text>
                </View>
                <Text className="text-lg font-bold text-reluiz-primary">
                  {formatCurrency(grossProfit)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-border">
                <View>
                  <Text className="text-sm text-muted">Custos Fixos</Text>
                  <Text className="text-xs text-muted mt-1">
                    Aluguel, salários, utilidades
                  </Text>
                </View>
                <Text className="text-lg font-semibold text-reluiz-error">
                  -{formatCurrency(periodFixedCost)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pt-2 bg-green-50 -mx-4 px-4 py-3 rounded">
                <View>
                  <Text className="text-sm font-bold text-foreground">Lucro Líquido</Text>
                  <Text className="text-xs text-muted mt-1">
                    Lucro Bruto - Custos Fixos
                  </Text>
                </View>
                <Text className={`text-2xl font-bold ${netProfit >= 0 ? 'text-reluiz-success' : 'text-reluiz-error'}`}>
                  {formatCurrency(netProfit)}
                </Text>
              </View>
            </View>

            <View className="bg-surface border border-border rounded-lg p-4">
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-sm text-muted">Margem de Lucro</Text>
                  <Text className="text-xs text-muted mt-1">
                    Percentual do faturamento
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-2xl font-bold text-reluiz-success">
                    {periodMargin.toFixed(1)}%
                  </Text>
                  <View className="w-32 h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
                    <View
                      className="h-full bg-reluiz-success"
                      style={{ width: `${Math.min(periodMargin, 100)}%` }}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">
              Indicadores Detalhados
            </Text>

            <KPICard
              title="Ticket Médio"
              value={formatCurrency(
                filteredSales.length > 0
                  ? periodRevenue / filteredSales.length
                  : 0
              )}
              status={indicators.status.averageTicket}
              description="Valor médio por transação"
            />

            <KPICard
              title="Custo Médio"
              value={formatCurrency(
                filteredSales.length > 0
                  ? periodVariableCost / filteredSales.length
                  : 0
              )}
              status={indicators.status.breakEvenPoint}
              description="Custo médio por transação"
            />

            <KPICard
              title="Lucro Médio"
              value={formatCurrency(
                filteredSales.length > 0
                  ? periodProfit / filteredSales.length
                  : 0
              )}
              status={indicators.status.profitMargin}
              description="Lucro médio por transação"
            />
          </View>

          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">
              Análise de Produtos
            </Text>

            {state.products.length > 0 ? (
              state.products
                .sort((a, b) => {
                  const marginA = ((b.salePrice - b.costPrice) / b.salePrice) * 100;
                  const marginB = ((a.salePrice - a.costPrice) / a.salePrice) * 100;
                  return marginA - marginB;
                })
                .slice(0, 5)
                .map((product) => {
                  const margin = ((product.salePrice - product.costPrice) / product.salePrice) * 100;
                  return (
                    <View
                      key={product.id}
                      className="bg-surface border border-border rounded-lg p-3"
                    >
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <Text className="font-semibold text-foreground">
                            {product.name}
                          </Text>
                          <Text className="text-xs text-muted">
                            Estoque: {product.currentStock}
                          </Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-lg font-bold text-reluiz-success">
                            {margin.toFixed(0)}%
                          </Text>
                          <Text className="text-xs text-muted">margem</Text>
                        </View>
                      </View>
                      <View className="flex-row justify-between text-xs text-muted">
                        <Text>Custo: R$ {product.costPrice.toFixed(2)}</Text>
                        <Text>Venda: R$ {product.salePrice.toFixed(2)}</Text>
                      </View>
                    </View>
                  );
                })
            ) : (
              <View className="bg-surface border border-border rounded-lg p-4 items-center">
                <Text className="text-sm text-muted">
                  Nenhum produto cadastrado
                </Text>
              </View>
            )}
          </View>

          <View className="gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="font-semibold text-foreground">💡 Dicas de Otimização</Text>
            <View className="gap-2">
              {periodMargin < 20 && (
                <Text className="text-sm text-foreground">
                  • Sua margem está baixa. Considere aumentar preços ou reduzir custos.
                </Text>
              )}
              {state.products.some((p) => {
                const margin = ((p.salePrice - p.costPrice) / p.salePrice) * 100;
                return margin < 10;
              }) && (
                <Text className="text-sm text-foreground">
                  • Alguns produtos têm margem muito baixa. Revise a precificação.
                </Text>
              )}
              {filteredSales.length === 0 && (
                <Text className="text-sm text-foreground">
                  • Registre vendas para ver análises detalhadas.
                </Text>
              )}
              {state.products.some((p) => p.currentStock <= p.minimumStock) && (
                <Text className="text-sm text-foreground">
                  • Você tem produtos com estoque baixo. Considere recomprar.
                </Text>
              )}
            </View>
          </View>

          <View className="h-6" />

          {/* Botões de Exportação */}
          <View className="gap-3 pb-6">
            <Text className="text-xl font-bold text-foreground">
              Exportar Relatório
            </Text>
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => exportFinancialCSV()}
                disabled={isLoading}
                style={({ pressed }) => [{ opacity: pressed || isLoading ? 0.6 : 1 }]}
                className="flex-1 bg-reluiz-primary rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">CSV</Text>
              </Pressable>
              <Pressable
                onPress={() => exportFinancialPDF()}
                disabled={isLoading}
                style={({ pressed }) => [{ opacity: pressed || isLoading ? 0.6 : 1 }]}
                className="flex-1 bg-blue-600 rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">PDF</Text>
              </Pressable>
              <Pressable
                onPress={() => openWhatsApp(shareFinancialReport({ totalSales: periodRevenue, totalCost: totalCost, totalProfit: netProfit, profitMargin: (netProfit / periodRevenue) * 100, period: selectedPeriod === 'week' ? 'Última Semana' : selectedPeriod === 'month' ? 'Mês Atual' : 'Período Completo' }))}
                disabled={isLoading}
                style={({ pressed }) => [{ opacity: pressed || isLoading ? 0.6 : 1 }]}
                className="flex-1 bg-green-600 rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">WhatsApp</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      <LoadingOverlay visible={isLoading} message="Gerando relatório..." />
      <SuccessMessage
        visible={showSuccess}
        message={successMessage}
        onHide={() => setShowSuccess(false)}
      />
    </ScreenContainer>
  );
}