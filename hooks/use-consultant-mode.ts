import { useState, useCallback } from 'react';

interface KPI {
  id: string;
  name: string;
  value: number;
  target: number;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
  insight: string;
}

interface Recommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  action: string;
  estimatedROI: number;
}

interface Forecast {
  id: string;
  metric: string;
  currentValue: number;
  forecastedValue: number;
  confidence: number;
  period: string;
  trend: 'up' | 'down' | 'stable';
}

export function useConsultantMode() {
  const [kpis, setKpis] = useState<KPI[]>([
    {
      id: 'kpi_1',
      name: 'Receita Mensal',
      value: 45000,
      target: 50000,
      trend: 'up',
      trendPercent: 8.5,
      insight: 'Crescimento de 8.5% em relação ao mês anterior',
    },
    {
      id: 'kpi_2',
      name: 'Margem de Lucro',
      value: 32,
      target: 35,
      trend: 'stable',
      trendPercent: 0,
      insight: 'Margem estável, mas abaixo da meta',
    },
    {
      id: 'kpi_3',
      name: 'Ticket Médio',
      value: 185,
      target: 200,
      trend: 'down',
      trendPercent: -5.2,
      insight: 'Queda de 5.2% - considere aumentar valor médio das vendas',
    },
    {
      id: 'kpi_4',
      name: 'Churn de Clientes',
      value: 8,
      target: 5,
      trend: 'up',
      trendPercent: 3.2,
      insight: 'Aumento de churn - revisar satisfação de clientes',
    },
    {
      id: 'kpi_5',
      name: 'Giro de Estoque',
      value: 4.2,
      target: 5,
      trend: 'stable',
      trendPercent: 0,
      insight: 'Estoque com rotação adequada',
    },
    {
      id: 'kpi_6',
      name: 'ROI',
      value: 28,
      target: 30,
      trend: 'up',
      trendPercent: 2.1,
      insight: 'ROI em crescimento - investimentos gerando retorno',
    },
  ]);

  const [recommendations, setRecommendations] = useState<Recommendation[]>([
    {
      id: 'rec_1',
      priority: 'critical',
      title: 'Aumentar Margem de Lucro',
      description: 'Sua margem está 3% abaixo da meta. Considere revisar custos ou aumentar preços.',
      impact: 'Potencial aumento de R$ 1.350/mês',
      action: 'Revisar estrutura de custos e precificação',
      estimatedROI: 15,
    },
    {
      id: 'rec_2',
      priority: 'high',
      title: 'Reduzir Churn de Clientes',
      description: 'Churn aumentou 3.2%. Implemente programa de retenção.',
      impact: 'Reter 2-3 clientes/mês = R$ 3.700-5.550/mês',
      action: 'Criar programa de fidelização e contato periódico',
      estimatedROI: 25,
    },
    {
      id: 'rec_3',
      priority: 'high',
      title: 'Aumentar Ticket Médio',
      description: 'Ticket caiu 5.2%. Implemente cross-selling e upselling.',
      impact: 'Aumento de R$ 9.25/venda = R$ 2.775/mês',
      action: 'Treinar equipe em técnicas de venda e criar combos de produtos',
      estimatedROI: 18,
    },
    {
      id: 'rec_4',
      priority: 'medium',
      title: 'Otimizar Estoque',
      description: 'Giro está bom, mas há oportunidade de melhoria.',
      impact: 'Reduzir capital imobilizado em 10%',
      action: 'Analisar produtos com baixa rotação',
      estimatedROI: 12,
    },
  ]);

  const [forecasts, setForecasts] = useState<Forecast[]>([
    {
      id: 'forecast_1',
      metric: 'Receita',
      currentValue: 45000,
      forecastedValue: 52000,
      confidence: 85,
      period: 'Próximo mês',
      trend: 'up',
    },
    {
      id: 'forecast_2',
      metric: 'Lucro',
      currentValue: 14400,
      forecastedValue: 16640,
      confidence: 78,
      period: 'Próximo mês',
      trend: 'up',
    },
    {
      id: 'forecast_3',
      metric: 'Churn',
      currentValue: 8,
      forecastedValue: 10,
      confidence: 72,
      period: 'Próximo mês',
      trend: 'up',
    },
  ]);

  const getKPIStatus = useCallback(() => {
    const onTarget = kpis.filter(k => k.value >= k.target).length;
    const belowTarget = kpis.filter(k => k.value < k.target).length;
    const avgTrend = kpis.reduce((sum, k) => sum + k.trendPercent, 0) / kpis.length;

    return {
      onTarget,
      belowTarget,
      total: kpis.length,
      avgTrend,
      health: avgTrend > 0 ? 'good' : avgTrend < -5 ? 'critical' : 'warning',
    };
  }, [kpis]);

  const getTopRecommendations = useCallback((limit: number = 5) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return recommendations
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
      .slice(0, limit);
  }, [recommendations]);

  const getActionItems = useCallback(() => {
    return recommendations
      .filter(r => r.priority === 'critical' || r.priority === 'high')
      .map(r => ({
        id: r.id,
        title: r.title,
        action: r.action,
        roi: r.estimatedROI,
      }));
  }, [recommendations]);

  const getForecastAccuracy = useCallback(() => {
    const avgConfidence = forecasts.reduce((sum, f) => sum + f.confidence, 0) / forecasts.length;
    return Math.round(avgConfidence);
  }, [forecasts]);

  const getExecutiveSummary = useCallback(() => {
    const status = getKPIStatus();
    const topRecs = getTopRecommendations(3);
    const accuracy = getForecastAccuracy();

    return {
      title: 'Resumo Executivo',
      health: status.health,
      kpiStatus: `${status.onTarget}/${status.total} KPIs na meta`,
      trend: status.avgTrend > 0 ? 'Crescimento' : 'Queda',
      trendPercent: status.avgTrend,
      recommendations: topRecs.length,
      forecastAccuracy: accuracy,
      nextActions: getActionItems().slice(0, 3),
    };
  }, [getKPIStatus, getTopRecommendations, getForecastAccuracy, getActionItems]);

  const generateInsight = useCallback((kpiId: string) => {
    const kpi = kpis.find(k => k.id === kpiId);
    if (!kpi) return null;

    const variance = ((kpi.value - kpi.target) / kpi.target) * 100;
    let insight = '';

    if (variance > 10) {
      insight = `Excelente! ${kpi.name} está ${Math.round(variance)}% acima da meta.`;
    } else if (variance > 0) {
      insight = `${kpi.name} está na meta, mas com margem pequena.`;
    } else if (variance > -10) {
      insight = `${kpi.name} está ${Math.round(Math.abs(variance))}% abaixo da meta. Ação recomendada.`;
    } else {
      insight = `Crítico! ${kpi.name} está ${Math.round(Math.abs(variance))}% abaixo da meta.`;
    }

    return {
      kpiId,
      insight,
      variance,
      recommendation: kpi.trend === 'down' ? 'Investigar causa da queda' : 'Manter tendência',
    };
  }, [kpis]);

  return {
    kpis,
    recommendations,
    forecasts,
    getKPIStatus,
    getTopRecommendations,
    getActionItems,
    getForecastAccuracy,
    getExecutiveSummary,
    generateInsight,
  };
}
