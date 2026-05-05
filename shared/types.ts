/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// ============================================
// ReLuiz Business Domain Types
// ============================================

// Enums
export enum BusinessSize {
  MEI = "mei",
  ME = "me",
  EPP = "epp",
}

export enum ProductCategory {
  PRODUCT = "product",
  SERVICE = "service",
  MATERIAL = "material",
}

export enum StockType {
  PRODUCT = "product",
  RAW_MATERIAL = "raw_material",
  INPUT = "input",
}

export enum StockStatus {
  CRITICAL = "critical",
  LOW = "low",
  OK = "ok",
  EXCESS = "excess",
}

export enum HealthStatus {
  GOOD = "good",
  WARNING = "warning",
  CRITICAL = "critical",
}

export enum ExpenseCategory {
  RENT = "rent",
  UTILITIES = "utilities",
  SALARIES = "salaries",
  MARKETING = "marketing",
  SUPPLIES = "supplies",
  TRANSPORT = "transport",
  INSURANCE = "insurance",
  MAINTENANCE = "maintenance",
  TAXES = "taxes",
  OTHER = "other",
}

export enum ExpenseFrequency {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly",
  QUARTERLY = "quarterly",
  ANNUAL = "annual",
  ONE_TIME = "one_time",
}

// Tipos de Negócio
export interface BusinessConfig {
  id: string;
  name: string;
  businessType: string;
  size: BusinessSize;
  currency: string;
  fiscalYear: "calendar" | "custom";
  createdAt: Date;
  updatedAt: Date;
}

// Produtos & Estoque
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  stockType: StockType; // Novo: Produto ou Insumo/Matéria Prima
  description?: string;
  costPrice: number;
  salePrice: number;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: "entry" | "exit";
  quantity: number;
  unitCost?: number;
  notes?: string;
  createdAt: Date;
}

export interface ProductChangeLog {
  id: string;
  productId: string;
  field: "name" | "salePrice" | "costPrice" | "minimumStock";
  oldValue: string | number;
  newValue: string | number;
  changedAt: Date;
}

// Vendas & Clientes
export interface Sale {
  id: string;
  customerId?: string;
  items: SaleItem[];
  subtotal: number;
  discount?: number;
  total: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  paymentMethod?: string;
  notes?: string;
  createdAt: Date;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  subtotal: number;
  profit: number;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  totalSpent: number;
  totalPurchases: number;
  averageTicket: number;
  lastPurchaseAt?: Date;
  createdAt: Date;
}

// Despesas
export interface Expense {
  id: string;
  name: string;
  category: ExpenseCategory;
  amount: number;
  frequency: ExpenseFrequency;
  description?: string;
  isActive: boolean;
  dueDay?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseRecord {
  id: string;
  expenseId: string;
  amount: number;
  paidAt: Date;
  notes?: string;
  createdAt: Date;
}

// Indicadores Financeiros
export interface FinancialIndicators {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number; // %
  averageTicket: number;
  breakEvenPoint: number;
  stockTurnover: number; // dias
  productCount: number;
  saleCount: number;
  customerCount: number;
}

export interface KPI {
  id: string;
  name: string;
  value: number;
  unit: string;
  target?: number;
  status: HealthStatus;
  trend?: "up" | "down" | "stable";
  trendPercent?: number;
  description: string;
}

// Modo Consultor
export interface ConsultorInsight {
  id: string;
  type: "opportunity" | "warning" | "achievement";
  title: string;
  description: string;
  recommendation: string;
  impact?: {
    type: "revenue" | "profit" | "cost";
    estimatedValue: number;
    unit: string;
  };
  actionable: boolean;
  createdAt: Date;
}

// DRE Simplificada
export interface SimpleIncomeStatement {
  period: {
    startDate: Date;
    endDate: Date;
  };
  revenue: number;
  variableCosts: number;
  fixedCosts: number;
  netProfit: number;
  profitMargin: number;
}

// Fluxo de Caixa
export interface CashFlowProjection {
  date: Date;
  projectedIncome: number;
  projectedExpenses: number;
  projectedBalance: number;
  confidence: number; // 0-100
}

// Relatórios
export interface WeeklySummary {
  week: number;
  year: number;
  revenue: number;
  profit: number;
  profitMargin: number;
  saleCount: number;
  topProducts: Array<{
    productId: string;
    name: string;
    quantity: number;
    revenue: number;
  }>;
  comparison?: {
    revenueChange: number;
    profitChange: number;
  };
}

export interface MonthlySummary {
  month: number;
  year: number;
  revenue: number;
  profit: number;
  profitMargin: number;
  saleCount: number;
  customerCount: number;
  topProducts: Array<{
    productId: string;
    name: string;
    quantity: number;
    revenue: number;
  }>;
  topCustomers: Array<{
    customerId: string;
    name: string;
    totalSpent: number;
    purchaseCount: number;
  }>;
  comparison?: {
    revenueChange: number;
    profitChange: number;
    saleCountChange: number;
  };
}

// Metas
export interface Goal {
  id: string;
  name: string;
  type: "revenue" | "profit" | "sales_count";
  target: number;
  current: number;
  unit: string;
  period: "week" | "month" | "quarter" | "year";
  startDate: Date;
  endDate: Date;
  status: "not_started" | "in_progress" | "achieved" | "missed";
  createdAt: Date;
}

// Simulador de Crescimento
export interface GrowthScenario {
  name: string;
  monthlyGrowthRate: number; // %
  months: number;
  projections: Array<{
    month: number;
    projectedRevenue: number;
    projectedProfit: number;
    projectedCustomers: number;
  }>;
}

// Alertas
export interface Alert {
  id: string;
  type: "stock_low" | "stock_critical" | "product_loss" | "price_suggestion" | "cash_flow_warning";
  severity: "low" | "medium" | "high";
  title: string;
  message: string;
  actionable: boolean;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: Date;
}
