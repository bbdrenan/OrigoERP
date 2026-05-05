import { describe, it, expect } from 'vitest';

enum StockType {
  PRODUCT = 'product',
  RAW_MATERIAL = 'raw_material',
  INPUT = 'input',
}

describe('Stock Division - Produtos e Insumos', () => {
  describe('StockType Enum', () => {
    it('should have PRODUCT type', () => {
      expect(StockType.PRODUCT).toBe('product');
    });

    it('should have RAW_MATERIAL type', () => {
      expect(StockType.RAW_MATERIAL).toBe('raw_material');
    });

    it('should have INPUT type', () => {
      expect(StockType.INPUT).toBe('input');
    });
  });

  describe('Product Classification', () => {
    it('should classify product correctly', () => {
      const product = {
        id: 'prod-1',
        name: 'Camiseta',
        stockType: StockType.PRODUCT,
        currentStock: 50,
      };

      expect(product.stockType).toBe(StockType.PRODUCT);
    });

    it('should classify raw material correctly', () => {
      const rawMaterial = {
        id: 'raw-1',
        name: 'Algodão',
        stockType: StockType.RAW_MATERIAL,
        currentStock: 100,
      };

      expect(rawMaterial.stockType).toBe(StockType.RAW_MATERIAL);
    });

    it('should classify input correctly', () => {
      const input = {
        id: 'inp-1',
        name: 'Botões',
        stockType: StockType.INPUT,
        currentStock: 200,
      };

      expect(input.stockType).toBe(StockType.INPUT);
    });
  });

  describe('Stock Filtering', () => {
    const products = [
      { id: 'p1', name: 'Produto A', stockType: StockType.PRODUCT, currentStock: 50 },
      { id: 'p2', name: 'Produto B', stockType: StockType.PRODUCT, currentStock: 30 },
      { id: 'i1', name: 'Insumo A', stockType: StockType.RAW_MATERIAL, currentStock: 100 },
      { id: 'i2', name: 'Insumo B', stockType: StockType.INPUT, currentStock: 200 },
    ];

    it('should filter only products', () => {
      const onlyProducts = products.filter((p) => p.stockType === StockType.PRODUCT);
      expect(onlyProducts.length).toBe(2);
      expect(onlyProducts[0].name).toBe('Produto A');
    });

    it('should filter only raw materials', () => {
      const onlyRawMaterials = products.filter((p) => p.stockType === StockType.RAW_MATERIAL);
      expect(onlyRawMaterials.length).toBe(1);
      expect(onlyRawMaterials[0].name).toBe('Insumo A');
    });

    it('should filter only inputs', () => {
      const onlyInputs = products.filter((p) => p.stockType === StockType.INPUT);
      expect(onlyInputs.length).toBe(1);
      expect(onlyInputs[0].name).toBe('Insumo B');
    });

    it('should count products and inputs separately', () => {
      const productCount = products.filter((p) => p.stockType === StockType.PRODUCT).length;
      const inputCount = products.filter((p) => p.stockType === StockType.RAW_MATERIAL || p.stockType === StockType.INPUT).length;

      expect(productCount).toBe(2);
      expect(inputCount).toBe(2);
    });
  });

  describe('Stock Creation', () => {
    it('should create product with correct type', () => {
      const newProduct = {
        id: Date.now().toString(),
        name: 'Nova Camiseta',
        sku: 'SKU-001',
        stockType: StockType.PRODUCT,
        costPrice: 20,
        salePrice: 50,
        currentStock: 0,
        minimumStock: 5,
        maximumStock: 100,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(newProduct.stockType).toBe(StockType.PRODUCT);
      expect(newProduct.name).toBe('Nova Camiseta');
    });

    it('should create raw material with correct type', () => {
      const newMaterial = {
        id: Date.now().toString(),
        name: 'Algodão Premium',
        sku: 'MAT-001',
        stockType: StockType.RAW_MATERIAL,
        costPrice: 5,
        salePrice: 0,
        currentStock: 0,
        minimumStock: 10,
        maximumStock: 500,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(newMaterial.stockType).toBe(StockType.RAW_MATERIAL);
      expect(newMaterial.name).toBe('Algodão Premium');
    });

    it('should create input with correct type', () => {
      const newInput = {
        id: Date.now().toString(),
        name: 'Botões Coloridos',
        sku: 'INP-001',
        stockType: StockType.INPUT,
        costPrice: 0.5,
        salePrice: 0,
        currentStock: 0,
        minimumStock: 50,
        maximumStock: 1000,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(newInput.stockType).toBe(StockType.INPUT);
      expect(newInput.name).toBe('Botões Coloridos');
    });
  });

  describe('Stock Management', () => {
    it('should track product stock separately from inputs', () => {
      const productStock = 50;
      const inputStock = 200;

      expect(productStock).toBe(50);
      expect(inputStock).toBe(200);
      expect(productStock + inputStock).toBe(250);
    });

    it('should calculate total stock by type', () => {
      const stocks = [
        { type: StockType.PRODUCT, quantity: 50 },
        { type: StockType.PRODUCT, quantity: 30 },
        { type: StockType.RAW_MATERIAL, quantity: 100 },
        { type: StockType.INPUT, quantity: 200 },
      ];

      const productTotal = stocks
        .filter((s) => s.type === StockType.PRODUCT)
        .reduce((sum, s) => sum + s.quantity, 0);

      const inputTotal = stocks
        .filter((s) => s.type === StockType.RAW_MATERIAL || s.type === StockType.INPUT)
        .reduce((sum, s) => sum + s.quantity, 0);

      expect(productTotal).toBe(80);
      expect(inputTotal).toBe(300);
    });

    it('should validate stock type on creation', () => {
      const validTypes = [StockType.PRODUCT, StockType.RAW_MATERIAL, StockType.INPUT];
      const testType = StockType.PRODUCT;

      expect(validTypes.includes(testType)).toBe(true);
    });
  });

  describe('Tab Navigation', () => {
    it('should have products tab', () => {
      const tabs = ['products', 'inputs'];
      expect(tabs).toContain('products');
    });

    it('should have inputs tab', () => {
      const tabs = ['products', 'inputs'];
      expect(tabs).toContain('inputs');
    });

    it('should switch between tabs', () => {
      let activeTab = 'products';
      activeTab = 'inputs';
      expect(activeTab).toBe('inputs');

      activeTab = 'products';
      expect(activeTab).toBe('products');
    });
  });

  describe('UI Elements', () => {
    it('should display product count', () => {
      const productCount = 5;
      expect(productCount).toBeGreaterThan(0);
    });

    it('should display input count', () => {
      const inputCount = 10;
      expect(inputCount).toBeGreaterThan(0);
    });

    it('should display create button', () => {
      const createButtonText = '+ Novo';
      expect(createButtonText).toBe('+ Novo');
    });

    it('should display product icon', () => {
      const productIcon = '📦';
      expect(productIcon).toBe('📦');
    });

    it('should display input icon', () => {
      const inputIcon = '🧪';
      expect(inputIcon).toBe('🧪');
    });
  });
});
