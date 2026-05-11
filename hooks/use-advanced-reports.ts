import { useCallback, useMemo } from 'react';
import { useFinancialIndicators } from './use-financial-indicators';

export interface DREReport {
  receita_bruta: number;
  deducoes: number;
  receita_liquida: number;
  custo_vendas: number;
  lucro_bruto: number;
  despesas_operacionais: number;
  lucro_operacional: number;
  outras_receitas: number;
  outras_despesas: number;
  lucro_liquido: number;
  margem_liquida: number;
}

export interface FluxoCaixaReport {
  periodo: string;
  saldo_inicial: number;
  entradas: number;
  saidas: number;
  saldo_final: number;
  saldo_acumulado: number;
}

export interface AnaliseProductosReport {
  produto_id: string;
  nome: string;
  quantidade_vendida: number;
  receita_total: number;
  custo_total: number;
  lucro: number;
  margem_lucro: number;
  participacao_receita: number;
  posicao_ranking: number;
}

export function useAdvancedReports() {
  const indicators = useFinancialIndicators();
  const sales = (indicators as any).sales || [];
  const products = (indicators as any).products || [];
  const costs = (indicators as any).costs || [];

  // Calcular DRE (Demonstração de Resultado do Exercício)
  const dreReport = useMemo((): DREReport => {
    const receita_bruta = sales.reduce((sum: number, sale: any) => sum + sale.total, 0);
    const deducoes = receita_bruta * 0.05; // 5% de deduções (impostos, devoluções)
    const receita_liquida = receita_bruta - deducoes;
    
    const custo_vendas = sales.reduce((sum: number, sale: any) => {
      const product = products.find((p: any) => p.id === sale.product_id);
      return sum + (product?.cost || 0) * sale.quantity;
    }, 0);
    
    const lucro_bruto = receita_liquida - custo_vendas;
    const despesas_operacionais = costs.reduce((sum: number, cost: any) => {
      if (cost.type === 'operational') return sum + cost.amount;
      return sum;
    }, 0);
    
    const lucro_operacional = lucro_bruto - despesas_operacionais;
    const outras_receitas = 0; // Pode ser configurado
    const outras_despesas = 0; // Pode ser configurado
    const lucro_liquido = lucro_operacional + outras_receitas - outras_despesas;
    const margem_liquida = receita_liquida > 0 ? (lucro_liquido / receita_liquida) * 100 : 0;

    return {
      receita_bruta,
      deducoes,
      receita_liquida,
      custo_vendas,
      lucro_bruto,
      despesas_operacionais,
      lucro_operacional,
      outras_receitas,
      outras_despesas,
      lucro_liquido,
      margem_liquida,
    };
  }, [sales, products, costs]);

  // Calcular Fluxo de Caixa (últimos 7 dias)
  const fluxoCaixaReport = useMemo((): FluxoCaixaReport[] => {
    const hoje = new Date();
    const relatorio: FluxoCaixaReport[] = [];
    let saldo_acumulado = 0;

    for (let i = 6; i >= 0; i--) {
      const data = new Date(hoje);
      data.setDate(data.getDate() - i);
      const periodo = data.toLocaleDateString('pt-BR', { weekday: 'short', month: 'short', day: 'numeric' });

      const entradas = sales
        .filter((s: any) => new Date(s.date).toDateString() === data.toDateString())
        .reduce((sum: number, s: any) => sum + s.total, 0);

      const saidas = costs
        .filter((c: any) => new Date(c.date).toDateString() === data.toDateString())
        .reduce((sum: number, c: any) => sum + c.amount, 0);

      const saldo_inicial = saldo_acumulado;
      const saldo_final = saldo_inicial + entradas - saidas;
      saldo_acumulado = saldo_final;

      relatorio.push({
        periodo,
        saldo_inicial,
        entradas,
        saidas,
        saldo_final,
        saldo_acumulado,
      });
    }

    return relatorio;
  }, [sales, costs]);

  // Análise de Produtos (ranking por receita)
  const analiseProductos = useMemo((): AnaliseProductosReport[] => {
    const receita_total = sales.reduce((sum: number, sale: any) => sum + sale.total, 0);
    
    const analise = products.map((product: any) => {
      const vendas_produto = sales.filter((s: any) => s.product_id === product.id);
      const quantidade_vendida = vendas_produto.reduce((sum: number, s: any) => sum + s.quantity, 0);
      const receita_total_produto = vendas_produto.reduce((sum: number, s: any) => sum + s.total, 0);
      const custo_total_produto = quantidade_vendida * product.cost;
      const lucro = receita_total_produto - custo_total_produto;
      const margem_lucro = receita_total_produto > 0 ? (lucro / receita_total_produto) * 100 : 0;
      const participacao_receita = receita_total > 0 ? (receita_total_produto / receita_total) * 100 : 0;

      return {
        produto_id: product.id,
        nome: product.name,
        quantidade_vendida,
        receita_total: receita_total_produto,
        custo_total: custo_total_produto,
        lucro,
        margem_lucro,
        participacao_receita,
        posicao_ranking: 0, // Será preenchido após ordenação
      };
    });

    // Ordenar por receita e atribuir ranking
    analise.sort((a: AnaliseProductosReport, b: AnaliseProductosReport) => b.receita_total - a.receita_total);
    analise.forEach((item: AnaliseProductosReport, index: number) => {
      item.posicao_ranking = index + 1;
    });

    return analise;
  }, [sales, products]);

  // Exportar relatórios em JSON
  const exportarRelatorios = useCallback(() => {
    const relatorios = {
      dre: dreReport,
      fluxo_caixa: fluxoCaixaReport,
      analise_produtos: analiseProductos,
      data_geracao: new Date().toISOString(),
    };

    return JSON.stringify(relatorios, null, 2);
  }, [dreReport, fluxoCaixaReport, analiseProductos]);

  return {
    dreReport,
    fluxoCaixaReport,
    analiseProductos,
    exportarRelatorios,
  };
}
