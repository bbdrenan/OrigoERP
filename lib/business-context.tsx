import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BusinessSize,
  Product,
  Sale,
  Customer,
  BusinessConfig,
  Expense,
  ProductChangeLog,
} from '@/shared/types';

export interface BusinessState {
  config: BusinessConfig | null;
  products: Product[];
  sales: Sale[];
  customers: Customer[];
  expenses: Expense[];
  productChangeLogs: ProductChangeLog[];
  isLoading: boolean;
  error: string | null;
}

const initialState: BusinessState = {
  config: null,
  products: [],
  sales: [],
  customers: [],
  expenses: [],
  productChangeLogs: [],
  isLoading: true,
  error: null,
};

export type BusinessAction =
  | { type: 'SET_CONFIG'; payload: BusinessConfig }
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'SET_SALES'; payload: Sale[] }
  | { type: 'ADD_SALE'; payload: Sale }
  | { type: 'DELETE_SALE'; payload: string }
  | { type: 'SET_CUSTOMERS'; payload: Customer[] }
  | { type: 'ADD_CUSTOMER'; payload: Customer }
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'ADD_PRODUCT_CHANGE_LOG'; payload: ProductChangeLog }
  | { type: 'SET_PRODUCT_CHANGE_LOGS'; payload: ProductChangeLog[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' };

function businessReducer(state: BusinessState, action: BusinessAction): BusinessState {
  switch (action.type) {
    case 'SET_CONFIG':
      return { ...state, config: action.payload };
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload };
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
      };
    case 'SET_SALES':
      return { ...state, sales: action.payload };
    case 'ADD_SALE':
      return { ...state, sales: [...state.sales, action.payload] };
    case 'DELETE_SALE':
      return {
        ...state,
        sales: state.sales.filter((s) => s.id !== action.payload),
      };
    case 'SET_CUSTOMERS':
      return { ...state, customers: action.payload };
    case 'ADD_CUSTOMER':
      return { ...state, customers: [...state.customers, action.payload] };
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map((e) => (e.id === action.payload.id ? action.payload : e)),
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.payload),
      };
    case 'ADD_PRODUCT_CHANGE_LOG':
      return {
        ...state,
        productChangeLogs: [...state.productChangeLogs, action.payload],
      };
    case 'SET_PRODUCT_CHANGE_LOGS':
      return { ...state, productChangeLogs: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const BusinessContext = createContext<{
  state: BusinessState;
  dispatch: React.Dispatch<BusinessAction>;
} | undefined>(undefined);

export function BusinessProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(businessReducer, initialState);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!state.isLoading && state.config) {
      saveData();
    }
  }, [state.products, state.sales, state.customers, state.expenses, state.config]);

  const loadData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const [configData, productsData, salesData, customersData, expensesData] = await Promise.all([
        AsyncStorage.getItem('business_config'),
        AsyncStorage.getItem('products'),
        AsyncStorage.getItem('sales'),
        AsyncStorage.getItem('customers'),
        AsyncStorage.getItem('expenses'),
      ]);

      if (configData) {
        dispatch({ type: 'SET_CONFIG', payload: JSON.parse(configData) });
      }

      if (productsData) {
        dispatch({ type: 'SET_PRODUCTS', payload: JSON.parse(productsData) });
      }

      if (salesData) {
        dispatch({ type: 'SET_SALES', payload: JSON.parse(salesData) });
      }

      if (customersData) {
        dispatch({ type: 'SET_CUSTOMERS', payload: JSON.parse(customersData) });
      }

      if (expensesData) {
        dispatch({ type: 'SET_EXPENSES', payload: JSON.parse(expensesData) });
      }

      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Erro ao carregar dados' });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const saveData = async () => {
    try {
      const savePromises = [
        AsyncStorage.setItem('products', JSON.stringify(state.products)),
        AsyncStorage.setItem('sales', JSON.stringify(state.sales)),
        AsyncStorage.setItem('customers', JSON.stringify(state.customers)),
        AsyncStorage.setItem('expenses', JSON.stringify(state.expenses)),
      ];

      if (state.config) {
        savePromises.push(AsyncStorage.setItem('business_config', JSON.stringify(state.config)));
      }

      await Promise.all(savePromises);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      console.error('Erro ao salvar dados:', errorMessage);
      dispatch({ type: 'SET_ERROR', payload: `Erro ao salvar dados: ${errorMessage}` });
      setTimeout(() => saveData(), 5000);
    }
  };

  return (
    <BusinessContext.Provider value={{ state, dispatch }}>
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness deve ser usado dentro de BusinessProvider');
  }
  return context;
}
