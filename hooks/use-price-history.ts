import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PriceHistoryEntry {
  productId: string;
  price: number;
  date: Date;
  changePercent?: number;
}

export function usePriceHistory() {
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>([]);

  const loadPriceHistory = useCallback(async (productId: string) => {
    try {
      const key = `price_history_${productId}`;
      const stored = await AsyncStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored).map((entry: any) => ({
          ...entry,
          date: new Date(entry.date),
        }));
        setPriceHistory(parsed);
        return parsed;
      }
      return [];
    } catch (error) {
      console.error('Erro ao carregar histórico de preços:', error);
      return [];
    }
  }, []);

  const addPriceEntry = useCallback(
    async (productId: string, newPrice: number, previousPrice?: number) => {
      try {
        const key = `price_history_${productId}`;
        const changePercent = previousPrice
          ? ((newPrice - previousPrice) / previousPrice) * 100
          : undefined;

        const entry: PriceHistoryEntry = {
          productId,
          price: newPrice,
          date: new Date(),
          changePercent,
        };

        const stored = await AsyncStorage.getItem(key);
        const history = stored ? JSON.parse(stored) : [];
        history.push(entry);

        // Manter apenas últimos 12 meses
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        const filtered = history.filter(
          (h: any) => new Date(h.date) > oneYearAgo
        );

        await AsyncStorage.setItem(key, JSON.stringify(filtered));
        setPriceHistory(filtered);
        return entry;
      } catch (error) {
        console.error('Erro ao adicionar entrada de preço:', error);
        return null;
      }
    },
    []
  );

  const getPriceStats = useCallback((productId: string) => {
    if (priceHistory.length === 0) {
      return {
        currentPrice: 0,
        minPrice: 0,
        maxPrice: 0,
        avgPrice: 0,
        trend: 'stable' as const,
        changePercent: 0,
      };
    }

    const prices = priceHistory.map((h) => h.price);
    const currentPrice = prices[prices.length - 1];
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

    const firstPrice = prices[0];
    const changePercent = ((currentPrice - firstPrice) / firstPrice) * 100;
    const trend =
      changePercent > 5 ? ('up' as const) :
      changePercent < -5 ? ('down' as const) :
      ('stable' as const);

    return {
      currentPrice,
      minPrice,
      maxPrice,
      avgPrice,
      trend,
      changePercent,
    };
  }, [priceHistory]);

  return {
    priceHistory,
    loadPriceHistory,
    addPriceEntry,
    getPriceStats,
  };
}
