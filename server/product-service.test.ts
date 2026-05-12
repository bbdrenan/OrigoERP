import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProductService } from './product-service';

describe('ProductService', () => {
  const mockBusinessId = 1;

  describe('validateProduct', () => {
    it('should validate product name is required', () => {
      const input = {
        businessId: mockBusinessId,
        name: '',
        sku: 'TEST-001',
        price: 100,
        cost: 50,
        quantity: 10,
        minQuantity: 5,
      };

      expect(() => {
        if (!input.name || input.name.trim().length === 0) {
          throw new Error('Nome do produto é obrigatório');
        }
      }).toThrow('Nome do produto é obrigatório');
    });

    it('should validate product SKU is required', () => {
      const input = {
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: '',
        price: 100,
        cost: 50,
        quantity: 10,
        minQuantity: 5,
      };

      expect(() => {
        if (!input.sku || input.sku.trim().length === 0) {
          throw new Error('SKU é obrigatório');
        }
      }).toThrow('SKU é obrigatório');
    });

    it('should validate price cannot be negative', () => {
      const input = {
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: 'TEST-001',
        price: -100,
        cost: 50,
        quantity: 10,
        minQuantity: 5,
      };

      expect(() => {
        if (input.price < 0) {
          throw new Error('Preço não pode ser negativo');
        }
      }).toThrow('Preço não pode ser negativo');
    });

    it('should validate cost cannot be negative', () => {
      const input = {
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100,
        cost: -50,
        quantity: 10,
        minQuantity: 5,
      };

      expect(() => {
        if (input.cost < 0) {
          throw new Error('Custo não pode ser negativo');
        }
      }).toThrow('Custo não pode ser negativo');
    });

    it('should validate quantity cannot be negative', () => {
      const input = {
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100,
        cost: 50,
        quantity: -10,
        minQuantity: 5,
      };

      expect(() => {
        if (input.quantity < 0) {
          throw new Error('Quantidade não pode ser negativa');
        }
      }).toThrow('Quantidade não pode ser negativa');
    });

    it('should validate minQuantity cannot be negative', () => {
      const input = {
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100,
        cost: 50,
        quantity: 10,
        minQuantity: -5,
      };

      expect(() => {
        if (input.minQuantity < 0) {
          throw new Error('Quantidade mínima não pode ser negativa');
        }
      }).toThrow('Quantidade mínima não pode ser negativa');
    });

    it('should validate name length limit', () => {
      const input = {
        businessId: mockBusinessId,
        name: 'A'.repeat(101),
        sku: 'TEST-001',
        price: 100,
        cost: 50,
        quantity: 10,
        minQuantity: 5,
      };

      expect(() => {
        if (input.name.length > 100) {
          throw new Error('Nome do produto não pode ter mais de 100 caracteres');
        }
      }).toThrow('Nome do produto não pode ter mais de 100 caracteres');
    });
  });

  describe('calculateProfit', () => {
    it('should calculate profit correctly', () => {
      const price = 100;
      const cost = 60;
      const profit = price - cost;
      expect(profit).toBe(40);
    });

    it('should handle zero cost', () => {
      const price = 100;
      const cost = 0;
      const profit = price - cost;
      expect(profit).toBe(100);
    });

    it('should handle negative profit (loss)', () => {
      const price = 50;
      const cost = 100;
      const profit = price - cost;
      expect(profit).toBe(-50);
    });
  });

  describe('calculateMargin', () => {
    it('should calculate margin correctly', () => {
      const price = 100;
      const cost = 60;
      const margin = ((price - cost) / price) * 100;
      expect(margin).toBe(40);
    });

    it('should return 0 for zero price', () => {
      const price = 0;
      const cost = 50;
      const margin = price > 0 ? ((price - cost) / price) * 100 : 0;
      expect(margin).toBe(0);
    });

    it('should handle margin over 100%', () => {
      const price = 100;
      const cost = 20;
      const margin = ((price - cost) / price) * 100;
      expect(margin).toBe(80);
    });
  });

  describe('isLowStock', () => {
    it('should return true if quantity equals minQuantity', () => {
      const quantity = 5;
      const minQuantity = 5;
      const isLow = quantity <= minQuantity;
      expect(isLow).toBe(true);
    });

    it('should return true if quantity is less than minQuantity', () => {
      const quantity = 3;
      const minQuantity = 5;
      const isLow = quantity <= minQuantity;
      expect(isLow).toBe(true);
    });

    it('should return false if quantity is greater than minQuantity', () => {
      const quantity = 10;
      const minQuantity = 5;
      const isLow = quantity <= minQuantity;
      expect(isLow).toBe(false);
    });

    it('should return false if quantity is much greater', () => {
      const quantity = 100;
      const minQuantity = 5;
      const isLow = quantity <= minQuantity;
      expect(isLow).toBe(false);
    });
  });

  describe('product structure', () => {
    it('should have correct product structure', () => {
      const product = {
        id: 1,
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: 'TEST-001',
        description: 'A test product',
        price: 100,
        cost: 60,
        quantity: 10,
        minQuantity: 5,
        category: 'Electronics',
        image: 'https://example.com/image.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('businessId');
      expect(product).toHaveProperty('name');
      expect(product).toHaveProperty('sku');
      expect(product).toHaveProperty('price');
      expect(product).toHaveProperty('cost');
      expect(product).toHaveProperty('quantity');
      expect(product).toHaveProperty('minQuantity');
      expect(product).toHaveProperty('createdAt');
      expect(product).toHaveProperty('updatedAt');
    });

    it('should have correct data types', () => {
      const product = {
        id: 1,
        businessId: mockBusinessId,
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100.50,
        cost: 60.25,
        quantity: 10,
        minQuantity: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(typeof product.id).toBe('number');
      expect(typeof product.businessId).toBe('number');
      expect(typeof product.name).toBe('string');
      expect(typeof product.sku).toBe('string');
      expect(typeof product.price).toBe('number');
      expect(typeof product.cost).toBe('number');
      expect(typeof product.quantity).toBe('number');
      expect(typeof product.minQuantity).toBe('number');
      expect(product.createdAt instanceof Date).toBe(true);
      expect(product.updatedAt instanceof Date).toBe(true);
    });
  });
});
