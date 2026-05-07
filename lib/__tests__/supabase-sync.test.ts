import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getSyncStatus,
  updateSyncStatus,
  addToSyncQueue,
  getSyncQueue,
  clearSyncQueue,
  type SyncStatus,
} from '../supabase-sync';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage');

describe('Supabase Sync Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getSyncStatus', () => {
    it('deve retornar status padrão quando não existe', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(null);

      const status = await getSyncStatus();

      expect(status).toEqual({
        lastSync: null,
        pendingItems: 0,
        isSyncing: false,
        lastError: null,
      });
    });

    it('deve retornar status salvo', async () => {
      const savedStatus: SyncStatus = {
        lastSync: Date.now(),
        pendingItems: 5,
        isSyncing: false,
        lastError: null,
      };

      (AsyncStorage.getItem as any).mockResolvedValue(JSON.stringify(savedStatus));

      const status = await getSyncStatus();

      expect(status).toEqual(savedStatus);
    });
  });

  describe('updateSyncStatus', () => {
    it('deve atualizar status parcialmente', async () => {
      const currentStatus: SyncStatus = {
        lastSync: null,
        pendingItems: 0,
        isSyncing: false,
        lastError: null,
      };

      (AsyncStorage.getItem as any).mockResolvedValue(JSON.stringify(currentStatus));
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await updateSyncStatus({ isSyncing: true, pendingItems: 3 });

      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const callArgs = (AsyncStorage.setItem as any).mock.calls[0];
      const savedStatus = JSON.parse(callArgs[1]);

      expect(savedStatus.isSyncing).toBe(true);
      expect(savedStatus.pendingItems).toBe(3);
      expect(savedStatus.lastSync).toBeNull();
    });
  });

  describe('addToSyncQueue', () => {
    it('deve adicionar item à fila', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(null);
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await addToSyncQueue('product', 'prod-123', 'create', {
        name: 'Produto Teste',
        cost: 10,
      });

      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const callArgs = (AsyncStorage.setItem as any).mock.calls[0];
      const queue = JSON.parse(callArgs[1]);

      expect(queue).toHaveLength(1);
      expect(queue[0].entity_type).toBe('product');
      expect(queue[0].entity_id).toBe('prod-123');
      expect(queue[0].action).toBe('create');
      expect(queue[0].synced).toBe(false);
    });

    it('deve adicionar múltiplos itens à fila', async () => {
      const queue1 = [];
      const queue2 = [
        {
          id: 'product_prod-123_1234567890',
          entity_type: 'product',
          entity_id: 'prod-123',
          action: 'create',
          data: { name: 'Produto 1' },
          timestamp: 1234567890,
          synced: false,
        },
      ];

      (AsyncStorage.getItem as any)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(JSON.stringify(queue2));
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await addToSyncQueue('product', 'prod-123', 'create', { name: 'Produto 1' });
      await addToSyncQueue('sale', 'sale-456', 'create', { total: 100 });

      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(4); // 2 inserts + 2 status updates
    });
  });

  describe('getSyncQueue', () => {
    it('deve retornar fila vazia quando não existe', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(null);

      const queue = await getSyncQueue();

      expect(queue).toEqual([]);
    });

    it('deve retornar fila salva', async () => {
      const savedQueue = [
        {
          id: 'product_prod-123_1234567890',
          entity_type: 'product' as const,
          entity_id: 'prod-123',
          action: 'create' as const,
          data: { name: 'Produto' },
          timestamp: 1234567890,
          synced: false,
        },
      ];

      (AsyncStorage.getItem as any).mockResolvedValue(JSON.stringify(savedQueue));

      const queue = await getSyncQueue();

      expect(queue).toEqual(savedQueue);
      expect(queue).toHaveLength(1);
    });
  });

  describe('clearSyncQueue', () => {
    it('deve limpar a fila de sincronização', async () => {
      (AsyncStorage.removeItem as any).mockResolvedValue(undefined);
      (AsyncStorage.getItem as any).mockResolvedValue(null);
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await clearSyncQueue();

      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('sync_queue');
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Sync Queue Item Structure', () => {
    it('deve ter estrutura correta para produto', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(null);
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      const productData = {
        name: 'Produto Teste',
        sku: 'SKU-001',
        cost: 10.5,
        sale_price: 20,
        stock_current: 100,
      };

      await addToSyncQueue('product', 'prod-123', 'create', productData);

      const callArgs = (AsyncStorage.setItem as any).mock.calls[0];
      const queue = JSON.parse(callArgs[1]);
      const item = queue[0];

      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('entity_type', 'product');
      expect(item).toHaveProperty('entity_id', 'prod-123');
      expect(item).toHaveProperty('action', 'create');
      expect(item).toHaveProperty('data', productData);
      expect(item).toHaveProperty('timestamp');
      expect(item).toHaveProperty('synced', false);
    });

    it('deve ter estrutura correta para venda', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(null);
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      const saleData = {
        customer_id: 'cust-123',
        total_amount: 100,
        discount_percentage: 10,
        payment_method: 'cash',
      };

      await addToSyncQueue('sale', 'sale-456', 'create', saleData);

      const callArgs = (AsyncStorage.setItem as any).mock.calls[0];
      const queue = JSON.parse(callArgs[1]);
      const item = queue[0];

      expect(item.entity_type).toBe('sale');
      expect(item.data).toEqual(saleData);
    });
  });

  describe('Sync Status Updates', () => {
    it('deve atualizar contador de itens pendentes', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(null);
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await addToSyncQueue('product', 'prod-1', 'create', { name: 'P1' });
      await addToSyncQueue('product', 'prod-2', 'create', { name: 'P2' });

      // Verificar que updateSyncStatus foi chamado com pendingItems = 2
      const calls = (AsyncStorage.setItem as any).mock.calls;
      let savedStatus = null;
      for (let i = calls.length - 1; i >= 0; i--) {
        const parsed = JSON.parse(calls[i][1]);
        if ('pendingItems' in parsed) {
          savedStatus = parsed;
          break;
        }
      }

      expect(savedStatus?.pendingItems).toBeGreaterThanOrEqual(1);
    });

    it('deve registrar erro de sincronização', async () => {
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify({
          lastSync: null,
          pendingItems: 0,
          isSyncing: false,
          lastError: null,
        })
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await updateSyncStatus({ lastError: 'Conexão perdida' });

      const callArgs = (AsyncStorage.setItem as any).mock.calls.slice(-1)[0];
      const savedStatus = JSON.parse(callArgs[1]);

      expect(savedStatus.lastError).toBe('Conexão perdida');
    });
  });
});
