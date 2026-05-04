import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface MarketplaceAccount {
  id: string;
  platform: 'shopify' | 'mercado_livre' | 'olx';
  storeName: string;
  isConnected: boolean;
  lastSync: Date | null;
  productsCount: number;
  ordersCount: number;
}

export interface MarketplaceProduct {
  id: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  platform: 'shopify' | 'mercado_livre' | 'olx';
  platformProductId: string;
  synced: boolean;
}

export interface MarketplaceOrder {
  id: string;
  orderId: string;
  platform: 'shopify' | 'mercado_livre' | 'olx';
  customerName: string;
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: Array<{ productId: string; quantity: number; price: number }>;
  createdAt: Date;
  syncedToERP: boolean;
}

export interface MarketplaceStatus {
  isConnecting: boolean;
  isSyncing: boolean;
  error: string | null;
  lastSyncTime: Date | null;
  totalProductsSynced: number;
  totalOrdersSynced: number;
}

export function useMarketplaceIntegration() {
  const [status, setStatus] = useState<MarketplaceStatus>({
    isConnecting: false,
    isSyncing: false,
    error: null,
    lastSyncTime: null,
    totalProductsSynced: 0,
    totalOrdersSynced: 0,
  });

  const [accounts, setAccounts] = useState<MarketplaceAccount[]>([]);
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);

  // Conectar com Shopify
  const connectShopify = useCallback(async (storeName: string, apiKey: string, apiPassword: string) => {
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

      const response = await fetch('/api/marketplace/connect-shopify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ storeName, apiKey, apiPassword }),
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com Shopify');
      }

      const result = await response.json();

      const newAccount: MarketplaceAccount = {
        id: result.accountId,
        platform: 'shopify',
        storeName,
        isConnected: true,
        lastSync: null,
        productsCount: 0,
        ordersCount: 0,
      };

      setAccounts((prev) => [...prev, newAccount]);
      setStatus((prev) => ({
        ...prev,
        isConnecting: false,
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

  // Conectar com Mercado Livre
  const connectMercadoLivre = useCallback(async (userId: string, accessToken: string) => {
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

      const response = await fetch('/api/marketplace/connect-mercado-livre', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, accessToken }),
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com Mercado Livre');
      }

      const result = await response.json();

      const newAccount: MarketplaceAccount = {
        id: result.accountId,
        platform: 'mercado_livre',
        storeName: result.storeName,
        isConnected: true,
        lastSync: null,
        productsCount: 0,
        ordersCount: 0,
      };

      setAccounts((prev) => [...prev, newAccount]);
      setStatus((prev) => ({
        ...prev,
        isConnecting: false,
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

  // Conectar com OLX
  const connectOLX = useCallback(async (email: string, password: string) => {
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

      const response = await fetch('/api/marketplace/connect-olx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com OLX');
      }

      const result = await response.json();

      const newAccount: MarketplaceAccount = {
        id: result.accountId,
        platform: 'olx',
        storeName: result.storeName,
        isConnected: true,
        lastSync: null,
        productsCount: 0,
        ordersCount: 0,
      };

      setAccounts((prev) => [...prev, newAccount]);
      setStatus((prev) => ({
        ...prev,
        isConnecting: false,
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

  // Sincronizar produtos
  const syncProducts = useCallback(async (platform?: 'shopify' | 'mercado_livre' | 'olx') => {
    try {
      setStatus((prev) => ({
        ...prev,
        isSyncing: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/marketplace/sync-products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ platform }),
      });

      if (!response.ok) {
        throw new Error('Erro ao sincronizar produtos');
      }

      const result = await response.json();

      const newProducts: MarketplaceProduct[] = result.products.map((p: any) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        price: p.price,
        quantity: p.quantity,
        platform: p.platform,
        platformProductId: p.platformProductId,
        synced: true,
      }));

      setProducts((prev) => [...newProducts, ...prev.filter((p) => p.platform !== platform)]);
      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: new Date(),
        totalProductsSynced: prev.totalProductsSynced + newProducts.length,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao sincronizar';
      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Sincronizar pedidos
  const syncOrders = useCallback(async (platform?: 'shopify' | 'mercado_livre' | 'olx') => {
    try {
      setStatus((prev) => ({
        ...prev,
        isSyncing: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/marketplace/sync-orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ platform }),
      });

      if (!response.ok) {
        throw new Error('Erro ao sincronizar pedidos');
      }

      const result = await response.json();

      const newOrders: MarketplaceOrder[] = result.orders.map((o: any) => ({
        id: o.id,
        orderId: o.orderId,
        platform: o.platform,
        customerName: o.customerName,
        totalAmount: o.totalAmount,
        status: o.status,
        items: o.items,
        createdAt: new Date(o.createdAt),
        syncedToERP: true,
      }));

      setOrders((prev) => [...newOrders, ...prev.filter((o) => o.platform !== platform)]);
      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: new Date(),
        totalOrdersSynced: prev.totalOrdersSynced + newOrders.length,
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao sincronizar';
      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Atualizar estoque em marketplace
  const updateInventory = useCallback(async (productId: string, quantity: number) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      const response = await fetch('/api/marketplace/update-inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar estoque');
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Erro ao atualizar estoque:', error);
      throw error;
    }
  }, []);

  // Desconectar marketplace
  const disconnect = useCallback(async (accountId: string) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      await fetch(`/api/marketplace/disconnect/${accountId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    } catch (error) {
      console.error('Erro ao desconectar:', error);
      throw error;
    }
  }, []);

  return {
    status,
    accounts,
    products,
    orders,
    connectShopify,
    connectMercadoLivre,
    connectOLX,
    syncProducts,
    syncOrders,
    updateInventory,
    disconnect,
  };
}
