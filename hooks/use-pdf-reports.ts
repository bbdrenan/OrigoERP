import { useState, useCallback } from 'react';

interface ReportData {
  title: string;
  date: string;
  period: string;
  data: Record<string, any>;
}

interface GeneratedReport {
  id: string;
  name: string;
  type: 'dre' | 'cashflow' | 'profitability' | 'sales' | 'inventory';
  generatedAt: string;
  fileSize: number;
  url?: string;
}

export function usePdfReports() {
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateDREReport = useCallback(async (period: string) => {
    setIsGenerating(true);
    try {
      const report: GeneratedReport = {
        id: `report_${Date.now()}`,
        name: `DRE - ${period}`,
        type: 'dre',
        generatedAt: new Date().toISOString(),
        fileSize: Math.random() * 500 + 100, // 100-600 KB
        url: `file://reports/dre_${period}.pdf`,
      };

      setReports([...reports, report]);
      return report;
    } finally {
      setIsGenerating(false);
    }
  }, [reports]);

  const generateCashflowReport = useCallback(async (period: string) => {
    setIsGenerating(true);
    try {
      const report: GeneratedReport = {
        id: `report_${Date.now()}`,
        name: `Fluxo de Caixa - ${period}`,
        type: 'cashflow',
        generatedAt: new Date().toISOString(),
        fileSize: Math.random() * 500 + 100,
        url: `file://reports/cashflow_${period}.pdf`,
      };

      setReports([...reports, report]);
      return report;
    } finally {
      setIsGenerating(false);
    }
  }, [reports]);

  const generateProfitabilityReport = useCallback(async (period: string) => {
    setIsGenerating(true);
    try {
      const report: GeneratedReport = {
        id: `report_${Date.now()}`,
        name: `Rentabilidade - ${period}`,
        type: 'profitability',
        generatedAt: new Date().toISOString(),
        fileSize: Math.random() * 500 + 100,
        url: `file://reports/profitability_${period}.pdf`,
      };

      setReports([...reports, report]);
      return report;
    } finally {
      setIsGenerating(false);
    }
  }, [reports]);

  const generateSalesReport = useCallback(async (period: string) => {
    setIsGenerating(true);
    try {
      const report: GeneratedReport = {
        id: `report_${Date.now()}`,
        name: `Vendas - ${period}`,
        type: 'sales',
        generatedAt: new Date().toISOString(),
        fileSize: Math.random() * 500 + 100,
        url: `file://reports/sales_${period}.pdf`,
      };

      setReports([...reports, report]);
      return report;
    } finally {
      setIsGenerating(false);
    }
  }, [reports]);

  const generateInventoryReport = useCallback(async (period: string) => {
    setIsGenerating(true);
    try {
      const report: GeneratedReport = {
        id: `report_${Date.now()}`,
        name: `Estoque - ${period}`,
        type: 'inventory',
        generatedAt: new Date().toISOString(),
        fileSize: Math.random() * 500 + 100,
        url: `file://reports/inventory_${period}.pdf`,
      };

      setReports([...reports, report]);
      return report;
    } finally {
      setIsGenerating(false);
    }
  }, [reports]);

  const downloadReport = useCallback((reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (report && report.url) {
      // Simular download
      return {
        success: true,
        message: `Relatório ${report.name} baixado com sucesso!`,
        url: report.url,
      };
    }
    return { success: false, message: 'Relatório não encontrado' };
  }, [reports]);

  const shareReport = useCallback((reportId: string, method: 'email' | 'whatsapp') => {
    const report = reports.find(r => r.id === reportId);
    if (report) {
      return {
        success: true,
        message: `Relatório ${report.name} compartilhado via ${method}!`,
      };
    }
    return { success: false, message: 'Relatório não encontrado' };
  }, [reports]);

  const deleteReport = useCallback((reportId: string) => {
    setReports(reports.filter(r => r.id !== reportId));
  }, [reports]);

  const getReportsByType = useCallback((type: string) => {
    return reports.filter(r => r.type === type);
  }, [reports]);

  const getRecentReports = useCallback((limit: number = 5) => {
    return reports.slice(-limit).reverse();
  }, [reports]);

  const getReportStats = useCallback(() => {
    return {
      totalReports: reports.length,
      totalSize: reports.reduce((sum, r) => sum + r.fileSize, 0),
      byType: {
        dre: reports.filter(r => r.type === 'dre').length,
        cashflow: reports.filter(r => r.type === 'cashflow').length,
        profitability: reports.filter(r => r.type === 'profitability').length,
        sales: reports.filter(r => r.type === 'sales').length,
        inventory: reports.filter(r => r.type === 'inventory').length,
      },
    };
  }, [reports]);

  return {
    reports,
    isGenerating,
    generateDREReport,
    generateCashflowReport,
    generateProfitabilityReport,
    generateSalesReport,
    generateInventoryReport,
    downloadReport,
    shareReport,
    deleteReport,
    getReportsByType,
    getRecentReports,
    getReportStats,
  };
}
