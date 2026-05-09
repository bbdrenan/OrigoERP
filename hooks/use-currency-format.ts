import { useMemo } from "react";

export function useCurrencyFormat() {
  /**
   * Converte string com vírgula para número
   * Ex: "4,50" → 4.50
   */
  const parseMoneyBR = (value: string): number => {
    if (!value) return 0;
    // Remove espaços e substitui vírgula por ponto
    const normalized = value.trim().replace(",", ".");
    const num = parseFloat(normalized);
    return isNaN(num) ? 0 : num;
  };

  /**
   * Formata número para moeda brasileira com vírgula
   * Ex: 4.50 → "4,50"
   */
  const formatMoneyBR = (value: number): string => {
    return value.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  /**
   * Valida se o valor é um número válido (aceita vírgula ou ponto)
   * Ex: "4,50" ou "4.50" → true
   */
  const isValidMoney = (value: string): boolean => {
    if (!value) return false;
    const num = parseMoneyBR(value);
    return !isNaN(num) && num >= 0;
  };

  /**
   * Formata valor para exibição com símbolo R$
   * Ex: 4.50 → "R$ 4,50"
   */
  const formatMoneyDisplay = (value: number): string => {
    return `R$ ${formatMoneyBR(value)}`;
  };

  /**
   * Converte entrada do usuário (com vírgula) para formato de envio (com ponto)
   * Ex: "4,50" → "4.50"
   */
  const normalizeMoneyForAPI = (value: string): string => {
    if (!value) return "0.00";
    const num = parseMoneyBR(value);
    return num.toFixed(2);
  };

  /**
   * Valida e formata entrada do usuário em tempo real
   * Aceita apenas números, vírgula e ponto
   */
  const sanitizeMoneyInput = (value: string): string => {
    // Remove caracteres inválidos, mantém apenas números, vírgula e ponto
    const sanitized = value.replace(/[^\d,\.]/g, "");
    
    // Se houver múltiplas vírgulas/pontos, mantém apenas a última
    const parts = sanitized.split(/[,\.]/);
    if (parts.length > 2) {
      return parts.slice(0, -1).join("") + "," + parts[parts.length - 1];
    }
    
    return sanitized;
  };

  /**
   * Calcula total com múltiplos itens
   * Ex: [4.50, 2.75, 3.00] → 10.25
   */
  const calculateTotal = (values: number[]): number => {
    return values.reduce((sum, val) => sum + val, 0);
  };

  /**
   * Calcula margem de lucro
   * Ex: custo=2.00, preço=4.50 → 125%
   */
  const calculateMargin = (cost: number, price: number): number => {
    if (cost === 0) return 0;
    return ((price - cost) / cost) * 100;
  };

  /**
   * Calcula preço final com margem desejada
   * Ex: custo=2.00, margem=50% → 3.00
   */
  const calculatePriceWithMargin = (cost: number, marginPercent: number): number => {
    return cost * (1 + marginPercent / 100);
  };

  return useMemo(
    () => ({
      parseMoneyBR,
      formatMoneyBR,
      isValidMoney,
      formatMoneyDisplay,
      normalizeMoneyForAPI,
      sanitizeMoneyInput,
      calculateTotal,
      calculateMargin,
      calculatePriceWithMargin,
    }),
    []
  );
}
