import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  type: 'recommendation' | 'alert' | 'opportunity' | 'warning';
  confidence: number; // 0-100
  impact: 'high' | 'medium' | 'low';
  actionItems: string[];
}

export interface PredictiveAnalysis {
  metric: string;
  current: number;
  predicted: number;
  trend: 'up' | 'down' | 'stable';
  confidence: number;
  timeframe: string;
}

export interface AIReport {
  id: string;
  title: string;
  generatedAt: Date;
  insights: AIInsight[];
  predictions: PredictiveAnalysis[];
  summary: string;
  recommendations: string[];
}

export interface AIStatus {
  isAnalyzing: boolean;
  error: string | null;
  lastAnalysisTime: Date | null;
  reportsGenerated: number;
}

export function useAIReports() {
  const [status, setStatus] = useState<AIStatus>({
    isAnalyzing: false,
    error: null,
    lastAnalysisTime: null,
    reportsGenerated: 0,
  });

  const [reports, setReports] = useState<AIReport[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);

  // Gerar relatório com IA
  const generateReport = useCallback(async (reportType: 'sales' | 'inventory' | 'financial' | 'customer') => {
    try {
      setStatus((prev) => ({
        ...prev,
        isAnalyzing: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ reportType }),
      });

      if (!response.ok) {
        throw new Error('Erro ao gerar relatório');
      }

      const result = await response.json();

      const newReport: AIReport = {
        id: result.reportId,
        title: result.title,
        generatedAt: new Date(),
        insights: result.insights || [],
        predictions: result.predictions || [],
        summary: result.summary,
        recommendations: result.recommendations || [],
      };

      setReports((prev) => [newReport, ...prev]);
      setStatus((prev) => ({
        ...prev,
        isAnalyzing: false,
        lastAnalysisTime: new Date(),
        reportsGenerated: prev.reportsGenerated + 1,
      }));

      return newReport;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao gerar relatório';
      setStatus((prev) => ({
        ...prev,
        isAnalyzing: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Analisar tendências
  const analyzeTrends = useCallback(async (timeframe: '7days' | '30days' | '90days' | '1year') => {
    try {
      setStatus((prev) => ({
        ...prev,
        isAnalyzing: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/analyze-trends', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ timeframe }),
      });

      if (!response.ok) {
        throw new Error('Erro ao analisar tendências');
      }

      const result = await response.json();

      setStatus((prev) => ({
        ...prev,
        isAnalyzing: false,
        lastAnalysisTime: new Date(),
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao analisar tendências';
      setStatus((prev) => ({
        ...prev,
        isAnalyzing: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Prever vendas
  const predictSales = useCallback(async (days: number = 30) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/predict-sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ days }),
      });

      if (!response.ok) {
        throw new Error('Erro ao prever vendas');
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Erro ao prever vendas:', error);
      throw error;
    }
  }, []);

  // Identificar produtos com melhor performance
  const identifyTopProducts = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/top-products', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao identificar produtos');
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Erro ao identificar produtos:', error);
      throw error;
    }
  }, []);

  // Recomendar ações
  const getRecommendations = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/recommendations', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao obter recomendações');
      }

      const result = await response.json();

      const newInsights: AIInsight[] = result.recommendations.map((rec: any, index: number) => ({
        id: `insight-${index}`,
        title: rec.title,
        description: rec.description,
        type: rec.type,
        confidence: rec.confidence,
        impact: rec.impact,
        actionItems: rec.actionItems || [],
      }));

      setInsights(newInsights);

      return newInsights;
    } catch (error) {
      console.error('Erro ao obter recomendações:', error);
      throw error;
    }
  }, []);

  // Analisar sazonalidade
  const analyzeSeasonal = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/seasonal-analysis', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao analisar sazonalidade');
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Erro ao analisar sazonalidade:', error);
      throw error;
    }
  }, []);

  // Detectar anomalias
  const detectAnomalies = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/ai/detect-anomalies', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao detectar anomalias');
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Erro ao detectar anomalias:', error);
      throw error;
    }
  }, []);

  // Exportar relatório
  const exportReport = useCallback(async (reportId: string, format: 'pdf' | 'excel' | 'json') => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch(`/api/ai/export-report/${reportId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ format }),
      });

      if (!response.ok) {
        throw new Error('Erro ao exportar relatório');
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      throw error;
    }
  }, []);

  return {
    status,
    reports,
    insights,
    generateReport,
    analyzeTrends,
    predictSales,
    identifyTopProducts,
    getRecommendations,
    analyzeSeasonal,
    detectAnomalies,
    exportReport,
  };
}
