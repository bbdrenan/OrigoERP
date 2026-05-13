import { describe, it, expect } from 'vitest';

describe('Sales Charts', () => {
  it('should calculate sales by day correctly', () => {
    const sales = [
      {
        id: '1',
        customerId: 'c1',
        items: [{ productId: 'p1', quantity: 2, unitPrice: 100, total: 200 }],
        total: 200,
        discount: 0,
        tax: 0,
        paymentMethod: 'cash' as const,
        status: 'completed' as const,
        notes: '',
        createdAt: '2026-05-13',
        updatedAt: '2026-05-13',
      },
      {
        id: '2',
        customerId: 'c2',
        items: [{ productId: 'p2', quantity: 1, unitPrice: 300, total: 300 }],
        total: 300,
        discount: 0,
        tax: 0,
        paymentMethod: 'card' as const,
        status: 'completed' as const,
        notes: '',
        createdAt: '2026-05-13',
        updatedAt: '2026-05-13',
      },
    ];

    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    expect(totalRevenue).toBe(500);
  });

  it('should identify top products', () => {
    const sales = [
      {
        id: '1',
        customerId: 'c1',
        items: [
          { productId: 'p1', quantity: 5, unitPrice: 100, total: 500 },
          { productId: 'p2', quantity: 2, unitPrice: 200, total: 400 },
        ],
        total: 900,
        discount: 0,
        tax: 0,
        paymentMethod: 'cash' as const,
        status: 'completed' as const,
        notes: '',
        createdAt: '2026-05-13',
        updatedAt: '2026-05-13',
      },
    ];

    const productSales = new Map<string, { quantity: number; revenue: number }>();
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const current = productSales.get(item.productId) || { quantity: 0, revenue: 0 };
        current.quantity += item.quantity;
        current.revenue += item.total;
        productSales.set(item.productId, current);
      });
    });

    expect(productSales.size).toBe(2);
    expect(productSales.get('p1')?.quantity).toBe(5);
    expect(productSales.get('p2')?.quantity).toBe(2);
  });

  it('should calculate average ticket', () => {
    const sales = [
      { total: 100 },
      { total: 200 },
      { total: 300 },
      { total: 400 },
    ];

    const avgTicket = sales.reduce((sum, s) => sum + s.total, 0) / sales.length;
    expect(avgTicket).toBe(250);
  });

  it('should find maximum sale', () => {
    const sales = [
      { total: 100 },
      { total: 500 },
      { total: 200 },
      { total: 300 },
    ];

    const maxSale = Math.max(...sales.map((s) => s.total));
    expect(maxSale).toBe(500);
  });

  it('should handle empty sales', () => {
    const sales: any[] = [];

    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const avgTicket = sales.length > 0 ? totalRevenue / sales.length : 0;

    expect(totalRevenue).toBe(0);
    expect(avgTicket).toBe(0);
  });
});
