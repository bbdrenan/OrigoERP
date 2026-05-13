import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpfCnpj: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  totalPurchases: number;
  totalSpent: number;
  lastPurchaseDate: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface CustomersContextType {
  customers: Customer[];
  loading: boolean;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalPurchases' | 'totalSpent' | 'lastPurchaseDate'>) => Promise<void>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  getCustomer: (id: string) => Customer | undefined;
  searchCustomers: (query: string) => Customer[];
  loadCustomers: () => Promise<void>;
}

const CustomersContext = createContext<CustomersContextType | undefined>(undefined);

export function CustomersProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem('customers');
      if (data) {
        setCustomers(JSON.parse(data));
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const addCustomer = async (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalPurchases' | 'totalSpent' | 'lastPurchaseDate'>) => {
    try {
      const newCustomer: Customer = {
        ...customer,
        id: Date.now().toString(),
        totalPurchases: 0,
        totalSpent: 0,
        lastPurchaseDate: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [...customers, newCustomer];
      setCustomers(updated);
      await AsyncStorage.setItem('customers', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao adicionar cliente:', error);
      throw error;
    }
  };

  const updateCustomer = async (id: string, updates: Partial<Customer>) => {
    try {
      const updated = customers.map((c) =>
        c.id === id
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      );
      setCustomers(updated);
      await AsyncStorage.setItem('customers', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      throw error;
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      const updated = customers.filter((c) => c.id !== id);
      setCustomers(updated);
      await AsyncStorage.setItem('customers', JSON.stringify(updated));
    } catch (error) {
      console.error('Erro ao deletar cliente:', error);
      throw error;
    }
  };

  const getCustomer = (id: string) => {
    return customers.find((c) => c.id === id);
  };

  const searchCustomers = (query: string) => {
    const lowerQuery = query.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(lowerQuery) ||
        c.email.toLowerCase().includes(lowerQuery) ||
        c.phone.includes(query) ||
        c.cpfCnpj.includes(query)
    );
  };

  return (
    <CustomersContext.Provider
      value={{
        customers,
        loading,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        getCustomer,
        searchCustomers,
        loadCustomers,
      }}
    >
      {children}
    </CustomersContext.Provider>
  );
}

export function useCustomers() {
  const context = useContext(CustomersContext);
  if (!context) {
    throw new Error('useCustomers deve ser usado dentro de CustomersProvider');
  }
  return context;
}
