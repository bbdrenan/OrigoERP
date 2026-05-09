import { describe, it, expect } from 'vitest';

describe('Break Even Recommendation - Modo Consultor', () => {
  describe('Cálculo de Ponto de Equilíbrio', () => {
    it('deve calcular PE corretamente: PE = Custos Fixos / Margem de Contribuição %', () => {
      const fixedCosts = 6000; // R$ 6.000 custos fixos
      const totalRevenue = 10000; // R$ 10.000 receita
      const variableCosts = 4000; // R$ 4.000 custos variáveis
      
      // Margem de Contribuição % = (Receita - Custos Variáveis) / Receita
      const contributionMarginPercent = (totalRevenue - variableCosts) / totalRevenue;
      expect(contributionMarginPercent).toBe(0.6); // 60%
      
      // Ponto de Equilíbrio = Custos Fixos / MC%
      const breakEvenPoint = fixedCosts / contributionMarginPercent;
      expect(breakEvenPoint).toBe(10000); // R$ 10.000
    });

    it('deve calcular PE com exemplo prático do Google', () => {
      const fixedCosts = 6000;
      const salePrice = 100;
      const variableCost = 40;
      const totalRevenue = 10000; // Simulando 100 vendas a R$ 100
      
      // Margem de Contribuição Unitária
      const contributionMarginUnit = salePrice - variableCost;
      expect(contributionMarginUnit).toBe(60);
      
      // Margem de Contribuição %
      const contributionMarginPercent = contributionMarginUnit / salePrice;
      expect(contributionMarginPercent).toBe(0.6);
      
      // PE em unidades
      const peUnits = fixedCosts / contributionMarginUnit;
      expect(peUnits).toBe(100);
      
      // PE em valor
      const peValue = fixedCosts / contributionMarginPercent;
      expect(peValue).toBe(10000);
    });

    it('deve retornar 0 quando não há custos fixos', () => {
      const fixedCosts = 0;
      const contributionMarginPercent = 0.6;
      
      const breakEvenPoint = fixedCosts / contributionMarginPercent;
      expect(breakEvenPoint).toBe(0);
    });

    it('deve retornar 0 quando margem de contribuição é 0', () => {
      const fixedCosts = 6000;
      const contributionMarginPercent = 0;
      
      const breakEvenPoint = contributionMarginPercent > 0 ? fixedCosts / contributionMarginPercent : 0;
      expect(breakEvenPoint).toBe(0);
    });
  });

  describe('Recomendação de Rateio de Produtos', () => {
    it('deve calcular % de vendas históricas por produto', () => {
      const sales = [
        { productId: 'prod-1', quantity: 50, subtotal: 500 },
        { productId: 'prod-2', quantity: 30, subtotal: 300 },
        { productId: 'prod-3', quantity: 20, subtotal: 200 },
      ];
      
      const totalRevenue = sales.reduce((sum, s) => sum + s.subtotal, 0);
      expect(totalRevenue).toBe(1000);
      
      const percentages = sales.map((s) => (s.subtotal / totalRevenue) * 100);
      expect(percentages[0]).toBe(50); // Produto 1: 50%
      expect(percentages[1]).toBe(30); // Produto 2: 30%
      expect(percentages[2]).toBe(20); // Produto 3: 20%
    });

    it('deve recomendar quantidade de cada produto para atingir PE', () => {
      const breakEvenPoint = 10000; // R$ 10.000
      
      const products = [
        { id: 'prod-1', name: 'Produto A', salePrice: 100, historicalPercentage: 50 },
        { id: 'prod-2', name: 'Produto B', salePrice: 50, historicalPercentage: 30 },
        { id: 'prod-3', name: 'Produto C', salePrice: 25, historicalPercentage: 20 },
      ];
      
      const recommendations = products.map((p) => {
        const recommendedRevenue = (breakEvenPoint * p.historicalPercentage) / 100;
        const recommendedQuantity = Math.ceil(recommendedRevenue / p.salePrice);
        return {
          productId: p.id,
          productName: p.name,
          salePrice: p.salePrice,
          historicalPercentage: p.historicalPercentage,
          recommendedQuantity,
          recommendedRevenue,
        };
      });
      
      // Produto A: 50% de R$ 10.000 = R$ 5.000 ÷ R$ 100 = 50 unidades
      expect(recommendations[0].recommendedQuantity).toBe(50);
      expect(recommendations[0].recommendedRevenue).toBe(5000);
      
      // Produto B: 30% de R$ 10.000 = R$ 3.000 ÷ R$ 50 = 60 unidades
      expect(recommendations[1].recommendedQuantity).toBe(60);
      expect(recommendations[1].recommendedRevenue).toBe(3000);
      
      // Produto C: 20% de R$ 10.000 = R$ 2.000 ÷ R$ 25 = 80 unidades
      expect(recommendations[2].recommendedQuantity).toBe(80);
      expect(recommendations[2].recommendedRevenue).toBe(2000);
      
      // Total: 50 + 60 + 80 = 190 unidades
      const totalQuantity = recommendations.reduce((sum, r) => sum + r.recommendedQuantity, 0);
      expect(totalQuantity).toBe(190);
    });

    it('deve ordenar produtos por % de vendas decrescente', () => {
      const products = [
        { id: 'prod-1', historicalPercentage: 20 },
        { id: 'prod-2', historicalPercentage: 50 },
        { id: 'prod-3', historicalPercentage: 30 },
      ];
      
      const sorted = [...products].sort((a, b) => b.historicalPercentage - a.historicalPercentage);
      
      expect(sorted[0].historicalPercentage).toBe(50);
      expect(sorted[1].historicalPercentage).toBe(30);
      expect(sorted[2].historicalPercentage).toBe(20);
    });
  });

  describe('Cenários Realistas', () => {
    it('deve recomendar rateio para restaurante com 3 produtos principais', () => {
      // Cenário: Restaurante com custos fixos de R$ 15.000/mês
      const fixedCosts = 15000;
      const totalRevenue = 25000; // Receita atual
      const variableCosts = 10000; // Custos variáveis
      
      // MC% = (25.000 - 10.000) / 25.000 = 60%
      const contributionMarginPercent = (totalRevenue - variableCosts) / totalRevenue;
      
      // PE = 15.000 / 0.6 = 25.000
      const breakEvenPoint = fixedCosts / contributionMarginPercent;
      expect(breakEvenPoint).toBe(25000);
      
      // Histórico de vendas
      const products = [
        { id: 'prato-1', name: 'Prato Principal', salePrice: 50, historicalPercentage: 60 },
        { id: 'bebida-1', name: 'Bebidas', salePrice: 15, historicalPercentage: 25 },
        { id: 'sobremesa-1', name: 'Sobremesas', salePrice: 20, historicalPercentage: 15 },
      ];
      
      const recommendations = products.map((p) => {
        const recommendedRevenue = (breakEvenPoint * p.historicalPercentage) / 100;
        const recommendedQuantity = Math.ceil(recommendedRevenue / p.salePrice);
        return { ...p, recommendedQuantity, recommendedRevenue };
      });
      
      // Prato Principal: 60% de R$ 25.000 = R$ 15.000 ÷ R$ 50 = 300 unidades
      expect(recommendations[0].recommendedQuantity).toBe(300);
      
      // Bebidas: 25% de R$ 25.000 = R$ 6.250 ÷ R$ 15 = 417 unidades
      expect(recommendations[1].recommendedQuantity).toBe(417);
      
      // Sobremesas: 15% de R$ 25.000 = R$ 3.750 ÷ R$ 20 = 188 unidades
      expect(recommendations[2].recommendedQuantity).toBe(188);
    });

    it('deve identificar produto que sai mais vs menos', () => {
      const historicalSales = [
        { productId: 'prod-1', quantity: 200, revenue: 2000 }, // Sai mais
        { productId: 'prod-2', quantity: 50, revenue: 1000 },  // Sai menos
      ];
      
      const totalRevenue = historicalSales.reduce((sum, s) => sum + s.revenue, 0);
      
      const percentages = historicalSales.map((s) => ({
        productId: s.productId,
        percentage: (s.revenue / totalRevenue) * 100,
      }));
      
      // Produto 1: 66.67% (sai mais)
      expect(Math.round(percentages[0].percentage)).toBe(67);
      
      // Produto 2: 33.33% (sai menos)
      expect(Math.round(percentages[1].percentage)).toBe(33);
    });
  });

  describe('Formatação e Apresentação', () => {
    it('deve formatar currency em português brasileiro', () => {
      const amount = 10000;
      const formatted = amount.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      });
      
      expect(formatted).toContain('R$');
      expect(formatted).toContain('10.000,00');
    });

    it('deve arredondar percentagens para 2 casas decimais', () => {
      const percentage = 33.33333;
      const rounded = Math.round(percentage * 100) / 100;
      
      expect(rounded).toBe(33.33);
    });
  });
});
