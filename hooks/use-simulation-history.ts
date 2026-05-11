import { useCallback, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Simulation {
  id: string;
  timestamp: string;
  nome: string;
  custos_fixos: number;
  margem_contribuicao_percent: number;
  pe_calculado: number;
  notas: string;
  resultado_esperado: 'otimista' | 'realista' | 'pessimista';
}

const SIMULATIONS_KEY = 'origo_pe_simulations';
const MAX_SIMULATIONS = 5;

export function useSimulationHistory() {
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [loading, setLoading] = useState(false);

  // Carregar simulações do AsyncStorage
  const loadSimulations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem(SIMULATIONS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        setSimulations(parsed);
      }
    } catch (error) {
      console.error('Erro ao carregar simulações:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Salvar nova simulação
  const saveSimulation = useCallback(
    async (
      nome: string,
      custos_fixos: number,
      margem_contribuicao_percent: number,
      notas: string = '',
      resultado_esperado: 'otimista' | 'realista' | 'pessimista' = 'realista'
    ) => {
      try {
        const pe_calculado = custos_fixos / (margem_contribuicao_percent / 100);

        const newSimulation: Simulation = {
          id: `sim_${Date.now()}`,
          timestamp: new Date().toISOString(),
          nome,
          custos_fixos,
          margem_contribuicao_percent,
          pe_calculado,
          notas,
          resultado_esperado,
        };

        // Manter apenas as últimas 5 simulações
        const updated = [newSimulation, ...simulations].slice(0, MAX_SIMULATIONS);
        setSimulations(updated);

        // Salvar no AsyncStorage
        await AsyncStorage.setItem(SIMULATIONS_KEY, JSON.stringify(updated));

        return newSimulation;
      } catch (error) {
        console.error('Erro ao salvar simulação:', error);
        throw error;
      }
    },
    [simulations]
  );

  // Deletar simulação
  const deleteSimulation = useCallback(
    async (id: string) => {
      try {
        const updated = simulations.filter(sim => sim.id !== id);
        setSimulations(updated);

        await AsyncStorage.setItem(SIMULATIONS_KEY, JSON.stringify(updated));
        return true;
      } catch (error) {
        console.error('Erro ao deletar simulação:', error);
        return false;
      }
    },
    [simulations]
  );

  // Comparar duas simulações
  const compareSimulations = useCallback((sim1: Simulation, sim2: Simulation) => {
    const diferenca = sim2.pe_calculado - sim1.pe_calculado;
    const percentual = (diferenca / sim1.pe_calculado) * 100;

    return {
      diferenca,
      percentual,
      aumentou: diferenca > 0,
    };
  }, []);

  // Obter insights das simulações
  const getInsights = useCallback(() => {
    if (simulations.length === 0) return null;

    const pe_values = simulations.map(s => s.pe_calculado);
    const media = pe_values.reduce((a, b) => a + b, 0) / pe_values.length;
    const minimo = Math.min(...pe_values);
    const maximo = Math.max(...pe_values);

    const otimistas = simulations.filter(s => s.resultado_esperado === 'otimista').length;
    const realistas = simulations.filter(s => s.resultado_esperado === 'realista').length;
    const pessimistas = simulations.filter(s => s.resultado_esperado === 'pessimista').length;

    return {
      media,
      minimo,
      maximo,
      variacao: maximo - minimo,
      distribuicao: { otimistas, realistas, pessimistas },
      tendencia: simulations[0].pe_calculado > media ? 'aumentando' : 'diminuindo',
    };
  }, [simulations]);

  // Exportar simulações em JSON
  const exportSimulations = useCallback(() => {
    return JSON.stringify(
      {
        data: simulations,
        timestamp: new Date().toISOString(),
        total: simulations.length,
      },
      null,
      2
    );
  }, [simulations]);

  // Carregar simulações ao montar
  useEffect(() => {
    loadSimulations();
  }, [loadSimulations]);

  return {
    simulations,
    loading,
    saveSimulation,
    deleteSimulation,
    compareSimulations,
    getInsights,
    exportSimulations,
    loadSimulations,
  };
}
