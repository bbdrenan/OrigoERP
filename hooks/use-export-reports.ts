import { useBusiness } from '@/lib/business-context';
import { Alert } from 'react-native';

export function useExportReports(onLoadingChange?: (loading: boolean) => void, onSuccess?: (message: string) => void) {
  const { state } = useBusiness();

  const generateStockCSV = () => {
    const headers = ['ID', 'Nome', 'SKU', 'Categoria', 'Estoque Atual', 'Estoque Mínimo', 'Preço de Venda', 'Custo', 'Margem %'];
    const rows = state.products.map((p) => {
      const margin = ((p.salePrice - p.costPrice) / p.salePrice * 100).toFixed(1);
      return [
        p.id,
        `"${p.name}"`,
        p.sku,
        p.category,
        p.currentStock,
        p.minimumStock,
        p.salePrice.toFixed(2),
        p.costPrice.toFixed(2),
        margin,
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  };

  const generateFinancialCSV = () => {
    const headers = ['Data', 'Tipo', 'Descrição', 'Valor', 'Custo', 'Lucro', 'Margem %'];
    const rows = state.sales.map((sale) => {
      const margin = (sale.profitMargin * 100).toFixed(1);
      return [
        new Date(sale.createdAt).toLocaleDateString('pt-BR'),
        'Venda',
        `"${sale.items.length} item(ns)"`,
        sale.total.toFixed(2),
        sale.totalCost.toFixed(2),
        sale.totalProfit.toFixed(2),
        margin,
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  };

  const generateStockPDF = () => {
    // Gera conteúdo formatado para PDF
    let content = 'RELATÓRIO DE ESTOQUE\n';
    content += `Data: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}\n\n`;
    content += '='.repeat(80) + '\n\n';

    state.products.forEach((p) => {
      const margin = ((p.salePrice - p.costPrice) / p.salePrice * 100).toFixed(1);
      content += `Produto: ${p.name}\n`;
      content += `SKU: ${p.sku} | Categoria: ${p.category}\n`;
      content += `Estoque: ${p.currentStock} (Mínimo: ${p.minimumStock})\n`;
      content += `Preço: R$ ${p.salePrice.toFixed(2)} | Custo: R$ ${p.costPrice.toFixed(2)} | Margem: ${margin}%\n`;
      content += '-'.repeat(80) + '\n\n';
    });

    return content;
  };

  const generateFinancialPDF = () => {
    // Calcula totais primeiro
    let totalReceita = 0;
    let totalCusto = 0;
    let totalLucro = 0;
    let totalDespesas = 0;

    state.sales.forEach((sale) => {
      totalReceita += sale.total;
      totalCusto += sale.totalCost;
      totalLucro += sale.totalProfit;
    });

    state.expenses.forEach((expense) => {
      const monthlyValue = expense.frequency === 'monthly' ? expense.amount : 
                          expense.frequency === 'weekly' ? expense.amount * 4.33 :
                          expense.frequency === 'daily' ? expense.amount * 30 :
                          expense.frequency === 'annual' ? expense.amount / 12 :
                          expense.frequency === 'quarterly' ? expense.amount / 3 :
                          expense.amount;
      if (expense.isActive) totalDespesas += monthlyValue;
    });

    const lucroLiquido = totalLucro - totalDespesas;
    const margemGeral = totalReceita > 0 ? ((totalLucro / totalReceita) * 100).toFixed(1) : 0;
    const margemLiquida = totalReceita > 0 ? ((lucroLiquido / totalReceita) * 100).toFixed(1) : 0;

    // Gera conteúdo formatado para PDF
    let content = 'RELATÓRIO FINANCEIRO\n';
    content += `Data: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}\n\n`;
    content += '='.repeat(80) + '\n\n';

    // CABEÇALHO COM RESUMO EXECUTIVO
    content += 'RESUMO EXECUTIVO\n';
    content += '-'.repeat(80) + '\n';
    content += `Total de Vendas:        R$ ${totalReceita.toFixed(2).padStart(15)}\n`;
    content += `Custo dos Produtos:     R$ ${totalCusto.toFixed(2).padStart(15)}\n`;
    content += `Lucro Bruto:            R$ ${totalLucro.toFixed(2).padStart(15)}\n`;
    content += `Despesas Fixas:         R$ ${totalDespesas.toFixed(2).padStart(15)}\n`;
    content += `Lucro Líquido:          R$ ${lucroLiquido.toFixed(2).padStart(15)}\n`;
    content += '-'.repeat(80) + '\n';
    content += `Margem Bruta:           ${margemGeral}%\n`;
    content += `Margem Líquida:         ${margemLiquida}%\n`;
    content += '='.repeat(80) + '\n\n';

    // DETALHES DAS VENDAS
    content += 'DETALHES DAS VENDAS\n';
    content += '-'.repeat(80) + '\n\n';

    state.sales.forEach((sale) => {
      const margin = (sale.profitMargin * 100).toFixed(1);
      content += `Data: ${new Date(sale.createdAt).toLocaleDateString('pt-BR')}\n`;
      content += `Itens: ${sale.items.length}\n`;
      content += `Receita: R$ ${sale.total.toFixed(2)} | Custo: R$ ${sale.totalCost.toFixed(2)} | Lucro: R$ ${sale.totalProfit.toFixed(2)} (${margin}%)\n`;
      content += '-'.repeat(80) + '\n\n';
    });

    return content;
  };

  const exportStockCSV = () => {
    try {
      onLoadingChange?.(true);
      setTimeout(() => {
        const csvContent = generateStockCSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `estoque_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        onLoadingChange?.(false);
        onSuccess?.('Estoque exportado com sucesso!');
      }, 500);
    } catch (error) {
      onLoadingChange?.(false);
      Alert.alert('Erro', 'Não foi possível exportar o relatório CSV');
      console.error(error);
    }
  };

  const exportFinancialCSV = () => {
    try {
      onLoadingChange?.(true);
      setTimeout(() => {
        const csvContent = generateFinancialCSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `financeiro_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        onLoadingChange?.(false);
        onSuccess?.('Financeiro exportado com sucesso!');
      }, 500);
    } catch (error) {
      onLoadingChange?.(false);
      Alert.alert('Erro', 'Não foi possível exportar o relatório CSV');
      console.error(error);
    }
  };

  const exportStockPDF = () => {
    try {
      onLoadingChange?.(true);
      setTimeout(() => {
        const pdfContent = generateStockPDF();
        const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `estoque_${new Date().toISOString().split('T')[0]}.txt`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        onLoadingChange?.(false);
        onSuccess?.('Estoque exportado com sucesso!');
      }, 500);
    } catch (error) {
      onLoadingChange?.(false);
      Alert.alert('Erro', 'Não foi possível exportar o relatório PDF');
      console.error(error);
    }
  };

  const exportFinancialPDF = () => {
    try {
      onLoadingChange?.(true);
      setTimeout(() => {
        const pdfContent = generateFinancialPDF();
        const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `financeiro_${new Date().toISOString().split('T')[0]}.txt`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        onLoadingChange?.(false);
        onSuccess?.('Financeiro exportado com sucesso!');
      }, 500);
    } catch (error) {
      onLoadingChange?.(false);
      Alert.alert('Erro', 'Não foi possível exportar o relatório PDF');
      console.error(error);
    }
  };

  return {
    exportStockCSV,
    exportFinancialCSV,
    exportStockPDF,
    exportFinancialPDF,
    generateStockCSV,
    generateFinancialCSV,
    generateStockPDF,
    generateFinancialPDF,
  };
}
