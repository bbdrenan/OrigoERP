import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ProductGoal {
  productId: string;
  productName: string;
  targetQuantity: number;
  targetRevenue: number;
  period: 'week' | 'month' | 'quarter' | 'year';
  startDate: Date;
  endDate: Date;
  currentQuantity: number;
  currentRevenue: number;
  createdAt: Date;
}

export function useProductGoals() {
  const [goals, setGoals] = useState<ProductGoal[]>([]);

  const loadGoals = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('product_goals');
      if (stored) {
        const parsed = JSON.parse(stored).map((goal: any) => ({
          ...goal,
          startDate: new Date(goal.startDate),
          endDate: new Date(goal.endDate),
          createdAt: new Date(goal.createdAt),
        }));
        setGoals(parsed);
        return parsed;
      }
      return [];
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
      return [];
    }
  }, []);

  const addGoal = useCallback(async (goal: Omit<ProductGoal, 'createdAt'>) => {
    try {
      const newGoal: ProductGoal = {
        ...goal,
        createdAt: new Date(),
      };

      const stored = await AsyncStorage.getItem('product_goals');
      const allGoals = stored ? JSON.parse(stored) : [];
      allGoals.push(newGoal);

      await AsyncStorage.setItem('product_goals', JSON.stringify(allGoals));
      setGoals(allGoals);
      return newGoal;
    } catch (error) {
      console.error('Erro ao adicionar meta:', error);
      return null;
    }
  }, []);

  const updateGoal = useCallback(
    async (productId: string, updates: Partial<ProductGoal>) => {
      try {
        const updated = goals.map((g) =>
          g.productId === productId ? { ...g, ...updates } : g
        );

        await AsyncStorage.setItem('product_goals', JSON.stringify(updated));
        setGoals(updated);
        return updated.find((g) => g.productId === productId);
      } catch (error) {
        console.error('Erro ao atualizar meta:', error);
        return null;
      }
    },
    [goals]
  );

  const deleteGoal = useCallback(async (productId: string) => {
    try {
      const updated = goals.filter((g) => g.productId !== productId);
      await AsyncStorage.setItem('product_goals', JSON.stringify(updated));
      setGoals(updated);
    } catch (error) {
      console.error('Erro ao deletar meta:', error);
    }
  }, [goals]);

  const getGoalProgress = useCallback((productId: string) => {
    const goal = goals.find((g) => g.productId === productId);
    if (!goal) return null;

    const quantityProgress = (goal.currentQuantity / goal.targetQuantity) * 100;
    const revenueProgress = (goal.currentRevenue / goal.targetRevenue) * 100;
    const isAchieved = quantityProgress >= 100 && revenueProgress >= 100;

    return {
      quantityProgress: Math.min(100, quantityProgress),
      revenueProgress: Math.min(100, revenueProgress),
      isAchieved,
      daysRemaining: Math.ceil(
        (goal.endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      ),
    };
  }, [goals]);

  return {
    goals,
    loadGoals,
    addGoal,
    updateGoal,
    deleteGoal,
    getGoalProgress,
  };
}
