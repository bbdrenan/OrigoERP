import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface BankAccount {
  id: string;
  bank: 'bradesco' | 'itau' | 'caixa' | 'bb' | 'santander';
  accountNumber: string;
  accountType: 'checking' | 'savings';
  balance: number;
  lastSync: string;
  isConnected: boolean;
}

export interface BankTransaction {
  id: string;
  bankId: string;
  date: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  category: string;
  reconciled: boolean;
}

export interface OpenBankingStatus {
  isLoading: boolean;
  isConnecting: boolean;
  error: string | null;
  connectedBanks: number;
  lastSyncTime: Date | null;
}

export function useOpenBanking() {
  const [status, setStatus] = useState<OpenBankingStatus>({
    isLoading: false,
    isConnecting: false,
    error: null,
    connectedBanks: 0,
    lastSyncTime: null,
  });

  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);

  // Conectar com banco via Open Banking
  const connectBank = useCallback(async (bank: string) => {
    try {
      setStatus((prev) => ({
        ...prev,
        isConnecting: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      // Iniciar fluxo de autenticação Open Banking
      const response = await fetch('/api/open-banking/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ bank }),
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com banco');
      }

      const result = await response.json();

      // Salvar credenciais de forma segura
      await SecureStore.setItemAsync(`bank_token_${bank}`, result.accessToken);

      setStatus((prev) => ({
        ...prev,
        isConnecting: false,
        connectedBanks: prev.connectedBanks + 1,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao conectar';
      setStatus((prev) => ({
        ...prev,
        isConnecting: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Sincronizar transações do banco
  const syncBankTransactions = useCallback(async (bankId: string) => {
    try {
      setStatus((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      const bankToken = await SecureStore.getItemAsync(`bank_token_${bankId}`);

      if (!token || !bankToken) {
        throw new Error('Não autenticado');
      }

      // Buscar transações do banco
      const response = await fetch(`/api/open-banking/transactions/${bankId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Bank-Token': bankToken,
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao sincronizar transações');
      }

      const result = await response.json();

      // Processar e categorizar transações
      const processedTransactions = result.transactions.map((tx: any) => ({
        id: tx.id,
        bankId,
        date: tx.date,
        description: tx.description,
        amount: Math.abs(tx.amount),
        type: tx.amount > 0 ? 'credit' : 'debit',
        category: categorizeTransaction(tx.description),
        reconciled: false,
      }));

      setTransactions((prev) => [...prev, ...processedTransactions]);

      // Atualizar saldo da conta
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === bankId
            ? {
                ...acc,
                balance: result.balance,
                lastSync: new Date().toISOString(),
              }
            : acc
        )
      );

      setStatus((prev) => ({
        ...prev,
        isLoading: false,
        lastSyncTime: new Date(),
      }));

      return processedTransactions;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao sincronizar';
      setStatus((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Reconciliar transação com venda/despesa
  const reconcileTransaction = useCallback(async (transactionId: string, entityId: string, entityType: 'sale' | 'expense') => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/open-banking/reconcile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          transactionId,
          entityId,
          entityType,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao reconciliar');
      }

      // Marcar transação como reconciliada
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === transactionId
            ? { ...tx, reconciled: true }
            : tx
        )
      );

      return await response.json();
    } catch (error) {
      console.error('Erro ao reconciliar:', error);
      throw error;
    }
  }, []);

  // Desconectar banco
  const disconnectBank = useCallback(async (bankId: string) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      await fetch(`/api/open-banking/disconnect/${bankId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Remover token do banco
      await SecureStore.deleteItemAsync(`bank_token_${bankId}`);

      // Remover conta
      setAccounts((prev) => prev.filter((acc) => acc.id !== bankId));

      setStatus((prev) => ({
        ...prev,
        connectedBanks: Math.max(0, prev.connectedBanks - 1),
      }));
    } catch (error) {
      console.error('Erro ao desconectar:', error);
      throw error;
    }
  }, []);

  return {
    status,
    accounts,
    transactions,
    connectBank,
    syncBankTransactions,
    reconcileTransaction,
    disconnectBank,
  };
}

// Categorizar transações automaticamente
function categorizeTransaction(description: string): string {
  const desc = description.toLowerCase();

  if (desc.includes('salário') || desc.includes('transferência')) return 'Receita';
  if (desc.includes('aluguel')) return 'Aluguel';
  if (desc.includes('energia') || desc.includes('água')) return 'Utilidades';
  if (desc.includes('fornecedor') || desc.includes('compra')) return 'Compras';
  if (desc.includes('imposto') || desc.includes('taxa')) return 'Impostos';
  if (desc.includes('juros') || desc.includes('multa')) return 'Juros e Multas';
  if (desc.includes('saque')) return 'Saque';
  if (desc.includes('pix')) return 'PIX';

  return 'Outros';
}
