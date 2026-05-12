import { describe, it, expect, beforeEach, vi } from 'vitest';
import { syncQueue } from './sync-queue';

describe('SyncQueueService', () => {
  beforeEach(async () => {
    await syncQueue.clearQueue();
  });

  describe('addOperation', () => {
    it('should add a product creation operation to the queue', async () => {
      const operation = await syncQueue.addOperation('product', 'create', {
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100,
      });

      expect(operation).toBeDefined();
      expect(operation.type).toBe('product');
      expect(operation.action).toBe('create');
      expect(operation.retries).toBe(0);
    });

    it('should add a sale creation operation to the queue', async () => {
      const operation = await syncQueue.addOperation('sale', 'create', {
        productId: 1,
        quantity: 5,
        unitPrice: 100,
      });

      expect(operation.type).toBe('sale');
      expect(operation.action).toBe('create');
    });

    it('should add multiple operations to the queue', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('product', 'update', { id: 1, name: 'Product 1 Updated' });
      await syncQueue.addOperation('sale', 'create', { productId: 1, quantity: 5 });

      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(3);
    });

    it('should generate unique operation IDs', async () => {
      const op1 = await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      const op2 = await syncQueue.addOperation('product', 'create', { name: 'Product 2' });

      expect(op1.id).not.toBe(op2.id);
    });
  });

  describe('getQueue', () => {
    it('should return empty queue initially', () => {
      const queue = syncQueue.getQueue();
      expect(queue).toEqual([]);
    });

    it('should return all queued operations', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('sale', 'create', { productId: 1 });

      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(2);
    });

    it('should return a copy of the queue', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });

      const queue1 = syncQueue.getQueue();
      const queue2 = syncQueue.getQueue();

      expect(queue1).toEqual(queue2);
      expect(queue1).not.toBe(queue2);
    });
  });

  describe('getStats', () => {
    it('should return correct stats for empty queue', () => {
      const stats = syncQueue.getStats();

      expect(stats.total).toBe(0);
      expect(stats.pending).toBe(0);
      expect(stats.failed).toBe(0);
      expect(stats.isSyncing).toBe(false);
    });

    it('should return correct stats with pending operations', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('sale', 'create', { productId: 1 });

      const stats = syncQueue.getStats();

      expect(stats.total).toBe(2);
      expect(stats.pending).toBe(2);
      expect(stats.failed).toBe(0);
    });
  });

  describe('subscribe', () => {
    it('should notify listeners when operations are added', async () => {
      const listener = vi.fn();
      const unsubscribe = syncQueue.subscribe(listener);

      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });

      expect(listener).toHaveBeenCalled();
      expect(listener.mock.calls[0][0].length).toBe(1);

      unsubscribe();
    });

    it('should allow unsubscribing from updates', async () => {
      const listener = vi.fn();
      const unsubscribe = syncQueue.subscribe(listener);

      unsubscribe();

      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });

      // Listener should not be called after unsubscribe
      expect(listener).not.toHaveBeenCalled();
    });

    it('should support multiple listeners', async () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();

      syncQueue.subscribe(listener1);
      syncQueue.subscribe(listener2);

      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });

      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });
  });

  describe('clearQueue', () => {
    it('should clear all operations from the queue', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('sale', 'create', { productId: 1 });

      await syncQueue.clearQueue();

      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(0);
    });

    it('should notify listeners when queue is cleared', async () => {
      const listener = vi.fn();
      syncQueue.subscribe(listener);

      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      listener.mockClear();

      await syncQueue.clearQueue();

      expect(listener).toHaveBeenCalledWith([]);
    });
  });

  describe('retryFailed', () => {
    it('should reset retry count for failed operations', async () => {
      const operation = await syncQueue.addOperation('product', 'create', { name: 'Product 1' });

      // Simulate failure
      operation.retries = 3;
      operation.error = 'Network error';

      await syncQueue.retryFailed();

      const queue = syncQueue.getQueue();
      const retried = queue.find(op => op.id === operation.id);

      expect(retried?.retries).toBe(0);
      expect(retried?.error).toBeUndefined();
    });
  });

  describe('operation structure', () => {
    it('should have correct operation structure', async () => {
      const operation = await syncQueue.addOperation('product', 'create', {
        name: 'Test Product',
      });

      expect(operation).toHaveProperty('id');
      expect(operation).toHaveProperty('type');
      expect(operation).toHaveProperty('action');
      expect(operation).toHaveProperty('data');
      expect(operation).toHaveProperty('timestamp');
      expect(operation).toHaveProperty('retries');
      expect(operation).toHaveProperty('maxRetries');
    });

    it('should have correct timestamp', async () => {
      const before = Date.now();
      const operation = await syncQueue.addOperation('product', 'create', {});
      const after = Date.now();

      expect(operation.timestamp).toBeGreaterThanOrEqual(before);
      expect(operation.timestamp).toBeLessThanOrEqual(after);
    });

    it('should have maxRetries set to 3', async () => {
      const operation = await syncQueue.addOperation('product', 'create', {});
      expect(operation.maxRetries).toBe(3);
    });
  });
});
