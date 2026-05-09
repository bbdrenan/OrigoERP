import { useState, useMemo } from 'react';
import { useFinancialIndicators } from './use-financial-indicators';

export interface BreakEvenSimulation {
  scenario: string;
  fixedCostsChange: number; // % de mudança
  marginChange: number; // % de mudança
  originalPE: number;
  simulatedPE: number;
  difference: number;
  percentageChange: number;
}

export function useBreakEvenSimulator() {
  const indicators = useFinancialIndicators();
  const [fixedCostsChange, setFixedCostsChange] = useState(0); // % de mudança
  const [marginChange, setMarginChange] = useState(0); // % de mudança

  const simulation = useMemo(() => {
    // Valores originais
    const originalPE = indicators.breakEvenPoint;

    // Simular mudanças
    // Nota: Como não temos acesso direto aos custos fixos e margem no hook,
    // usamos uma aproximação baseada no PE atual
    // PE = Custos Fixos / Margem%
    // Se aumentarmos custos fixos em X%, PE aumenta em X%
    // Se diminuirmos margem em X%, PE aumenta em X%

    const fixedCostsMultiplier = 1 + fixedCostsChange / 100;
    const marginMultiplier = 1 - marginChange / 100; // Redução de margem aumenta PE

    // Simular novo PE
    const simulatedPE = (originalPE * fixedCostsMultiplier) / marginMultiplier;

    const difference = simulatedPE - originalPE;
    const percentageChange = originalPE > 0 ? (difference / originalPE) * 100 : 0;

    return {
      originalPE,
      simulatedPE,
      difference,
      percentageChange,
      fixedCostsChange,
      marginChange,
    };
  }, [indicators.breakEvenPoint, fixedCostsChange, marginChange]);

  return {
    simulation,
    setFixedCostsChange,
    setMarginChange,
  };
}
