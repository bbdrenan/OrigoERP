import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StockMovement, AuditLog, PaymentRecord, AuditAction, AuditEntity } from '@/shared/audit-types';

const STORAGE_KEYS = {
  STOCK_MOVEMENTS: 'reluiz_stock_movements',
  AUDIT_LOGS: 'reluiz_audit_logs',
  PAYMENT_RECORDS: 'reluiz_payment_records',
};

export function useMovementHistory() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>([]);

  // Carregar histórico do storage
  const loadHistory = useCallback(async () => {
    try {
      const [movementsData, auditData, paymentsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.STOCK_MOVEMENTS),
        AsyncStorage.getItem(STORAGE_KEYS.AUDIT_LOGS),
        AsyncStorage.getItem(STORAGE_KEYS.PAYMENT_RECORDS),
      ]);

      if (movementsData) setMovements(JSON.parse(movementsData));
      if (auditData) setAuditLogs(JSON.parse(auditData));
      if (paymentsData) setPaymentRecords(JSON.parse(paymentsData));
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
  }, []);

  // Registrar movimentação de estoque
  const recordStockMovement = useCallback(
    async (movement: Omit<StockMovement, 'id' | 'createdAt'>) => {
      try {
        const newMovement: StockMovement = {
          ...movement,
          id: `movement-${Date.now()}`,
          createdAt: new Date(),
        };

        const updated = [...movements, newMovement];
        setMovements(updated);
        await AsyncStorage.setItem(STORAGE_KEYS.STOCK_MOVEMENTS, JSON.stringify(updated));

        // Registrar também no audit log
        await recordAuditLog({
          action: movement.type === 'IN' ? AuditAction.STOCK_IN : AuditAction.STOCK_OUT,
          entity: AuditEntity.STOCK,
          entityId: movement.productId,
          entityName: movement.productName,
          description: `${movement.type === 'IN' ? 'Entrada' : 'Saída'} de ${movement.quantity} unidades (${movement.reason})`,
        });

        return newMovement;
      } catch (error) {
        console.error('Erro ao registrar movimentação:', error);
        throw error;
      }
    },
    [movements]
  );

  // Registrar auditoria
  const recordAuditLog = useCallback(
    async (log: Omit<AuditLog, 'id' | 'createdAt'>) => {
      try {
        const newLog: AuditLog = {
          ...log,
          id: `audit-${Date.now()}`,
          createdAt: new Date(),
        };

        const updated = [...auditLogs, newLog];
        setAuditLogs(updated);
        await AsyncStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(updated));

        return newLog;
      } catch (error) {
        console.error('Erro ao registrar auditoria:', error);
        throw error;
      }
    },
    [auditLogs]
  );

  // Registrar pagamento
  const recordPayment = useCallback(
    async (payment: Omit<PaymentRecord, 'id' | 'createdAt'>) => {
      try {
        const newPayment: PaymentRecord = {
          ...payment,
          id: `payment-${Date.now()}`,
          createdAt: new Date(),
        };

        const updated = [...paymentRecords, newPayment];
        setPaymentRecords(updated);
        await AsyncStorage.setItem(STORAGE_KEYS.PAYMENT_RECORDS, JSON.stringify(updated));

        // Registrar também no audit log
        await recordAuditLog({
          action: AuditAction.PAYMENT,
          entity: AuditEntity.PAYMENT,
          entityId: payment.saleId || newPayment.id,
          entityName: `Pagamento ${payment.method}`,
          description: `Pagamento de R$ ${payment.amount.toFixed(2)} via ${payment.method}`,
        });

        return newPayment;
      } catch (error) {
        console.error('Erro ao registrar pagamento:', error);
        throw error;
      }
    },
    [paymentRecords, recordAuditLog]
  );

  // Obter histórico de movimentação de um produto
  const getProductMovementHistory = useCallback(
    (productId: string) => {
      return movements.filter((m) => m.productId === productId).sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    [movements]
  );

  // Obter histórico de auditoria de um período
  const getAuditHistory = useCallback(
    (startDate?: Date, endDate?: Date) => {
      let filtered = auditLogs;

      if (startDate) {
        filtered = filtered.filter((log) => new Date(log.createdAt) >= startDate);
      }

      if (endDate) {
        filtered = filtered.filter((log) => new Date(log.createdAt) <= endDate);
      }

      return filtered.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    [auditLogs]
  );

  // Obter histórico de pagamentos
  const getPaymentHistory = useCallback(
    (saleId?: string) => {
      let filtered = paymentRecords;

      if (saleId) {
        filtered = filtered.filter((p) => p.saleId === saleId);
      }

      return filtered.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    [paymentRecords]
  );

  // Limpar histórico (apenas para testes)
  const clearHistory = useCallback(async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.STOCK_MOVEMENTS),
        AsyncStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS),
        AsyncStorage.removeItem(STORAGE_KEYS.PAYMENT_RECORDS),
      ]);
      setMovements([]);
      setAuditLogs([]);
      setPaymentRecords([]);
    } catch (error) {
      console.error('Erro ao limpar histórico:', error);
    }
  }, []);

  return {
    movements,
    auditLogs,
    paymentRecords,
    loadHistory,
    recordStockMovement,
    recordAuditLog,
    recordPayment,
    getProductMovementHistory,
    getAuditHistory,
    getPaymentHistory,
    clearHistory,
  };
}
