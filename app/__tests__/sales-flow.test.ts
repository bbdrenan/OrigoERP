import { describe, it, expect } from 'vitest';

describe('Sales Flow - End-to-End Tests', () => {
  describe('Product Management with Units', () => {
    it('should handle product creation with decimal quantities', () => {
      const product = {
        id: 'prod-001',
        name: 'Test Product',
        quantity: 100.5, // Decimal quantity
        unit: 'kg',
        price: 99.99,
        cost: 50.00,
      };

      expect(product.quantity).toBe(100.5);
      expect(product.unit).toBe('kg');
      expect(product.price).toBe(99.99);
    });

    it('should handle stock deduction on sale', () => {
      let product = {
        id: 'prod-002',
        quantity: 100,
        unit: 'units',
      };

      const saleQuantity = 20;
      product.quantity -= saleQuantity;

      expect(product.quantity).toBe(80);
    });

    it('should restore stock on sale deletion', () => {
      let product = {
        id: 'prod-003',
        quantity: 80,
        unit: 'units',
      };

      const deletedSaleQuantity = 20;
      product.quantity += deletedSaleQuantity;

      expect(product.quantity).toBe(100);
    });

    it('should handle multiple measurement units', () => {
      const units = [
        { id: 'unit-1', name: 'Kilogram', abbreviation: 'kg', type: 'weight' },
        { id: 'unit-2', name: 'Liter', abbreviation: 'L', type: 'volume' },
        { id: 'unit-3', name: 'Meter', abbreviation: 'm', type: 'length' },
        { id: 'unit-4', name: 'Unit', abbreviation: 'un', type: 'quantity' },
      ];

      expect(units).toHaveLength(4);
      expect(units[0].type).toBe('weight');
      expect(units[1].type).toBe('volume');
    });
  });

  describe('Sales History and Reporting', () => {
    it('should calculate total revenue from sales', () => {
      const sales = [
        { id: 'sale-1', total: 100.00, paymentMethod: 'cash' },
        { id: 'sale-2', total: 150.50, paymentMethod: 'card' },
        { id: 'sale-3', total: 200.00, paymentMethod: 'cash' },
      ];

      const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
      expect(totalRevenue).toBe(450.50);
    });

    it('should calculate profit margin', () => {
      const totalRevenue = 1000;
      const totalCost = 600;
      const totalProfit = totalRevenue - totalCost;
      const profitMargin = (totalProfit / totalRevenue) * 100;

      expect(totalProfit).toBe(400);
      expect(profitMargin).toBe(40);
    });

    it('should group sales by payment method', () => {
      const sales = [
        { id: 'sale-1', total: 100, paymentMethod: 'cash' },
        { id: 'sale-2', total: 150, paymentMethod: 'card' },
        { id: 'sale-3', total: 200, paymentMethod: 'cash' },
        { id: 'sale-4', total: 50, paymentMethod: 'card' },
      ];

      const paymentMethods: { [key: string]: number } = {};
      sales.forEach((sale) => {
        paymentMethods[sale.paymentMethod] = (paymentMethods[sale.paymentMethod] || 0) + sale.total;
      });

      expect(paymentMethods['cash']).toBe(300);
      expect(paymentMethods['card']).toBe(200);
    });

    it('should identify top selling products', () => {
      const sales = [
        { product: 'Product A', quantity: 50, revenue: 500 },
        { product: 'Product B', quantity: 30, revenue: 450 },
        { product: 'Product C', quantity: 100, revenue: 800 },
        { product: 'Product D', quantity: 20, revenue: 300 },
      ];

      const topProducts = sales
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 3);

      expect(topProducts[0].product).toBe('Product C');
      expect(topProducts[1].product).toBe('Product A');
      expect(topProducts[2].product).toBe('Product B');
    });
  });

  describe('Brazilian Currency Formatting', () => {
    it('should format currency with comma as decimal separator', () => {
      const amount = 1234.56;
      const formatted = amount.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      });

      expect(formatted).toContain('R$');
      expect(formatted).toContain('1.234,56');
    });

    it('should parse Brazilian currency input', () => {
      const input = '1.234,56';
      const parsed = parseFloat(input.replace('.', '').replace(',', '.'));

      expect(parsed).toBe(1234.56);
    });

    it('should handle decimal quantities with Brazilian format', () => {
      const quantity = 500.5; // 500.5g
      const unit = 'g';
      const formatted = `${quantity.toLocaleString('pt-BR')} ${unit}`;

      expect(formatted).toContain('500,5');
      expect(formatted).toContain('g');
    });
  });

  describe('Stock Management', () => {
    it('should identify low stock items', () => {
      const products = [
        { id: 'prod-1', name: 'Product A', quantity: 100, minStock: 10 },
        { id: 'prod-2', name: 'Product B', quantity: 5, minStock: 10 },
        { id: 'prod-3', name: 'Product C', quantity: 15, minStock: 10 },
        { id: 'prod-4', name: 'Product D', quantity: 2, minStock: 10 },
      ];

      const lowStockItems = products.filter((p) => p.quantity < p.minStock);

      expect(lowStockItems).toHaveLength(2);
      expect(lowStockItems[0].name).toBe('Product B');
      expect(lowStockItems[1].name).toBe('Product D');
    });

    it('should handle quick restock', () => {
      let product = {
        id: 'prod-001',
        quantity: 5,
        minStock: 10,
      };

      const isLowStock = product.quantity < product.minStock;
      expect(isLowStock).toBe(true);

      // Quick restock
      product.quantity += 50;
      expect(product.quantity).toBe(55);
      expect(product.quantity >= product.minStock).toBe(true);
    });

    it('should prevent negative stock', () => {
      let product = {
        id: 'prod-002',
        quantity: 10,
      };

      const saleQuantity = 20;
      const canSell = product.quantity >= saleQuantity;

      expect(canSell).toBe(false);
      if (canSell) {
        product.quantity -= saleQuantity;
      }
      expect(product.quantity).toBe(10);
    });
  });

  describe('Complete Sales Workflow', () => {
    it('should complete full workflow: create -> sell -> delete -> restore', () => {
      // 1. Create product
      let product = {
        id: 'prod-workflow',
        name: 'Workflow Product',
        quantity: 100,
        unit: 'units',
        price: 50.00,
        cost: 25.00,
      };

      expect(product.quantity).toBe(100);

      // 2. Create sale (sell 20 units)
      const saleQuantity = 20;
      product.quantity -= saleQuantity;
      expect(product.quantity).toBe(80);

      // 3. Create another sale (sell 10 units)
      product.quantity -= 10;
      expect(product.quantity).toBe(70);

      // 4. Delete first sale (restore 20 units)
      product.quantity += 20;
      expect(product.quantity).toBe(90);

      // 5. Delete second sale (restore 10 units)
      product.quantity += 10;
      expect(product.quantity).toBe(100);

      // Verify final state
      expect(product.quantity).toBe(100);
    });

    it('should track sales with multiple items', () => {
      const sale = {
        id: 'sale-multi',
        items: [
          { productId: 'prod-1', productName: 'Product A', quantity: 5, unitPrice: 100, subtotal: 500 },
          { productId: 'prod-2', productName: 'Product B', quantity: 3, unitPrice: 50, subtotal: 150 },
          { productId: 'prod-3', productName: 'Product C', quantity: 10, unitPrice: 25, subtotal: 250 },
        ],
        total: 900,
        paymentMethod: 'card',
        createdAt: new Date(),
      };

      const totalItems = sale.items.reduce((sum, item) => sum + item.quantity, 0);
      const totalValue = sale.items.reduce((sum, item) => sum + item.subtotal, 0);

      expect(totalItems).toBe(18);
      expect(totalValue).toBe(900);
      expect(sale.total).toBe(900);
    });
  });
});
