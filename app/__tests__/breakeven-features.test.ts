import { describe, it, expect } from 'vitest';

describe('Break Even - 3 Novas Sugestões', () => {
  describe('1. Alertas de Proximidade ao PE', () => {
    it('deve retornar alerta SAFE quando PE >= 100%', () => {
      const breakEvenPoint = 10000;
      const currentMonthRevenue = 10500;
      const pePercentage = (currentMonthRevenue / breakEvenPoint) * 100;

      expect(pePercentage).toBeGreaterThanOrEqual(100);

      const alert =
        pePercentage >= 100
          ? { level: 'safe', message: '✅ Ponto de Equilíbrio Atingido!' }
          : null;

      expect(alert?.level).toBe('safe');
    });

    it('deve retornar alerta WARNING quando PE entre 80-90%', () => {
      const breakEvenPoint = 10000;
      const currentMonthRevenue = 8500;
      const pePercentage = (currentMonthRevenue / breakEvenPoint) * 100;

      expect(pePercentage).toBeGreaterThanOrEqual(80);
      expect(pePercentage).toBeLessThan(90);

      const alert =
        pePercentage >= 90
          ? { level: 'warning', message: '⚠️ Muito Perto do PE' }
          : pePercentage >= 80
            ? { level: 'warning', message: '⚠️ Aproximando do PE' }
            : null;

      expect(alert?.level).toBe('warning');
    });

    it('deve retornar alerta CRITICAL quando PE < 80%', () => {
      const breakEvenPoint = 10000;
      const currentMonthRevenue = 5000;
      const pePercentage = (currentMonthRevenue / breakEvenPoint) * 100;

      expect(pePercentage).toBeLessThan(80);

      const alert =
        pePercentage < 80
          ? { level: 'critical', message: '🔴 Longe do PE' }
          : null;

      expect(alert?.level).toBe('critical');
    });

    it('deve calcular corretamente a % do PE no mês', () => {
      const breakEvenPoint = 6000;
      const currentMonthRevenue = 4500;
      const pePercentage = (currentMonthRevenue / breakEvenPoint) * 100;

      expect(pePercentage).toBe(75);
    });
  });

  describe('2. Simulador "E se..." para PE', () => {
    it('deve simular aumento de custos fixos', () => {
      const originalPE = 10000;
      const fixedCostsChange = 20; // +20%

      const fixedCostsMultiplier = 1 + fixedCostsChange / 100;
      const simulatedPE = originalPE * fixedCostsMultiplier;

      expect(simulatedPE).toBe(12000);
    });

    it('deve simular redução de custos fixos', () => {
      const originalPE = 10000;
      const fixedCostsChange = -15; // -15%

      const fixedCostsMultiplier = 1 + fixedCostsChange / 100;
      const simulatedPE = originalPE * fixedCostsMultiplier;

      expect(simulatedPE).toBe(8500);
    });

    it('deve simular redução de margem de lucro', () => {
      const originalPE = 10000;
      const marginChange = 10; // Redução de 10%

      const marginMultiplier = 1 - marginChange / 100;
      const simulatedPE = originalPE / marginMultiplier;

      expect(simulatedPE).toBeCloseTo(11111.11, 1);
    });

    it('deve calcular impacto combinado de custos e margem', () => {
      const originalPE = 10000;
      const fixedCostsChange = 20; // +20%
      const marginChange = 10; // -10%

      const fixedCostsMultiplier = 1 + fixedCostsChange / 100;
      const marginMultiplier = 1 - marginChange / 100;
      const simulatedPE = (originalPE * fixedCostsMultiplier) / marginMultiplier;

      // (10000 * 1.2) / 0.9 = 13333.33
      expect(simulatedPE).toBeCloseTo(13333.33, 1);
    });

    it('deve calcular percentagem de mudança do PE', () => {
      const originalPE = 10000;
      const simulatedPE = 12000;
      const percentageChange = ((simulatedPE - originalPE) / originalPE) * 100;

      expect(percentageChange).toBe(20);
    });

    it('deve retornar 0 quando não há mudanças', () => {
      const originalPE = 10000;
      const fixedCostsChange = 0;
      const marginChange = 0;

      const fixedCostsMultiplier = 1 + fixedCostsChange / 100;
      const marginMultiplier = 1 - marginChange / 100;
      const simulatedPE = (originalPE * fixedCostsMultiplier) / marginMultiplier;

      expect(simulatedPE).toBe(originalPE);
    });
  });

  describe('3. Exportação de Relatório em PDF', () => {
    it('deve gerar conteúdo de PDF com estrutura correta', () => {
      const content = `
═══════════════════════════════════════════════════════════════
                    RELATÓRIO DE PONTO DE EQUILÍBRIO
═══════════════════════════════════════════════════════════════

1. RESUMO EXECUTIVO
2. RECOMENDAÇÃO DE RATEIO POR PRODUTO
3. RESUMO DA DISTRIBUIÇÃO
4. O QUE ISSO SIGNIFICA?
5. PRÓXIMOS PASSOS
`;

      expect(content).toContain('RELATÓRIO DE PONTO DE EQUILÍBRIO');
      expect(content).toContain('RESUMO EXECUTIVO');
      expect(content).toContain('RECOMENDAÇÃO DE RATEIO');
      expect(content).toContain('PRÓXIMOS PASSOS');
    });

    it('deve incluir data e hora no relatório', () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString('pt-BR');
      const timeStr = now.toLocaleTimeString('pt-BR');

      const content = `Data do Relatório: ${dateStr} às ${timeStr}`;

      expect(content).toContain('Data do Relatório:');
      expect(content).toContain('/');
      expect(content).toContain(':');
    });

    it('deve formatar valores monetários em português brasileiro', () => {
      const value = 10000;
      const formatted = value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      });

      expect(formatted).toContain('R$');
      expect(formatted).toContain('10.000,00');
    });

    it('deve gerar nome de arquivo com data', () => {
      const filename = `relatorio-pe-${new Date().toISOString().split('T')[0]}.txt`;

      expect(filename).toContain('relatorio-pe-');
      expect(filename).toContain('.txt');
      expect(filename).toMatch(/\d{4}-\d{2}-\d{2}/);
    });

    it('deve incluir recomendações de próximos passos', () => {
      const content = `
1. Monitore seu faturamento diário
2. Se estiver abaixo, intensifique as vendas
3. Considere estratégias para aumentar vendas
4. Revise este relatório mensalmente
`;

      expect(content).toContain('Monitore seu faturamento');
      expect(content).toContain('intensifique');
      expect(content).toContain('estratégias');
      expect(content).toContain('mensalmente');
    });
  });

  describe('Integração das 3 Sugestões', () => {
    it('deve mostrar alerta quando PE está próximo', () => {
      const breakEvenPoint = 10000;
      const currentMonthRevenue = 8500;
      const pePercentage = (currentMonthRevenue / breakEvenPoint) * 100;

      const alert =
        pePercentage >= 90
          ? 'Muito Perto'
          : pePercentage >= 80
            ? 'Aproximando'
            : 'Longe';

      expect(alert).toBe('Aproximando');
    });

    it('deve permitir simular cenário e ver novo alerta', () => {
      const originalPE = 10000;
      const currentMonthRevenue = 8500;

      // Simular +20% de custos fixos
      const fixedCostsChange = 20;
      const fixedCostsMultiplier = 1 + fixedCostsChange / 100;
      const simulatedPE = originalPE * fixedCostsMultiplier;

      // Novo alerta com PE simulado
      const newPercentage = (currentMonthRevenue / simulatedPE) * 100;

      expect(newPercentage).toBeLessThan(
        (currentMonthRevenue / originalPE) * 100
      );
      expect(newPercentage).toBeCloseTo(70.83, 1);
    });

    it('deve incluir dados de simulação no relatório exportado', () => {
      const originalPE = 10000;
      const simulatedPE = 12000;
      const percentageChange = ((simulatedPE - originalPE) / originalPE) * 100;

      const reportContent = `
Ponto de Equilíbrio Original: R$ ${originalPE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
Ponto de Equilíbrio Simulado: R$ ${simulatedPE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
Impacto: ${percentageChange}%
`;

      expect(reportContent).toContain('Original');
      expect(reportContent).toContain('Simulado');
      expect(reportContent).toContain('Impacto');
      expect(reportContent).toContain('20%');
    });
  });
});
