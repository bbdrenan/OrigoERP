import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SaleItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Sale {
  id: string;
  customerId: string;
  items: SaleItem[];
  total: number;
  discount: number;
  tax: number;
  paymentMethod: 'cash' | 'card' | 'pix' | 'check';
  status: 'pending' | 'completed' | 'cancelled';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface SalesContextType {
  sales: Sale[];
  loading: boolean;
  addSale: (sale: Omit<Sale, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSale: (id: string, sale: Partial<Sale>) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;
  getSale: (id: string) => Sale | undefined;
  getSalesByDate: (startDate: string, endDate: string) => Sale[];
  loadSales: () => Promise<void>;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export function SalesProvider({ children }: { children: React.ReactNode }) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem('sales');
      if (data) {
        setSales(JSON.parse(data));
      }
    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSale = async (sale: Omit<Sale, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newSale: Sale = {
        ...sale,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [...sales, newSale];
      setSales(updated);
      await AsyncStorage.setItem('sales', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao adicionar venda:', error);
      throw error;
    }
  };

  const updateSale = async (id: string, updates: Partial<Sale>) => {
    try {
      const updated = sales.map((s) =>
        s.id === id
          ? { ...s, ...updates, updatedAt: new Date().toISOString() }
          : s
      );
      setSales(updated);
      await AsyncStorage.setItem('sales', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao atualizar venda:', error);
      throw error;
    }
  };

  const deleteSale = async (id: string) => {
    try {
      const updated = sales.filter((s) => s.id !== id);
      setSales(updated);
      await AsyncStorage.setItem('sales', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao deletar venda:', error);
      throw error;
    }
  };

  const getSale = (id: string) => {
    return sales.find((s) => s.id === id);
  };

  const getSalesByDate = (startDate: string, endDate: string) => {
    return sales.filter((s) => {
      const saleDate = new Date(s.createdAt);
      return saleDate >= new Date(startDate) && saleDate <= new Date(endDate);
    });
  };

  return (
    <SalesContext.Provider
      value={{
        sales,
        loading,
        addSale,
        updateSale,
        deleteSale,
        getSale,
        getSalesByDate,
        loadSales,
      }}
    >
      {children}
    </SalesContext.Provider>
  );
}

export function useSales() {
  const context = useContext(SalesContext);
  if (!context) {
    throw new Error('useSales deve ser usado dentro de SalesProvider');
  }
  return context;
}
