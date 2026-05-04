import { useMemo } from 'react';
import { Sale } from '@/shared/types';

export interface CashFlowDay {
  date: Date;
  dayOfWeek: string;
  inflow: number; // entradas
  outflow: number; // saídas
  balance: number; // saldo
  status: 'critical' | 'warning' | 'good';
}

export interface CashFlowProjection {
  currentBalance: number;
  projectionDays: CashFlowDay[];
  minBalance: number;
  maxBalance: number;
  averageDailyInflow: number;
  averageDailyOutflow: number;
  riskDays: Date[];
  healthStatus: 'critical' | 'warning' | 'good';
}

export function useCashFlow(sales: Sale[], initialBalance: number = 0) {
  const projection = useMemo(() => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Calcular fluxo dos últimos 30 dias para média
    const thirtyDaysAgo = new Date(startOfDay);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSales = sales.filter(
      (sale) => new Date(sale.createdAt) >= thirtyDaysAgo
    );

    // Agrupar vendas por dia
    const salesByDay: Record<string, number> = {};
    recentSales.forEach((sale) => {
      const saleDate = new Date(sale.createdAt);
      const dateKey = `${saleDate.getFullYear()}-${saleDate.getMonth()}-${saleDate.getDate()}`;
      salesByDay[dateKey] = (salesByDay[dateKey] || 0) + sale.total;
    });

    // Calcular médias (evitar divisão por zero)
    const daysWithSales = Math.max(1, Object.keys(salesByDay).length);
    const totalInflow = Math.max(0, Object.values(salesByDay).reduce((sum, val) => sum + val, 0));
    const averageDailyInflow = Math.max(0, totalInflow / 30);
    
    // Estimar custos diários (assumir 40% da receita, mínimo 0)
    const averageDailyOutflow = Math.max(0, averageDailyInflow * 0.4);

    // Gerar projeção para os próximos 30 dias
    const projectionDays: CashFlowDay[] = [];
    let currentBalance = initialBalance;

    // Adicionar hoje
    const todaySales = salesByDay[`${startOfDay.getFullYear()}-${startOfDay.getMonth()}-${startOfDay.getDate()}`] || 0;
    const todayOutflow = averageDailyOutflow;
    currentBalance += todaySales - todayOutflow;

    for (let i = 0; i <= 30; i++) {
      const date = new Date(startOfDay);
      date.setDate(date.getDate() + i);

      // Simular entradas (vendas)
      const dayOfWeek = date.toLocaleDateString('pt-BR', { weekday: 'short' });
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const inflow = isWeekend ? averageDailyInflow * 0.6 : averageDailyInflow;

      // Simular saídas (custos)
      const outflow = averageDailyOutflow;

      // Calcular saldo
      const dayBalance = currentBalance + inflow - outflow;
      currentBalance = dayBalance;

      // Determinar status (evitar comparação com NaN)
      let status: 'critical' | 'warning' | 'good' = 'good';
      if (!isFinite(dayBalance) || dayBalance < 0) {
        status = 'critical';
      } else if (averageDailyOutflow > 0 && dayBalance < averageDailyOutflow * 3) {
        status = 'warning';
      }

      projectionDays.push({
        date,
        dayOfWeek,
        inflow,
        outflow,
        balance: dayBalance,
        status,
      });
    }

    // Encontrar dias de risco (saldo negativo)
    const riskDays = projectionDays
      .filter((day) => day.balance < 0)
      .map((day) => day.date);

    // Encontrar min e max
    const balances = projectionDays.map((day) => day.balance);
    const minBalance = Math.min(...balances);
    const maxBalance = Math.max(...balances);

    // Determinar saúde geral
    let healthStatus: 'critical' | 'warning' | 'good' = 'good';
    if (riskDays.length > 0) {
      healthStatus = 'critical';
    } else if (projectionDays.some((day) => day.status === 'warning')) {
      healthStatus = 'warning';
    }

    return {
      currentBalance: projectionDays[0]?.balance || initialBalance,
      projectionDays,
      minBalance,
      maxBalance,
      averageDailyInflow,
      averageDailyOutflow,
      riskDays,
      healthStatus,
    };
  }, [sales, initialBalance]);

  return projection;
}
