/**
 * Audit and Movement Types
 * Tipos para rastreamento de movimentações e auditoria
 */

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  SALE = 'SALE',
  STOCK_IN = 'STOCK_IN',
  STOCK_OUT = 'STOCK_OUT',
  PAYMENT = 'PAYMENT',
}

export enum AuditEntity {
  PRODUCT = 'PRODUCT',
  SALE = 'SALE',
  CUSTOMER = 'CUSTOMER',
  EXPENSE = 'EXPENSE',
  STOCK = 'STOCK',
  PAYMENT = 'PAYMENT',
}

export interface AuditLog {
  id: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId: string;
  entityName: string;
  userId?: string;
  changes?: Record<string, any>;
  description: string;
  createdAt: Date;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'IN' | 'OUT';
  quantity: number;
  reason: 'PURCHASE' | 'SALE' | 'ADJUSTMENT' | 'RETURN' | 'DAMAGE';
  reference?: string; // ID da venda ou compra
  notes?: string;
  createdAt: Date;
  createdBy?: string;
}

export interface PaymentRecord {
  id: string;
  saleId?: string;
  amount: number;
  method: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  notes?: string;
  createdAt: Date;
  completedAt?: Date;
}
