import { useMemo } from 'react';
import { useBusiness } from '@/lib/business-context';
import { FinancialIndicators, HealthStatus } from '@/shared/types';

export function useFinancialIndicators(): FinancialIndicators & { status: Record<string, HealthStatus> } {
  const { state } = useBusiness();

  return useMemo(() => {
    const { products, sales } = state;

    // Calcular receita total e custo total
    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;

    sales.forEach((sale) => {
      totalRevenue += sale.total;
      totalCost += sale.totalCost;
      totalProfit += sale.totalProfit;
    });

    // Calcular margem de lucro (evitar NaN)
    const profitMargin = totalRevenue > 0 ? Math.max(0, (totalProfit / totalRevenue) * 100) : 0;

    // Calcular ticket médio (evitar divisão por zero)
    const averageTicket = sales.length > 0 ? Math.max(0, totalRevenue / sales.length) : 0;

    // Calcular custos fixos (estimado como 30% dos custos totais)
    const fixedCosts = totalCost * 0.3;
    const variableCosts = totalCost * 0.7;
    
    // Calcular ponto de equilíbrio (custos fixos / margem de contribuição unitária)
    // Margem de contribuição = (Receita - Custos Variáveis) / Receita
    const contributionMargin = totalRevenue > 0 ? (totalRevenue - variableCosts) / totalRevenue : 0;
    const breakEvenPoint = contributionMargin > 0 ? Math.max(0, fixedCosts / contributionMargin) : 0;

    // Calcular giro de estoque (dias)
    let totalStockValue = 0;
    let totalStockCost = 0;
    products.forEach((product) => {
      totalStockValue += product.currentStock * product.salePrice;
      totalStockCost += product.currentStock * product.costPrice;
    });

    const stockTurnover =
      totalStockCost > 0 && totalCost > 0 ? Math.round((totalStockCost / totalCost) * 30) : 0;

    // Determinar status dos indicadores
    const status = {
      profitMargin: profitMargin >= 30 ? HealthStatus.GOOD : profitMargin >= 15 ? HealthStatus.WARNING : HealthStatus.CRITICAL,
      averageTicket: averageTicket > 0 ? HealthStatus.GOOD : HealthStatus.CRITICAL,
      breakEvenPoint: breakEvenPoint > 0 ? HealthStatus.GOOD : HealthStatus.CRITICAL,
      stockTurnover: stockTurnover > 0 && stockTurnover <= 30 ? HealthStatus.GOOD : stockTurnover > 30 ? HealthStatus.WARNING : HealthStatus.CRITICAL,
    };

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin,
      averageTicket,
      breakEvenPoint,
      stockTurnover,
      productCount: products.length,
      saleCount: sales.length,
      customerCount: state.customers.length,
      status,
    };
  }, [state.products, state.sales, state.customers]);
}
