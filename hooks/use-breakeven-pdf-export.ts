import { useBusiness } from '@/lib/business-context';
import { useBreakEvenRecommendation } from './use-breakeven-recommendation';
import { useFinancialIndicators } from './use-financial-indicators';

export function useBreakEvenPdfExport() {
  const { state } = useBusiness();
  const recommendation = useBreakEvenRecommendation();
  const indicators = useFinancialIndicators();

  const generatePdfContent = () => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('pt-BR');
    const timeStr = now.toLocaleTimeString('pt-BR');

    // Cabeçalho
    let content = `
═══════════════════════════════════════════════════════════════
                    RELATÓRIO DE PONTO DE EQUILÍBRIO
                         ${state.config?.name || 'Seu Negócio'}
═══════════════════════════════════════════════════════════════

Data do Relatório: ${dateStr} às ${timeStr}

───────────────────────────────────────────────────────────────
1. RESUMO EXECUTIVO
───────────────────────────────────────────────────────────────

Ponto de Equilíbrio (PE):        R$ ${recommendation.breakEvenPointValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Quantidade Total Estimada:       ${recommendation.totalRecommendedQuantity} unidades
Margem de Contribuição:          ${(indicators.profitMargin).toFixed(1)}%
Receita Total (Mês):             R$ ${indicators.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}

${recommendation.explanation}

───────────────────────────────────────────────────────────────
2. RECOMENDAÇÃO DE RATEIO POR PRODUTO
───────────────────────────────────────────────────────────────

`;

    // Tabela de produtos
    recommendation.products.forEach((product, index) => {
      content += `
${index + 1}. ${product.productName}
   Preço de Venda:              R$ ${product.salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
   % de Vendas Históricas:      ${product.historicalPercentage.toFixed(1)}%
   Quantidade Recomendada:      ${product.recommendedQuantity} unidades
   Receita Estimada:            R$ ${product.recommendedRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
`;
    });

    // Resumo
    content += `

───────────────────────────────────────────────────────────────
3. RESUMO DA DISTRIBUIÇÃO
───────────────────────────────────────────────────────────────

Total de Unidades:              ${recommendation.totalRecommendedQuantity} unidades
Valor Total Estimado:           R$ ${recommendation.breakEvenPointValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}

Produtos Principais:
`;

    recommendation.products.slice(0, 3).forEach((product) => {
      content += `• ${product.productName}: ${product.historicalPercentage.toFixed(1)}% (${product.recommendedQuantity} un.)\n`;
    });

    // Interpretação
    content += `

───────────────────────────────────────────────────────────────
4. O QUE ISSO SIGNIFICA?
───────────────────────────────────────────────────────────────

Esta recomendação mostra como distribuir suas vendas entre os
produtos para atingir o Ponto de Equilíbrio. A distribuição é
baseada no seu histórico de vendas dos últimos meses.

PRODUTOS QUE SAEM MAIS:
Os produtos com maior % de vendas históricas devem representar
uma proporção maior do seu faturamento para atingir o PE.

PRODUTOS QUE SAEM MENOS:
Os produtos com menor % de vendas precisam de uma quantidade
menor para contribuir ao PE.

───────────────────────────────────────────────────────────────
5. PRÓXIMOS PASSOS
───────────────────────────────────────────────────────────────

1. Monitore seu faturamento diário contra essa recomendação
2. Se estiver abaixo do esperado, intensifique as vendas dos
   produtos principais
3. Considere estratégias para aumentar a venda de produtos com
   menor volume (promoções, bundles, etc.)
4. Revise este relatório mensalmente para ajustar a estratégia

───────────────────────────────────────────────────────────────
Relatório gerado automaticamente pelo OrigoERP
Modo Consultor - Inteligência de Negócio
═══════════════════════════════════════════════════════════════
`;

    return content;
  };

  const exportToPdf = async () => {
    try {
      const content = generatePdfContent();
      // Aqui você poderia usar uma biblioteca como react-native-pdf ou expo-print
      // Por enquanto, retornamos o conteúdo como texto
      return {
        success: true,
        content,
        filename: `relatorio-pe-${new Date().toISOString().split('T')[0]}.txt`,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Erro ao gerar PDF',
      };
    }
  };

  return {
    generatePdfContent,
    exportToPdf,
  };
}
