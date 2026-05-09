import { useMemo } from "react";

export interface UnitConversion {
  from: string;
  to: string;
  factor: number;
}

// Conversões padrão entre unidades
const UNIT_CONVERSIONS: UnitConversion[] = [
  // Peso
  { from: "kg", to: "g", factor: 1000 },
  { from: "g", to: "kg", factor: 0.001 },

  // Volume
  { from: "L", to: "ml", factor: 1000 },
  { from: "ml", to: "L", factor: 0.001 },

  // Comprimento
  { from: "m", to: "cm", factor: 100 },
  { from: "cm", to: "m", factor: 0.01 },
];

export function useUnitValidation() {
  /**
   * Valida se a quantidade está dentro dos limites
   */
  const validateQuantity = (
    quantity: number,
    minStock: number,
    maxStock?: number
  ): { valid: boolean; message?: string } => {
    if (quantity < 0) {
      return { valid: false, message: "Quantidade não pode ser negativa" };
    }

    if (quantity < minStock) {
      return {
        valid: false,
        message: `Quantidade abaixo do estoque mínimo (${minStock})`,
      };
    }

    if (maxStock && quantity > maxStock) {
      return {
        valid: false,
        message: `Quantidade acima do estoque máximo (${maxStock})`,
      };
    }

    return { valid: true };
  };

  /**
   * Converte quantidade entre unidades
   */
  const convertQuantity = (
    quantity: number,
    fromUnit: string,
    toUnit: string
  ): number | null => {
    if (fromUnit === toUnit) return quantity;

    const conversion = UNIT_CONVERSIONS.find(
      (c) => c.from === fromUnit && c.to === toUnit
    );

    if (!conversion) {
      return null; // Conversão não suportada
    }

    return quantity * conversion.factor;
  };

  /**
   * Valida se duas unidades são compatíveis para conversão
   */
  const areUnitsCompatible = (unit1: string, unit2: string): boolean => {
    if (unit1 === unit2) return true;

    return UNIT_CONVERSIONS.some(
      (c) =>
        (c.from === unit1 && c.to === unit2) ||
        (c.from === unit2 && c.to === unit1)
    );
  };

  /**
   * Calcula o total de uma venda com unidades de medida
   */
  const calculateSaleTotal = (
    items: Array<{
      quantity: number;
      unitPrice: number;
    }>
  ): number => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  /**
   * Valida se o produto tem estoque suficiente
   */
  const validateStock = (
    currentStock: number,
    requestedQuantity: number,
    unit: string
  ): { hasStock: boolean; message?: string } => {
    if (currentStock < requestedQuantity) {
      return {
        hasStock: false,
        message: `Estoque insuficiente. Disponível: ${currentStock} ${unit}`,
      };
    }

    return { hasStock: true };
  };

  /**
   * Formata quantidade com unidade para exibição
   */
  const formatQuantityWithUnit = (quantity: number, unit: string): string => {
    return `${quantity.toFixed(3).replace(/\.?0+$/, "")} ${unit}`;
  };

  /**
   * Valida se a quantidade é um número válido
   */
  const isValidQuantity = (value: string): boolean => {
    const num = parseFloat(value);
    return !isNaN(num) && num >= 0;
  };

  return useMemo(
    () => ({
      validateQuantity,
      convertQuantity,
      areUnitsCompatible,
      calculateSaleTotal,
      validateStock,
      formatQuantityWithUnit,
      isValidQuantity,
    }),
    []
  );
}
