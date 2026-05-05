import { useBusiness } from '@/lib/business-context';
import { useCallback } from 'react';
import { Product, Sale, Customer, Expense, ProductCategory, StockType, ExpenseCategory, ExpenseFrequency, SaleItem } from '@/shared/types';

export function useDemoMode() {
  const { dispatch } = useBusiness();

  const loadDemoData = useCallback(() => {
    // Dados de exemplo para demonstração
    const demoProducts: Product[] = [
      {
        id: '1',
        name: 'Notebook Dell',
        sku: 'NB-DELL-001',
        costPrice: 1500,
        salePrice: 2500,
        currentStock: 15,
        minimumStock: 5,
        maximumStock: 30,
        category: ProductCategory.PRODUCT,
        stockType: StockType.PRODUCT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        name: 'Mouse Logitech',
        sku: 'MS-LOG-001',
        costPrice: 50,
        salePrice: 120,
        currentStock: 45,
        minimumStock: 10,
        maximumStock: 100,
        category: ProductCategory.PRODUCT,
        stockType: StockType.PRODUCT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '3',
        name: 'Teclado Mecânico',
        sku: 'KB-MEC-001',
        costPrice: 150,
        salePrice: 350,
        currentStock: 20,
        minimumStock: 5,
        maximumStock: 50,
        category: ProductCategory.PRODUCT,
        stockType: StockType.PRODUCT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '4',
        name: 'Monitor LG 24"',
        sku: 'MON-LG-001',
        costPrice: 600,
        salePrice: 1200,
        currentStock: 8,
        minimumStock: 3,
        maximumStock: 20,
        category: ProductCategory.PRODUCT,
        stockType: StockType.PRODUCT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '5',
        name: 'Webcam HD',
        sku: 'WC-HD-001',
        costPrice: 80,
        salePrice: 200,
        currentStock: 30,
        minimumStock: 10,
        maximumStock: 80,
        category: ProductCategory.PRODUCT,
        stockType: StockType.PRODUCT,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const demoCustomers: Customer[] = [
      {
        id: '1',
        name: 'João Silva',
        email: 'joao@email.com',
        phone: '11999999999',
        totalSpent: 2500,
        totalPurchases: 1,
        averageTicket: 2500,
        createdAt: new Date(),
      },
      {
        id: '2',
        name: 'Maria Santos',
        email: 'maria@email.com',
        phone: '11988888888',
        totalSpent: 470,
        totalPurchases: 1,
        averageTicket: 470,
        createdAt: new Date(),
      },
      {
        id: '3',
        name: 'Pedro Costa',
        email: 'pedro@email.com',
        phone: '11977777777',
        totalSpent: 1200,
        totalPurchases: 1,
        averageTicket: 1200,
        createdAt: new Date(),
      },
      {
        id: '4',
        name: 'Ana Oliveira',
        email: 'ana@email.com',
        phone: '11966666666',
        totalSpent: 0,
        totalPurchases: 0,
        averageTicket: 0,
        createdAt: new Date(),
      },
      {
        id: '5',
        name: 'Carlos Mendes',
        email: 'carlos@email.com',
        phone: '11955555555',
        totalSpent: 0,
        totalPurchases: 0,
        averageTicket: 0,
        createdAt: new Date(),
      },
    ];

    const demoSales: Sale[] = [
      {
        id: '1',
        customerId: '1',
        items: [
          {
            productId: '1',
            productName: 'Notebook Dell',
            quantity: 1,
            unitPrice: 2500,
            unitCost: 1500,
            subtotal: 2500,
            profit: 1000,
          },
        ] as SaleItem[],
        subtotal: 2500,
        total: 2500,
        totalCost: 1500,
        totalProfit: 1000,
        profitMargin: 40,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        id: '2',
        customerId: '2',
        items: [
          {
            productId: '2',
            productName: 'Mouse Logitech',
            quantity: 2,
            unitPrice: 120,
            unitCost: 50,
            subtotal: 240,
            profit: 140,
          },
          {
            productId: '3',
            productName: 'Teclado Mecânico',
            quantity: 1,
            unitPrice: 350,
            unitCost: 150,
            subtotal: 350,
            profit: 200,
          },
        ] as SaleItem[],
        subtotal: 590,
        total: 590,
        totalCost: 250,
        totalProfit: 340,
        profitMargin: 57.6,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        id: '3',
        customerId: '3',
        items: [
          {
            productId: '4',
            productName: 'Monitor LG 24"',
            quantity: 1,
            unitPrice: 1200,
            unitCost: 600,
            subtotal: 1200,
            profit: 600,
          },
        ] as SaleItem[],
        subtotal: 1200,
        total: 1200,
        totalCost: 600,
        totalProfit: 600,
        profitMargin: 50,
        createdAt: new Date(),
      },
    ];

    const demoExpenses: Expense[] = [
      {
        id: '1',
        name: 'Aluguel',
        amount: 3000,
        category: ExpenseCategory.RENT,
        frequency: ExpenseFrequency.MONTHLY,
        isActive: true,
        dueDay: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        name: 'Internet',
        amount: 150,
        category: ExpenseCategory.UTILITIES,
        frequency: ExpenseFrequency.MONTHLY,
        isActive: true,
        dueDay: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '3',
        name: 'Salários',
        amount: 5000,
        category: ExpenseCategory.SALARIES,
        frequency: ExpenseFrequency.MONTHLY,
        isActive: true,
        dueDay: 25,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Dispatch actions para carregar dados de demo
    dispatch({ type: 'SET_PRODUCTS', payload: demoProducts });
    dispatch({ type: 'SET_CUSTOMERS', payload: demoCustomers });
    dispatch({ type: 'SET_SALES', payload: demoSales });
    dispatch({ type: 'SET_EXPENSES', payload: demoExpenses });
  }, [dispatch]);

  return { loadDemoData };
}
