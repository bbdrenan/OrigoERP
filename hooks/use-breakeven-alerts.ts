import { useMemo } from 'react';
import { useBusiness } from '@/lib/business-context';
import { useFinancialIndicators } from './use-financial-indicators';

export interface BreakEvenAlert {
  level: 'critical' | 'warning' | 'safe';
  percentage: number; // % do PE já atingido
  message: string;
  recommendation: string;
  color: string;
}

export function useBreakEvenAlerts(): BreakEvenAlert {
  const { state } = useBusiness();
  const indicators = useFinancialIndicators();

  return useMemo(() => {
    const { sales } = state;
    const breakEvenPoint = indicators.breakEvenPoint;

    // Calcular receita do mês atual
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthSales = sales.filter(
      (sale) => new Date(sale.createdAt) >= currentMonthStart
    );

    const currentMonthRevenue = currentMonthSales.reduce((sum, sale) => sum + sale.total, 0);

    // Calcular % do PE atingido
    const pePercentage =
      breakEvenPoint > 0 ? (currentMonthRevenue / breakEvenPoint) * 100 : 0;

    // Determinar nível de alerta
    if (pePercentage >= 100) {
      return {
        level: 'safe',
        percentage: 100,
        message: '✅ Ponto de Equilíbrio Atingido!',
        recommendation: 'Parabéns! Você já cobriu todos os custos fixos este mês. Qualquer venda adicional é lucro puro.',
        color: '#22C55E', // Verde
      };
    } else if (pePercentage >= 90) {
      return {
        level: 'warning',
        percentage: pePercentage,
        message: '⚠️ Muito Perto do PE',
        recommendation: `Faltam apenas ${formatCurrency(breakEvenPoint - currentMonthRevenue)} para atingir o Ponto de Equilíbrio. Intensifique as vendas!`,
        color: '#F59E0B', // Âmbar
      };
    } else if (pePercentage >= 80) {
      return {
        level: 'warning',
        percentage: pePercentage,
        message: '⚠️ Aproximando do PE',
        recommendation: `Você já atingiu ${pePercentage.toFixed(0)}% do Ponto de Equilíbrio. Continue o ritmo!`,
        color: '#F59E0B', // Âmbar
      };
    } else {
      return {
        level: 'critical',
        percentage: pePercentage,
        message: '🔴 Longe do PE',
        recommendation: `Você atingiu apenas ${pePercentage.toFixed(0)}% do Ponto de Equilíbrio. Aumente as vendas ou reduza custos fixos.`,
        color: '#EF4444', // Vermelho
      };
    }
  }, [state.sales, indicators.breakEvenPoint]);
}

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
