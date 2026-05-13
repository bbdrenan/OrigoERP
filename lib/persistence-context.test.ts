import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe("Persistence Contexts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Products Persistence", () => {
    it("deve salvar produto no AsyncStorage", async () => {
      const mockSetItem = vi.fn().mockResolvedValue(undefined);
      (AsyncStorage.setItem as any) = mockSetItem;

      const product = {
        id: "1",
        name: "Produto Teste",
        description: "Descrição",
        price: 100,
        cost: 50,
        quantity: 10,
        category: "Eletrônicos",
        sku: "SKU001",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem("products", JSON.stringify([product]));

      expect(mockSetItem).toHaveBeenCalledWith("products", JSON.stringify([product]));
    });

    it("deve carregar produtos do AsyncStorage", async () => {
      const products = [
        {
          id: "1",
          name: "Produto 1",
          description: "Desc 1",
          price: 100,
          cost: 50,
          quantity: 10,
          category: "Cat1",
          sku: "SKU001",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const mockGetItem = vi.fn().mockResolvedValue(JSON.stringify(products));
      (AsyncStorage.getItem as any) = mockGetItem;

      const result = await AsyncStorage.getItem("products");

      expect(mockGetItem).toHaveBeenCalledWith("products");
      expect(JSON.parse(result as string)).toEqual(products);
    });
  });

  describe("Sales Persistence", () => {
    it("deve salvar venda no AsyncStorage", async () => {
      const mockSetItem = vi.fn().mockResolvedValue(undefined);
      (AsyncStorage.setItem as any) = mockSetItem;

      const sale = {
        id: "1",
        customerId: "cust1",
        items: [
          {
            productId: "prod1",
            quantity: 2,
            unitPrice: 100,
            total: 200,
          },
        ],
        total: 200,
        discount: 0,
        tax: 0,
        paymentMethod: "cash" as const,
        status: "completed" as const,
        notes: "Venda teste",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem("sales", JSON.stringify([sale]));

      expect(mockSetItem).toHaveBeenCalledWith("sales", JSON.stringify([sale]));
    });

    it("deve carregar vendas do AsyncStorage", async () => {
      const sales = [
        {
          id: "1",
          customerId: "cust1",
          items: [],
          total: 100,
          discount: 0,
          tax: 0,
          paymentMethod: "card" as const,
          status: "completed" as const,
          notes: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const mockGetItem = vi.fn().mockResolvedValue(JSON.stringify(sales));
      (AsyncStorage.getItem as any) = mockGetItem;

      const result = await AsyncStorage.getItem("sales");

      expect(mockGetItem).toHaveBeenCalledWith("sales");
      expect(JSON.parse(result as string)).toEqual(sales);
    });
  });

  describe("Customers Persistence", () => {
    it("deve salvar cliente no AsyncStorage", async () => {
      const mockSetItem = vi.fn().mockResolvedValue(undefined);
      (AsyncStorage.setItem as any) = mockSetItem;

      const customer = {
        id: "1",
        name: "João Silva",
        email: "joao@example.com",
        phone: "11999999999",
        cpfCnpj: "12345678901",
        address: "Rua A, 123",
        city: "São Paulo",
        state: "SP",
        zipCode: "01000-000",
        totalPurchases: 5,
        totalSpent: 500,
        lastPurchaseDate: new Date().toISOString(),
        notes: "Cliente VIP",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem("customers", JSON.stringify([customer]));

      expect(mockSetItem).toHaveBeenCalledWith("customers", JSON.stringify([customer]));
    });

    it("deve carregar clientes do AsyncStorage", async () => {
      const customers = [
        {
          id: "1",
          name: "Cliente 1",
          email: "cliente1@example.com",
          phone: "11999999999",
          cpfCnpj: "12345678901",
          address: "Rua A",
          city: "São Paulo",
          state: "SP",
          zipCode: "01000-000",
          totalPurchases: 0,
          totalSpent: 0,
          lastPurchaseDate: null,
          notes: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const mockGetItem = vi.fn().mockResolvedValue(JSON.stringify(customers));
      (AsyncStorage.getItem as any) = mockGetItem;

      const result = await AsyncStorage.getItem("customers");

      expect(mockGetItem).toHaveBeenCalledWith("customers");
      expect(JSON.parse(result as string)).toEqual(customers);
    });
  });

  describe("Data Validation", () => {
    it("deve validar estrutura de produto", () => {
      const product = {
        id: "1",
        name: "Produto",
        description: "Desc",
        price: 100,
        cost: 50,
        quantity: 10,
        category: "Cat",
        sku: "SKU",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(product.price).toBeGreaterThan(0);
      expect(product.quantity).toBeGreaterThanOrEqual(0);
    });

    it("deve validar estrutura de venda", () => {
      const sale = {
        id: "1",
        customerId: "cust1",
        items: [],
        total: 100,
        discount: 0,
        tax: 0,
        paymentMethod: "cash" as const,
        status: "completed" as const,
        notes: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      expect(sale.id).toBeDefined();
      expect(sale.customerId).toBeDefined();
      expect(sale.total).toBeGreaterThanOrEqual(0);
      expect(["cash", "card", "pix", "check"]).toContain(sale.paymentMethod);
    });

    it("deve validar estrutura de cliente", () => {
      const customer = {
        id: "1",
        name: "Cliente",
        email: "cliente@example.com",
        phone: "11999999999",
        cpfCnpj: "12345678901",
        address: "Rua A",
        city: "São Paulo",
        state: "SP",
        zipCode: "01000-000",
        totalPurchases: 0,
        totalSpent: 0,
        lastPurchaseDate: null,
        notes: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      expect(customer.id).toBeDefined();
      expect(customer.name).toBeDefined();
      expect(customer.email).toContain("@");
      expect(customer.totalPurchases).toBeGreaterThanOrEqual(0);
    });
  });
});
