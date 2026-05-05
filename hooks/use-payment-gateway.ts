import { useState, useCallback } from 'react';

interface PaymentGateway {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  apiKey?: string;
  balance: number;
  transactions: number;
  fees: number;
}

interface Transaction {
  id: string;
  gateway: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  date: string;
  description: string;
  fee: number;
}

export function usePaymentGateway() {
  const [gateways, setGateways] = useState<PaymentGateway[]>([
    {
      id: 'stripe',
      name: 'Stripe',
      icon: '💳',
      connected: false,
      balance: 0,
      transactions: 0,
      fees: 0,
    },
    {
      id: 'pagseguro',
      name: 'PagSeguro',
      icon: '🏦',
      connected: false,
      balance: 0,
      transactions: 0,
      fees: 0,
    },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const connectGateway = useCallback((gatewayId: string, apiKey: string) => {
    setGateways(gateways.map(g => {
      if (g.id === gatewayId) {
        return {
          ...g,
          connected: true,
          apiKey,
          balance: Math.random() * 50000,
          transactions: Math.floor(Math.random() * 500),
          fees: Math.random() * 5000,
        };
      }
      return g;
    }));
  }, [gateways]);

  const disconnectGateway = useCallback((gatewayId: string) => {
    setGateways(gateways.map(g => {
      if (g.id === gatewayId) {
        return {
          ...g,
          connected: false,
          apiKey: undefined,
          balance: 0,
          transactions: 0,
          fees: 0,
        };
      }
      return g;
    }));

    setTransactions(transactions.filter(t => t.gateway !== gatewayId));
  }, [gateways, transactions]);

  const processPayment = useCallback(
    async (gatewayId: string, amount: number, description: string) => {
      const transaction: Transaction = {
        id: `txn_${Date.now()}`,
        gateway: gatewayId,
        amount,
        status: 'pending',
        date: new Date().toISOString(),
        description,
        fee: amount * 0.029 + 0.3, // Stripe fee: 2.9% + $0.30
      };

      setTransactions([...transactions, transaction]);

      // Simular processamento
      setTimeout(() => {
        setTransactions(txns =>
          txns.map(t => {
            if (t.id === transaction.id) {
              return { ...t, status: 'completed' };
            }
            return t;
          })
        );

        // Atualizar saldo do gateway
        setGateways(gws =>
          gws.map(g => {
            if (g.id === gatewayId) {
              return {
                ...g,
                balance: g.balance + (amount - transaction.fee),
                transactions: g.transactions + 1,
                fees: g.fees + transaction.fee,
              };
            }
            return g;
          })
        );
      }, 2000);

      return transaction;
    },
    [transactions]
  );

  const refundTransaction = useCallback(
    (transactionId: string) => {
      setTransactions(transactions.map(t => {
        if (t.id === transactionId) {
          return { ...t, status: 'refunded' };
        }
        return t;
      }));
    },
    [transactions]
  );

  const getTransactionsByGateway = useCallback(
    (gatewayId: string) => {
      return transactions.filter(t => t.gateway === gatewayId);
    },
    [transactions]
  );

  const getTotalRevenue = useCallback(() => {
    return transactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + (t.amount - t.fee), 0);
  }, [transactions]);

  const getTotalFees = useCallback(() => {
    return transactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + t.fee, 0);
  }, [transactions]);

  const getPaymentStats = useCallback(() => {
    const completed = transactions.filter(t => t.status === 'completed');
    const failed = transactions.filter(t => t.status === 'failed');
    const refunded = transactions.filter(t => t.status === 'refunded');

    return {
      totalTransactions: transactions.length,
      completedTransactions: completed.length,
      failedTransactions: failed.length,
      refundedTransactions: refunded.length,
      totalRevenue: getTotalRevenue(),
      totalFees: getTotalFees(),
      successRate: completed.length / transactions.length || 0,
    };
  }, [transactions, getTotalRevenue, getTotalFees]);

  const reconcileTransactions = useCallback(async (gatewayId: string) => {
    const gatewayTransactions = getTransactionsByGateway(gatewayId);
    return {
      gatewayId,
      transactionsCount: gatewayTransactions.length,
      totalAmount: gatewayTransactions.reduce((sum, t) => sum + t.amount, 0),
      reconciled: true,
      timestamp: new Date().toISOString(),
    };
  }, [getTransactionsByGateway]);

  return {
    gateways,
    transactions,
    connectGateway,
    disconnectGateway,
    processPayment,
    refundTransaction,
    getTransactionsByGateway,
    getTotalRevenue,
    getTotalFees,
    getPaymentStats,
    reconcileTransactions,
  };
}
