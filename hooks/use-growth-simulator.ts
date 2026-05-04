import { useMemo } from 'react';
import { Sale, Product } from '@/shared/types';

export interface GrowthScenario {
  name: string;
  description: string;
  revenueGrowth: number; // percentual
  costReduction: number; // percentual
  newProducts: number;
  priceIncrease: number; // percentual
}

export interface ProjectedMetrics {
  month: number;
  revenue: number;
  costs: number;
  profit: number;
  margin: number;
  averageTicket: number;
  estimatedSales: number;
}

export interface GrowthProjection {
  scenario: GrowthScenario;
  currentMetrics: {
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
    profitMargin: number;
    averageTicket: number;
    monthlySales: number;
  };
  projections: ProjectedMetrics[];
  totalProjectedProfit: number;
  profitIncrease: number;
  profitIncreasePercent: number;
}

export function useGrowthSimulator(sales: Sale[], products: Product[]) {
  const currentMetrics = useMemo(() => {
    if (sales.length === 0) {
      return {
        monthlyRevenue: 0,
        monthlyCosts: 0,
        monthlyProfit: 0,
        profitMargin: 0,
        averageTicket: 0,
        monthlySales: 0,
      };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthlySales = sales.filter(
      (sale) => new Date(sale.createdAt) >= startOfMonth
    );

    const monthlyRevenue = monthlySales.reduce((sum, s) => sum + s.total, 0);
    const monthlyCosts = monthlySales.reduce((sum, s) => sum + s.totalCost, 0);
    const monthlyProfit = monthlySales.reduce((sum, s) => sum + s.totalProfit, 0);
    const profitMargin = monthlyRevenue > 0 ? (monthlyProfit / monthlyRevenue) * 100 : 0;
    const averageTicket = monthlySales.length > 0 ? monthlyRevenue / monthlySales.length : 0;

    return {
      monthlyRevenue,
      monthlyCosts,
      monthlyProfit,
      profitMargin,
      averageTicket,
      monthlySales: monthlySales.length,
    };
  }, [sales]);

  const scenarios: GrowthScenario[] = [
    {
      name: 'Conservador',
      description: 'Crescimento lento e seguro',
      revenueGrowth: 10,
      costReduction: 2,
      newProducts: 0,
      priceIncrease: 0,
    },
    {
      name: 'Moderado',
      description: 'Crescimento equilibrado',
      revenueGrowth: 20,
      costReduction: 5,
      newProducts: 1,
      priceIncrease: 5,
    },
    {
      name: 'Agressivo',
      description: 'Crescimento acelerado',
      revenueGrowth: 35,
      costReduction: 10,
      newProducts: 2,
      priceIncrease: 10,
    },
    {
      name: 'Otimista',
      description: 'Melhor cenário possível',
      revenueGrowth: 50,
      costReduction: 15,
      newProducts: 3,
      priceIncrease: 15,
    },
  ];

  const projectGrowth = (scenario: GrowthScenario, months: number = 12): GrowthProjection => {
    const projections: ProjectedMetrics[] = [];
    let currentRevenue = currentMetrics.monthlyRevenue;
    let currentCosts = currentMetrics.monthlyCosts;
    let currentSales = currentMetrics.monthlySales;

    for (let month = 1; month <= months; month++) {
      // Aplicar crescimento de receita
      currentRevenue = currentRevenue * (1 + scenario.revenueGrowth / 100);

      // Aplicar redução de custos
      currentCosts = currentCosts * (1 - scenario.costReduction / 100);

      // Aplicar aumento de preço
      const priceImpact = scenario.priceIncrease / 100;
      currentRevenue = currentRevenue * (1 + priceImpact);

      // Estimar número de vendas
      const baseTicket = currentMetrics.averageTicket * (1 + priceImpact);
      currentSales = Math.round(currentRevenue / (baseTicket || 1));

      const profit = currentRevenue - currentCosts;
      const margin = currentRevenue > 0 ? (profit / currentRevenue) * 100 : 0;
      const averageTicket = currentSales > 0 ? currentRevenue / currentSales : 0;

      projections.push({
        month,
        revenue: currentRevenue,
        costs: currentCosts,
        profit,
        margin,
        averageTicket,
        estimatedSales: currentSales,
      });
    }

    const totalProjectedProfit = projections.reduce((sum, p) => sum + p.profit, 0);
    const currentTotalProfit = currentMetrics.monthlyProfit * months;
    const profitIncrease = totalProjectedProfit - currentTotalProfit;
    const profitIncreasePercent = currentTotalProfit > 0 ? (profitIncrease / currentTotalProfit) * 100 : 0;

    return {
      scenario,
      currentMetrics,
      projections,
      totalProjectedProfit,
      profitIncrease,
      profitIncreasePercent,
    };
  };

  return {
    currentMetrics,
    scenarios,
    projectGrowth,
  };
}
