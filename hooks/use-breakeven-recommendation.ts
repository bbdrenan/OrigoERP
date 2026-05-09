import { useMemo } from 'react';
import { useBusiness } from '@/lib/business-context';
import { useFinancialIndicators } from './use-financial-indicators';

export interface ProductRecommendation {
  productId: string;
  productName: string;
  salePrice: number;
  historicalPercentage: number; // % de vendas históricas
  recommendedQuantity: number; // Quantidade estimada para atingir PE
  recommendedRevenue: number; // Receita estimada deste produto
}

export interface BreakEvenRecommendation {
  breakEvenPointValue: number; // PE em R$
  totalRecommendedQuantity: number; // Total de unidades estimadas
  products: ProductRecommendation[];
  explanation: string;
}

export function useBreakEvenRecommendation(): BreakEvenRecommendation {
  const { state } = useBusiness();
  const indicators = useFinancialIndicators();

  return useMemo(() => {
    const { products, sales } = state;
    const breakEvenPointValue = indicators.breakEvenPoint;

    // Se não há vendas ou produtos, retornar vazio
    if (sales.length === 0 || products.length === 0) {
      return {
        breakEvenPointValue,
        totalRecommendedQuantity: 0,
        products: [],
        explanation: 'Sem histórico de vendas para análise',
      };
    }

    // Calcular % de vendas por produto (baseado em histórico)
    const productSalesMap: { [key: string]: { quantity: number; revenue: number } } = {};

    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = { quantity: 0, revenue: 0 };
        }
        productSalesMap[item.productId].quantity += item.quantity;
        productSalesMap[item.productId].revenue += item.subtotal;
      });
    });

    const totalHistoricalRevenue = Object.values(productSalesMap).reduce(
      (sum, p) => sum + p.revenue,
      0
    );

    // Gerar recomendações por produto
    const recommendations: ProductRecommendation[] = products
      .filter((product) => productSalesMap[product.id]) // Apenas produtos com histórico
      .map((product) => {
        const historicalData = productSalesMap[product.id];
        const historicalPercentage =
          totalHistoricalRevenue > 0 ? (historicalData.revenue / totalHistoricalRevenue) * 100 : 0;

        // Calcular quantidade estimada para este produto atingir sua % do PE
        const recommendedRevenue = (breakEvenPointValue * historicalPercentage) / 100;
        const recommendedQuantity =
          product.salePrice > 0 ? Math.ceil(recommendedRevenue / product.salePrice) : 0;

        return {
          productId: product.id,
          productName: product.name,
          salePrice: product.salePrice,
          historicalPercentage: Math.round(historicalPercentage * 100) / 100,
          recommendedQuantity,
          recommendedRevenue: Math.round(recommendedRevenue * 100) / 100,
        };
      })
      .sort((a, b) => b.historicalPercentage - a.historicalPercentage); // Ordenar por % decrescente

    const totalRecommendedQuantity = recommendations.reduce(
      (sum, r) => sum + r.recommendedQuantity,
      0
    );

    // Gerar explicação
    const topProduct = recommendations[0];
    const explanation =
      recommendations.length > 0
        ? `Para atingir o Ponto de Equilíbrio de R$ ${breakEvenPointValue.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}, baseado no seu histórico de vendas, recomenda-se vender ${totalRecommendedQuantity} unidades. O produto "${topProduct.productName}" deve representar ${topProduct.historicalPercentage}% das vendas (${topProduct.recommendedQuantity} unidades).`
        : 'Sem dados para recomendação';

    return {
      breakEvenPointValue,
      totalRecommendedQuantity,
      products: recommendations,
      explanation,
    };
  }, [state.products, state.sales, indicators.breakEvenPoint]);
}
