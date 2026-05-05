import { useMemo } from 'react';
import { Product, Sale } from '@/shared/types';

export interface ConsultantInsight {
  id: string;
  type: 'warning' | 'opportunity' | 'success' | 'info';
  title: string;
  description: string;
  action?: string;
  actionValue?: string | number;
  icon: string;
  priority: 'high' | 'medium' | 'low';
}

export function useConsultantInsights(
  products: Product[],
  sales: Sale[]
): ConsultantInsight[] {
  return useMemo(() => {
    const insights: ConsultantInsight[] = [];

    // 1. Produtos com Prejuízo
    const unprofitableProducts = products.filter((p) => {
      const margin = ((p.salePrice - p.costPrice) / p.salePrice) * 100;
      return margin < 0;
    });

    if (unprofitableProducts.length > 0) {
      const totalLoss = unprofitableProducts.reduce(
        (sum, p) => sum + (p.costPrice - p.salePrice),
        0
      );
      insights.push({
        id: 'unprofitable-products',
        type: 'warning',
        title: '⚠️ Produtos com Prejuízo',
        description: `Você tem ${unprofitableProducts.length} produto(s) vendendo com prejuízo. Perda total: R$ ${totalLoss.toFixed(2)}`,
        action: 'Revisar preços',
        actionValue: unprofitableProducts.map((p) => p.name).join(', '),
        icon: '❌',
        priority: 'high',
      });
    }

    // 2. Margem Geral Baixa
    if (sales.length > 0) {
      const avgMargin =
        (sales.reduce((sum, s) => sum + s.totalProfit, 0) /
          sales.reduce((sum, s) => sum + s.total, 0)) *
        100;

      if (avgMargin < 20) {
        insights.push({
          id: 'low-margin',
          type: 'warning',
          title: '📉 Margem Geral Baixa',
          description: `Sua margem média é ${avgMargin.toFixed(1)}%. Para sustentabilidade, mantenha acima de 20%.`,
          action: 'Aumentar preços ou reduzir custos',
          actionValue: `${(20 - avgMargin).toFixed(1)}% de aumento necessário`,
          icon: '📊',
          priority: 'high',
        });
      } else if (avgMargin < 30) {
        insights.push({
          id: 'medium-margin',
          type: 'info',
          title: '📈 Oportunidade de Crescimento',
          description: `Sua margem é ${avgMargin.toFixed(1)}%. Aumentando para 30%, seu lucro cresceria significativamente.`,
          action: 'Otimizar precificação',
          actionValue: `Potencial de +${(30 - avgMargin).toFixed(1)}%`,
          icon: '🎯',
          priority: 'medium',
        });
      } else {
        insights.push({
          id: 'healthy-margin',
          type: 'success',
          title: '✅ Margem Saudável',
          description: `Sua margem de ${avgMargin.toFixed(1)}% está excelente! Mantenha esse desempenho.`,
          icon: '💪',
          priority: 'low',
        });
      }
    }

    // 3. Produtos com Margem Muito Baixa
    const lowMarginProducts = products.filter((p) => {
      const margin = ((p.salePrice - p.costPrice) / p.salePrice) * 100;
      return margin > 0 && margin < 10;
    });

    if (lowMarginProducts.length > 0) {
      insights.push({
        id: 'low-margin-products',
        type: 'warning',
        title: '⚠️ Produtos com Margem Muito Baixa',
        description: `${lowMarginProducts.length} produto(s) com margem < 10%. Considere aumentar preço ou descontinuar.`,
        action: 'Revisar precificação',
        actionValue: lowMarginProducts.map((p) => p.name).join(', '),
        icon: '💔',
        priority: 'high',
      });
    }

    // 4. Oportunidade de Aumento de Preço
    const moderateMarginProducts = products.filter((p) => {
      const margin = ((p.salePrice - p.costPrice) / p.salePrice) * 100;
      return margin > 15 && margin < 25;
    });

    if (moderateMarginProducts.length > 0 && sales.length > 5) {
      const topProduct = moderateMarginProducts[0];
      const currentMargin = (
        ((topProduct.salePrice - topProduct.costPrice) / topProduct.salePrice) *
        100
      ).toFixed(1);
      const suggestedPrice = topProduct.salePrice * 1.1;
      const newMargin = (
        ((suggestedPrice - topProduct.costPrice) / suggestedPrice) *
        100
      ).toFixed(1);

      insights.push({
        id: 'price-increase-opportunity',
        type: 'opportunity',
        title: '💰 Oportunidade de Aumento de Preço',
        description: `${topProduct.name}: margem atual ${currentMargin}%. Aumentando 10% para R$ ${suggestedPrice.toFixed(2)}, margem sobe para ${newMargin}%.`,
        action: 'Aumentar preço',
        actionValue: `R$ ${topProduct.salePrice.toFixed(2)} → R$ ${suggestedPrice.toFixed(2)}`,
        icon: '📈',
        priority: 'medium',
      });
    }

    // 5. Estoque Crítico
    const criticalStock = products.filter(
      (p) => p.currentStock <= p.minimumStock && p.currentStock > 0
    );

    if (criticalStock.length > 0) {
      insights.push({
        id: 'critical-stock',
        type: 'warning',
        title: '📦 Estoque Crítico',
        description: `${criticalStock.length} produto(s) com estoque baixo. Risco de perder vendas.`,
        action: 'Recomprar',
        actionValue: criticalStock.map((p) => p.name).join(', '),
        icon: '⚠️',
        priority: 'high',
      });
    }

    // 6. Produtos Sem Estoque
    const outOfStock = products.filter((p) => p.currentStock === 0);

    if (outOfStock.length > 0) {
      insights.push({
        id: 'out-of-stock',
        type: 'warning',
        title: '❌ Produtos Sem Estoque',
        description: `${outOfStock.length} produto(s) indisponível(is). Você está perdendo vendas.`,
        action: 'Recomprar urgente',
        actionValue: outOfStock.map((p) => p.name).join(', '),
        icon: '🚨',
        priority: 'high',
      });
    }

    // 7. Produto Estrela
    if (sales.length > 0) {
      const productSalesCount = products.map((p) => ({
        ...p,
        salesCount: sales.reduce((sum, sale) => {
          const item = sale.items.find((i) => i.productId === p.id);
          return sum + (item ? item.quantity : 0);
        }, 0),
      }));

      const topSeller = productSalesCount.reduce((max, p) =>
        p.salesCount > max.salesCount ? p : max
      );

      if (topSeller.salesCount > 5) {
        insights.push({
          id: 'top-seller',
          type: 'success',
          title: '⭐ Produto Estrela',
          description: `${topSeller.name} é seu melhor vendedor (${topSeller.salesCount} unidades). Invista em marketing!`,
          action: 'Aumentar estoque',
          actionValue: topSeller.name,
          icon: '🌟',
          priority: 'low',
        });
      }
    }

    // 8. Diversificação de Produtos
    if (products.length < 3 && products.length > 0) {
      insights.push({
        id: 'diversification',
        type: 'info',
        title: '🎯 Diversifique seu Catálogo',
        description: `Você tem apenas ${products.length} produto(s). Diversificar reduz riscos e aumenta oportunidades.`,
        action: 'Adicionar produtos',
        actionValue: `Meta: 5-10 produtos`,
        icon: '📚',
        priority: 'medium',
      });
    }

    // 9. Sem Vendas Recentes
    if (sales.length === 0 && products.length > 0) {
      insights.push({
        id: 'no-sales',
        type: 'info',
        title: '📝 Comece a Registrar Vendas',
        description: `Registre suas vendas para que o Modo Consultor possa oferecer análises personalizadas.`,
        action: 'Registrar venda',
        icon: '📊',
        priority: 'low',
      });
    }

    // 10. Ticket Médio Baixo
    if (sales.length > 5) {
      const avgTicket =
        sales.reduce((sum, s) => sum + s.total, 0) / sales.length;

      if (avgTicket < 50) {
        insights.push({
          id: 'low-ticket',
          type: 'opportunity',
          title: '🛍️ Aumentar Ticket Médio',
          description: `Seu ticket médio é R$ ${avgTicket.toFixed(2)}. Considere vender combos ou aumentar quantidade por transação.`,
          action: 'Criar promoções',
          actionValue: `Meta: R$ ${(avgTicket * 1.2).toFixed(2)}`,
          icon: '💳',
          priority: 'medium',
        });
      }
    }

    // 11. Análise de Desconto
    if (sales.length > 0) {
      const totalDiscount = sales.reduce((sum, s) => sum + (s.discount || 0), 0);
      const avgDiscountPercent = (totalDiscount / sales.reduce((sum, s) => sum + s.subtotal, 0)) * 100;

      if (avgDiscountPercent > 15) {
        insights.push({
          id: 'high-discount',
          type: 'warning',
          title: '💸 Descontos Muito Altos',
          description: `Você está dando ${avgDiscountPercent.toFixed(1)}% de desconto em média. Isso reduz sua margem de lucro.`,
          action: 'Revisar política de desconto',
          actionValue: 'Reduzir para ~10%',
          icon: '⚡',
          priority: 'high',
        });
      }
    }

    // 12. Tendência de Vendas
    if (sales.length > 10) {
      const recentSales = sales.slice(-5);
      const olderSales = sales.slice(-10, -5);
      const recentAvg = recentSales.reduce((sum, s) => sum + s.total, 0) / recentSales.length;
      const olderAvg = olderSales.reduce((sum, s) => sum + s.total, 0) / olderSales.length;
      const trend = ((recentAvg - olderAvg) / olderAvg) * 100;

      if (trend > 10) {
        insights.push({
          id: 'positive-trend',
          type: 'success',
          title: '📈 Vendas em Crescimento',
          description: `Suas vendas cresceram ${trend.toFixed(1)}% nos últimos períodos. Mantenha o ritmo!`,
          icon: '🚀',
          priority: 'low',
        });
      } else if (trend < -10) {
        insights.push({
          id: 'negative-trend',
          type: 'warning',
          title: '📉 Vendas em Queda',
          description: `Suas vendas caíram ${Math.abs(trend).toFixed(1)}%. Revise sua estratégia de marketing.`,
          action: 'Investigar causas',
          icon: '⚠️',
          priority: 'high',
        });
      }
    }

    // Ordenar por prioridade
    return insights.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [products, sales]);
}
