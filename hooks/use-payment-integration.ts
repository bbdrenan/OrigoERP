import { useState, useCallback } from 'react';

interface PaymentProvider {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  apiKey?: string;
  secretKey?: string;
  lastSync?: string;
}

interface Transaction {
  id: string;
  provider: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  date: string;
  description: string;
  customerId?: string;
}

export function usePaymentIntegration() {
  const [providers, setProviders] = useState<PaymentProvider[]>([
    {
      id: 'stripe',
      name: 'Stripe',
      icon: '💳',
      connected: false,
    },
    {
      id: 'pagseguro',
      name: 'PagSeguro',
      icon: '🏦',
      connected: false,
    },
    {
      id: 'mercadopago',
      name: 'Mercado Pago',
      icon: '💰',
      connected: false,
    },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const connectProvider = useCallback((providerId: string, apiKey: string, secretKey: string) => {
    setProviders(providers.map(p => {
      if (p.id === providerId) {
        return {
          ...p,
          connected: true,
          apiKey,
          secretKey,
          lastSync: new Date().toISOString(),
        };
      }
      return p;
    }));
  }, [providers]);

  const disconnectProvider = useCallback((providerId: string) => {
    setProviders(providers.map(p => {
      if (p.id === providerId) {
        return {
          ...p,
          connected: false,
          apiKey: undefined,
          secretKey: undefined,
        };
      }
      return p;
    }));
    
    // Remove transactions from this provider
    setTransactions(transactions.filter(t => t.provider !== providerId));
  }, [providers, transactions]);

  const processPayment = useCallback(
    async (providerId: string, amount: number, description: string, customerId?: string) => {
      try {
        const provider = providers.find(p => p.id === providerId);
        if (!provider?.connected) {
          throw new Error('Provider not connected');
        }

        // Simular processamento de pagamento
        const transaction: Transaction = {
          id: `txn_${Date.now()}`,
          provider: providerId,
          amount,
          status: 'completed',
          date: new Date().toISOString(),
          description,
          customerId,
        };

        setTransactions([...transactions, transaction]);
        return transaction;
      } catch (error) {
        throw new Error(`Payment processing failed: ${error}`);
      }
    },
    [providers, transactions]
  );

  const refundTransaction = useCallback(
    async (transactionId: string) => {
      try {
        setTransactions(transactions.map(t => {
          if (t.id === transactionId) {
            return { ...t, status: 'refunded' };
          }
          return t;
        }));
      } catch (error) {
        throw new Error(`Refund failed: ${error}`);
      }
    },
    [transactions]
  );

  const syncTransactions = useCallback(async (providerId: string) => {
    try {
      const provider = providers.find(p => p.id === providerId);
      if (!provider?.connected) {
        throw new Error('Provider not connected');
      }

      // Simular sincronização
      setProviders(providers.map(p => {
        if (p.id === providerId) {
          return { ...p, lastSync: new Date().toISOString() };
        }
        return p;
      }));
    } catch (error) {
      throw new Error(`Sync failed: ${error}`);
    }
  }, [providers]);

  const getTransactionsByProvider = useCallback((providerId: string) => {
    return transactions.filter(t => t.provider === providerId);
  }, [transactions]);

  const getTotalRevenue = useCallback(() => {
    return transactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const getProviderStats = useCallback((providerId: string) => {
    const providerTransactions = getTransactionsByProvider(providerId);
    return {
      totalTransactions: providerTransactions.length,
      completedTransactions: providerTransactions.filter(t => t.status === 'completed').length,
      failedTransactions: providerTransactions.filter(t => t.status === 'failed').length,
      refundedTransactions: providerTransactions.filter(t => t.status === 'refunded').length,
      totalAmount: providerTransactions
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + t.amount, 0),
    };
  }, [getTransactionsByProvider]);

  return {
    providers,
    transactions,
    connectProvider,
    disconnectProvider,
    processPayment,
    refundTransaction,
    syncTransactions,
    getTransactionsByProvider,
    getTotalRevenue,
    getProviderStats,
  };
}
