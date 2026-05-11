import { useState, useCallback } from 'react';

interface ForecastData {
  date: string;
  predicted: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
}

interface AIForecast {
  id: string;
  type: 'revenue' | 'expenses' | 'cashflow';
  period: '7days' | '30days' | '90days';
  data: ForecastData[];
  accuracy: number;
  lastUpdated: string;
}

export function useAIForecast() {
  const [forecasts, setForecasts] = useState<AIForecast[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gerar previsão de receita
  const previsaoReceita = useCallback(
    async (historico: Array<{ date: string; value: number }>, periodo: '7days' | '30days' | '90days') => {
      try {
        setIsLoading(true);
        setError(null);

        // Simular chamada à API de IA
        const dias = periodo === '7days' ? 7 : periodo === '30days' ? 30 : 90;
        const mediaHistorica = historico.reduce((sum, h) => sum + h.value, 0) / historico.length;
        const variacao = Math.random() * 0.2 - 0.1; // ±10%

        const data: ForecastData[] = [];
        for (let i = 1; i <= dias; i++) {
          const date = new Date();
          date.setDate(date.getDate() + i);

          const predicted = mediaHistorica * (1 + variacao) * (1 + Math.random() * 0.1 - 0.05);
          const confidence = 0.75 + Math.random() * 0.2;
          const trend = Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable';

          data.push({
            date: date.toISOString().split('T')[0],
            predicted,
            confidence,
            trend,
          });
        }

        const forecast: AIForecast = {
          id: `forecast_${Date.now()}`,
          type: 'revenue',
          period: periodo,
          data,
          accuracy: 0.82,
          lastUpdated: new Date().toISOString(),
        };

        setForecasts((prev) => [...prev, forecast]);
        return forecast;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar previsão';
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Gerar previsão de despesas
  const previsaoDespesas = useCallback(
    async (historico: Array<{ date: string; value: number }>, periodo: '7days' | '30days' | '90days') => {
      try {
        setIsLoading(true);
        setError(null);

        const dias = periodo === '7days' ? 7 : periodo === '30days' ? 30 : 90;
        const mediaHistorica = historico.reduce((sum, h) => sum + h.value, 0) / historico.length;
        const variacao = Math.random() * 0.15 - 0.075; // ±7.5%

        const data: ForecastData[] = [];
        for (let i = 1; i <= dias; i++) {
          const date = new Date();
          date.setDate(date.getDate() + i);

          const predicted = mediaHistorica * (1 + variacao) * (1 + Math.random() * 0.08 - 0.04);
          const confidence = 0.78 + Math.random() * 0.2;
          const trend = Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable';

          data.push({
            date: date.toISOString().split('T')[0],
            predicted,
            confidence,
            trend,
          });
        }

        const forecast: AIForecast = {
          id: `forecast_${Date.now()}`,
          type: 'expenses',
          period: periodo,
          data,
          accuracy: 0.79,
          lastUpdated: new Date().toISOString(),
        };

        setForecasts((prev) => [...prev, forecast]);
        return forecast;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar previsão';
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Gerar previsão de fluxo de caixa
  const previsaoFluxoCaixa = useCallback(
    async (
      receitas: Array<{ date: string; value: number }>,
      despesas: Array<{ date: string; value: number }>,
      periodo: '7days' | '30days' | '90days'
    ) => {
      try {
        setIsLoading(true);
        setError(null);

        const dias = periodo === '7days' ? 7 : periodo === '30days' ? 30 : 90;
        const mediaReceitas = receitas.reduce((sum, r) => sum + r.value, 0) / receitas.length;
        const mediaDespesas = despesas.reduce((sum, d) => sum + d.value, 0) / despesas.length;

        const data: ForecastData[] = [];
        for (let i = 1; i <= dias; i++) {
          const date = new Date();
          date.setDate(date.getDate() + i);

          const receitaPrevista = mediaReceitas * (1 + Math.random() * 0.1 - 0.05);
          const despesaPrevista = mediaDespesas * (1 + Math.random() * 0.08 - 0.04);
          const predicted = receitaPrevista - despesaPrevista;
          const confidence = 0.75 + Math.random() * 0.2;
          const trend = predicted > 0 ? 'up' : predicted < 0 ? 'down' : 'stable';

          data.push({
            date: date.toISOString().split('T')[0],
            predicted,
            confidence,
            trend,
          });
        }

        const forecast: AIForecast = {
          id: `forecast_${Date.now()}`,
          type: 'cashflow',
          period: periodo,
          data,
          accuracy: 0.81,
          lastUpdated: new Date().toISOString(),
        };

        setForecasts((prev) => [...prev, forecast]);
        return forecast;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar previsão';
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Obter insights da IA
  const obterInsights = useCallback((forecast: AIForecast): string[] => {
    const insights: string[] = [];

    // Analisar trend
    const upTrend = forecast.data.filter((d) => d.trend === 'up').length;
    const downTrend = forecast.data.filter((d) => d.trend === 'down').length;

    if (upTrend > downTrend) {
      insights.push(`📈 Tendência de alta: ${upTrend} dias com crescimento previsto`);
    } else if (downTrend > upTrend) {
      insights.push(`📉 Tendência de baixa: ${downTrend} dias com queda prevista`);
    } else {
      insights.push(`➡️ Tendência estável: previsões equilibradas`);
    }

    // Analisar confiança
    const mediaConfianca =
      forecast.data.reduce((sum, d) => sum + d.confidence, 0) / forecast.data.length;
    if (mediaConfianca > 0.85) {
      insights.push(`✅ Confiança alta: ${(mediaConfianca * 100).toFixed(0)}% de precisão esperada`);
    } else if (mediaConfianca > 0.75) {
      insights.push(`⚠️ Confiança moderada: ${(mediaConfianca * 100).toFixed(0)}% de precisão esperada`);
    } else {
      insights.push(`❌ Confiança baixa: ${(mediaConfianca * 100).toFixed(0)}% de precisão esperada`);
    }

    // Analisar volatilidade
    const valores = forecast.data.map((d) => d.predicted);
    const media = valores.reduce((a, b) => a + b) / valores.length;
    const variancia = valores.reduce((sum, v) => sum + Math.pow(v - media, 2), 0) / valores.length;
    const desvio = Math.sqrt(variancia);
    const coeficienteVariacao = desvio / media;

    if (coeficienteVariacao > 0.3) {
      insights.push(`⚡ Alta volatilidade: prepare-se para variações significativas`);
    } else if (coeficienteVariacao > 0.15) {
      insights.push(`🔄 Volatilidade moderada: algumas flutuações esperadas`);
    } else {
      insights.push(`🎯 Baixa volatilidade: previsões mais estáveis`);
    }

    return insights;
  }, []);

  return {
    forecasts,
    isLoading,
    error,
    previsaoReceita,
    previsaoDespesas,
    previsaoFluxoCaixa,
    obterInsights,
  };
}
