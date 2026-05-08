import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Serviço de persistência local com AsyncStorage
 * Salva dados localmente e sincroniza com Supabase quando disponível
 */

const STORAGE_KEYS = {
  PRODUCTS: 'reluiz_products',
  SALES: 'reluiz_sales',
  CUSTOMERS: 'reluiz_customers',
  EXPENSES: 'reluiz_expenses',
  BUSINESS_CONFIG: 'reluiz_business_config',
  LAST_SYNC: 'reluiz_last_sync',
};

export interface Product {
  id: string;
  name: string;
  sku: string;
  cost: number;
  salePrice: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: string;
  customerId: string;
  products: Array<{ productId: string; quantity: number; price: number }>;
  total: number;
  discount: number;
  paymentMethod: string;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessConfig {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  businessType: 'MEI' | 'ME' | 'EPP';
  monthlyFixedCosts: number;
  createdAt: string;
  updatedAt: string;
}

class LocalStorageService {
  /**
   * Salva produtos localmente
   */
  async saveProducts(products: Product[]) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.PRODUCTS,
        JSON.stringify(products)
      );
    } catch (error) {
      console.error('Erro ao salvar produtos:', error);
    }
  }

  /**
   * Carrega produtos do armazenamento local
   */
  async getProducts(): Promise<Product[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      return [];
    }
  }

  /**
   * Adiciona um novo produto
   */
  async addProduct(product: Product) {
    try {
      const products = await this.getProducts();
      products.push(product);
      await this.saveProducts(products);
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
    }
  }

  /**
   * Atualiza um produto
   */
  async updateProduct(id: string, updates: Partial<Product>) {
    try {
      const products = await this.getProducts();
      const index = products.findIndex(p => p.id === id);
      if (index !== -1) {
        products[index] = { ...products[index], ...updates, updatedAt: new Date().toISOString() };
        await this.saveProducts(products);
      }
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
    }
  }

  /**
   * Deleta um produto
   */
  async deleteProduct(id: string) {
    try {
      const products = await this.getProducts();
      const filtered = products.filter(p => p.id !== id);
      await this.saveProducts(filtered);
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
    }
  }

  /**
   * Salva vendas localmente
   */
  async saveSales(sales: Sale[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
    } catch (error) {
      console.error('Erro ao salvar vendas:', error);
    }
  }

  /**
   * Carrega vendas do armazenamento local
   */
  async getSales(): Promise<Sale[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SALES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
      return [];
    }
  }

  /**
   * Adiciona uma nova venda
   */
  async addSale(sale: Sale) {
    try {
      const sales = await this.getSales();
      sales.push(sale);
      await this.saveSales(sales);
    } catch (error) {
      console.error('Erro ao adicionar venda:', error);
    }
  }

  /**
   * Carrega clientes do armazenamento local
   */
  async getCustomers(): Promise<Customer[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      return [];
    }
  }

  /**
   * Salva clientes localmente
   */
  async saveCustomers(customers: Customer[]) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.CUSTOMERS,
        JSON.stringify(customers)
      );
    } catch (error) {
      console.error('Erro ao salvar clientes:', error);
    }
  }

  /**
   * Adiciona um novo cliente
   */
  async addCustomer(customer: Customer) {
    try {
      const customers = await this.getCustomers();
      customers.push(customer);
      await this.saveCustomers(customers);
    } catch (error) {
      console.error('Erro ao adicionar cliente:', error);
    }
  }

  /**
   * Carrega despesas do armazenamento local
   */
  async getExpenses(): Promise<Expense[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar despesas:', error);
      return [];
    }
  }

  /**
   * Salva despesas localmente
   */
  async saveExpenses(expenses: Expense[]) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.EXPENSES,
        JSON.stringify(expenses)
      );
    } catch (error) {
      console.error('Erro ao salvar despesas:', error);
    }
  }

  /**
   * Adiciona uma nova despesa
   */
  async addExpense(expense: Expense) {
    try {
      const expenses = await this.getExpenses();
      expenses.push(expense);
      await this.saveExpenses(expenses);
    } catch (error) {
      console.error('Erro ao adicionar despesa:', error);
    }
  }

  /**
   * Carrega configuração do negócio
   */
  async getBusinessConfig(): Promise<BusinessConfig | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.BUSINESS_CONFIG);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
      return null;
    }
  }

  /**
   * Salva configuração do negócio
   */
  async saveBusinessConfig(config: BusinessConfig) {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.BUSINESS_CONFIG,
        JSON.stringify(config)
      );
    } catch (error) {
      console.error('Erro ao salvar configuração:', error);
    }
  }

  /**
   * Atualiza última sincronização
   */
  async updateLastSync() {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.LAST_SYNC,
        new Date().toISOString()
      );
    } catch (error) {
      console.error('Erro ao atualizar última sincronização:', error);
    }
  }

  /**
   * Obtém última sincronização
   */
  async getLastSync(): Promise<Date | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return data ? new Date(data) : null;
    } catch (error) {
      console.error('Erro ao obter última sincronização:', error);
      return null;
    }
  }

  /**
   * Limpa todos os dados locais (CUIDADO!)
   */
  async clearAll() {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
    }
  }

  /**
   * Obtém tamanho total de dados armazenados
   */
  async getStorageSize(): Promise<number> {
    try {
      let totalSize = 0;
      for (const key of Object.values(STORAGE_KEYS)) {
        const data = await AsyncStorage.getItem(key);
        if (data) {
          totalSize += data.length;
        }
      }
      return totalSize;
    } catch (error) {
      console.error('Erro ao calcular tamanho:', error);
      return 0;
    }
  }
}

export const localStorageService = new LocalStorageService();
