import { useState, useCallback, useEffect } from 'react';

interface KPI {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
  target?: number;
  icon: string;
  color: string;
}

interface ChartData {
  label: string;
  value: number;
  date: string;
}

export function useKpiDashboard() {
  const [kpis, setKpis] = useState<KPI[]>([
    {
      id: 'revenue',
      name: 'Receita Total',
      value: 45000,
      unit: 'R$',
      trend: 'up',
      trendPercent: 12.5,
      target: 50000,
      icon: '💰',
      color: '#10b981',
    },
    {
      id: 'profit',
      name: 'Lucro Líquido',
      value: 12500,
      unit: 'R$',
      trend: 'up',
      trendPercent: 8.3,
      target: 15000,
      icon: '📈',
      color: '#3b82f6',
    },
    {
      id: 'roi',
      name: 'ROI',
      value: 28,
      unit: '%',
      trend: 'stable',
      trendPercent: 0,
      target: 30,
      icon: '🎯',
      color: '#f59e0b',
    },
    {
      id: 'avgTicket',
      name: 'Ticket Médio',
      value: 250,
      unit: 'R$',
      trend: 'up',
      trendPercent: 5.2,
      target: 300,
      icon: '🛒',
      color: '#8b5cf6',
    },
    {
      id: 'churn',
      name: 'Churn de Clientes',
      value: 5,
      unit: '%',
      trend: 'down',
      trendPercent: -2.1,
      target: 3,
      icon: '📉',
      color: '#ef4444',
    },
    {
      id: 'inventory',
      name: 'Giro de Estoque',
      value: 8.5,
      unit: 'x/mês',
      trend: 'up',
      trendPercent: 3.7,
      target: 10,
      icon: '📦',
      color: '#06b6d4',
    },
  ]);

  const [chartData, setChartData] = useState<ChartData[]>([
    { label: 'Seg', value: 3500, date: '2026-05-01' },
    { label: 'Ter', value: 4200, date: '2026-05-02' },
    { label: 'Qua', value: 3800, date: '2026-05-03' },
    { label: 'Qui', value: 5100, date: '2026-05-04' },
    { label: 'Sex', value: 6200, date: '2026-05-05' },
    { label: 'Sab', value: 7500, date: '2026-05-06' },
    { label: 'Dom', value: 5100, date: '2026-05-07' },
  ]);

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');

  const updateKPI = useCallback((kpiId: string, newValue: number) => {
    setKpis(kpis.map(kpi => {
      if (kpi.id === kpiId) {
        const oldValue = kpi.value;
        const change = ((newValue - oldValue) / oldValue) * 100;
        return {
          ...kpi,
          value: newValue,
          trend: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
          trendPercent: Math.abs(change),
        };
      }
      return kpi;
    }));
  }, [kpis]);

  const getKPIProgress = useCallback((kpiId: string): number => {
    const kpi = kpis.find(k => k.id === kpiId);
    if (!kpi || !kpi.target) return 0;
    return (kpi.value / kpi.target) * 100;
  }, [kpis]);

  const getTopKPIs = useCallback((count: number = 3): KPI[] => {
    return kpis
      .filter(kpi => kpi.trend === 'up')
      .sort((a, b) => b.trendPercent - a.trendPercent)
      .slice(0, count);
  }, [kpis]);

  const getBottomKPIs = useCallback((count: number = 3): KPI[] => {
    return kpis
      .filter(kpi => kpi.trend === 'down')
      .sort((a, b) => a.trendPercent - b.trendPercent)
      .slice(0, count);
  }, [kpis]);

  const getTotalRevenue = useCallback((): number => {
    return chartData.reduce((sum, data) => sum + data.value, 0);
  }, [chartData]);

  const getAverageValue = useCallback((): number => {
    if (chartData.length === 0) return 0;
    return getTotalRevenue() / chartData.length;
  }, [chartData]);

  const getMaxValue = useCallback((): number => {
    return Math.max(...chartData.map(d => d.value));
  }, [chartData]);

  const getMinValue = useCallback((): number => {
    return Math.min(...chartData.map(d => d.value));
  }, [chartData]);

  const changePeriod = useCallback((newPeriod: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
    setPeriod(newPeriod);
    
    // Simular mudança de dados baseado no período
    if (newPeriod === 'weekly') {
      setChartData([
        { label: 'Sem 1', value: 25000, date: '2026-04-28' },
        { label: 'Sem 2', value: 32000, date: '2026-05-05' },
        { label: 'Sem 3', value: 28000, date: '2026-05-12' },
        { label: 'Sem 4', value: 35000, date: '2026-05-19' },
      ]);
    } else if (newPeriod === 'monthly') {
      setChartData([
        { label: 'Jan', value: 120000, date: '2026-01-31' },
        { label: 'Fev', value: 135000, date: '2026-02-28' },
        { label: 'Mar', value: 142000, date: '2026-03-31' },
        { label: 'Abr', value: 155000, date: '2026-04-30' },
        { label: 'Mai', value: 168000, date: '2026-05-31' },
      ]);
    } else if (newPeriod === 'yearly') {
      setChartData([
        { label: '2022', value: 1200000, date: '2022-12-31' },
        { label: '2023', value: 1450000, date: '2023-12-31' },
        { label: '2024', value: 1680000, date: '2024-12-31' },
        { label: '2025', value: 1950000, date: '2025-12-31' },
        { label: '2026', value: 2100000, date: '2026-12-31' },
      ]);
    }
  }, []);

  const getKPIByCategory = useCallback((category: 'financial' | 'sales' | 'inventory'): KPI[] => {
    const categoryMap: { [key: string]: string[] } = {
      financial: ['revenue', 'profit', 'roi'],
      sales: ['avgTicket', 'churn'],
      inventory: ['inventory'],
    };

    return kpis.filter(kpi => categoryMap[category].includes(kpi.id));
  }, [kpis]);

  return {
    kpis,
    chartData,
    period,
    updateKPI,
    getKPIProgress,
    getTopKPIs,
    getBottomKPIs,
    getTotalRevenue,
    getAverageValue,
    getMaxValue,
    getMinValue,
    changePeriod,
    getKPIByCategory,
  };
}
