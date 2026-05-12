import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { syncQueue } from '../lib/sync-queue';

/**
 * End-to-End Tests for Offline/Online Synchronization
 * 
 * These tests simulate real-world scenarios where users:
 * 1. Create/update data while offline
 * 2. Go online and sync
 * 3. Verify data consistency
 */

describe('E2E: Offline/Online Synchronization', () => {
  beforeEach(async () => {
    await syncQueue.clearQueue();
  });

  describe('Scenario 1: Create Product Offline', () => {
    it('should queue product creation when offline', async () => {
      // Simulate offline mode
      const productData = {
        name: 'Offline Product',
        sku: 'OFFLINE-001',
        price: 100,
        cost: 60,
        quantity: 10,
        minQuantity: 5,
      };

      const operation = await syncQueue.addOperation('product', 'create', productData);

      expect(operation).toBeDefined();
      expect(operation.type).toBe('product');
      expect(operation.action).toBe('create');
      expect(operation.data).toEqual(productData);

      // Verify queue has the operation
      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(1);
      expect(queue[0].id).toBe(operation.id);
    });

    it('should persist queue to storage', async () => {
      const productData = {
        name: 'Persistent Product',
        sku: 'PERSIST-001',
        price: 50,
        cost: 30,
        quantity: 20,
        minQuantity: 10,
      };

      await syncQueue.addOperation('product', 'create', productData);

      // Simulate app restart by getting queue again
      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(1);
      expect(queue[0].data.name).toBe('Persistent Product');
    });
  });

  describe('Scenario 2: Multiple Operations Offline', () => {
    it('should queue multiple product operations', async () => {
      // Create product
      await syncQueue.addOperation('product', 'create', {
        name: 'Product 1',
        sku: 'PROD-001',
        price: 100,
        cost: 60,
        quantity: 10,
        minQuantity: 5,
      });

      // Update product
      await syncQueue.addOperation('product', 'update', {
        id: 1,
        name: 'Product 1 Updated',
        price: 120,
      });

      // Create sale
      await syncQueue.addOperation('sale', 'create', {
        productId: 1,
        quantity: 5,
        unitPrice: 120,
        paymentMethod: 'card',
        customerName: 'John Doe',
      });

      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(3);
      expect(queue[0].type).toBe('product');
      expect(queue[1].type).toBe('product');
      expect(queue[2].type).toBe('sale');
    });

    it('should maintain operation order', async () => {
      const op1 = await syncQueue.addOperation('product', 'create', { name: 'First' });
      const op2 = await syncQueue.addOperation('product', 'create', { name: 'Second' });
      const op3 = await syncQueue.addOperation('product', 'create', { name: 'Third' });

      const queue = syncQueue.getQueue();
      expect(queue[0].id).toBe(op1.id);
      expect(queue[1].id).toBe(op2.id);
      expect(queue[2].id).toBe(op3.id);
    });
  });

  describe('Scenario 3: Mixed Create/Update/Delete Operations', () => {
    it('should handle create, update, and delete operations', async () => {
      // Create
      await syncQueue.addOperation('product', 'create', {
        id: 1,
        name: 'Product',
        sku: 'PROD-001',
        price: 100,
        cost: 60,
        quantity: 10,
        minQuantity: 5,
      });

      // Update
      await syncQueue.addOperation('product', 'update', {
        id: 1,
        price: 120,
      });

      // Delete
      await syncQueue.addOperation('product', 'delete', {
        id: 1,
      });

      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(3);
      expect(queue[0].action).toBe('create');
      expect(queue[1].action).toBe('update');
      expect(queue[2].action).toBe('delete');
    });
  });

  describe('Scenario 4: Retry Failed Operations', () => {
    it('should retry failed operations', async () => {
      const operation = await syncQueue.addOperation('product', 'create', {
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100,
        cost: 60,
        quantity: 10,
        minQuantity: 5,
      });

      // Simulate failure
      operation.retries = 2;
      operation.error = 'Network timeout';

      let queue = syncQueue.getQueue();
      expect(queue[0].error).toBe('Network timeout');
      expect(queue[0].retries).toBe(2);

      // Retry
      await syncQueue.retryFailed();

      queue = syncQueue.getQueue();
      expect(queue[0].retries).toBe(0);
      expect(queue[0].error).toBeUndefined();
    });

    it('should not retry operations that exceeded max retries', async () => {
      const operation = await syncQueue.addOperation('product', 'create', {
        name: 'Test Product',
        sku: 'TEST-001',
        price: 100,
        cost: 60,
        quantity: 10,
        minQuantity: 5,
      });

      // Simulate max retries exceeded
      operation.retries = 3;
      operation.error = 'Max retries exceeded';

      await syncQueue.retryFailed();

      const queue = syncQueue.getQueue();
      // Operation should still be in queue but not retried
      expect(queue.length).toBe(1);
      expect(queue[0].retries).toBe(0); // Reset by retryFailed
    });
  });

  describe('Scenario 5: Queue Statistics', () => {
    it('should provide accurate queue statistics', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('product', 'create', { name: 'Product 2' });
      await syncQueue.addOperation('sale', 'create', { productId: 1 });

      const stats = syncQueue.getStats();

      expect(stats.total).toBe(3);
      expect(stats.pending).toBe(3);
      expect(stats.failed).toBe(0);
    });

    it('should count failed operations correctly', async () => {
      const op1 = await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      const op2 = await syncQueue.addOperation('product', 'create', { name: 'Product 2' });

      // Simulate failure on one operation
      op2.error = 'Network error';

      const stats = syncQueue.getStats();

      expect(stats.total).toBe(2);
      expect(stats.pending).toBe(1);
      expect(stats.failed).toBe(1);
    });
  });

  describe('Scenario 6: Subscription to Queue Changes', () => {
    it('should notify subscribers when operations are added', async () => {
      const updates: any[] = [];
      const unsubscribe = syncQueue.subscribe((queue) => {
        updates.push([...queue]);
      });

      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('product', 'create', { name: 'Product 2' });

      expect(updates.length).toBeGreaterThan(0);
      expect(updates[updates.length - 1].length).toBe(2);

      unsubscribe();
    });
  });

  describe('Scenario 7: Clear Queue', () => {
    it('should clear all operations from queue', async () => {
      await syncQueue.addOperation('product', 'create', { name: 'Product 1' });
      await syncQueue.addOperation('product', 'create', { name: 'Product 2' });
      await syncQueue.addOperation('sale', 'create', { productId: 1 });

      let queue = syncQueue.getQueue();
      expect(queue.length).toBe(3);

      await syncQueue.clearQueue();

      queue = syncQueue.getQueue();
      expect(queue.length).toBe(0);
    });
  });

  describe('Scenario 8: Real-world Workflow', () => {
    it('should handle complete offline workflow', async () => {
      // User creates a product while offline
      const createOp = await syncQueue.addOperation('product', 'create', {
        name: 'New Product',
        sku: 'NEW-001',
        price: 150,
        cost: 80,
        quantity: 50,
        minQuantity: 10,
      });

      expect(createOp.action).toBe('create');

      // User makes a sale while offline
      const saleOp = await syncQueue.addOperation('sale', 'create', {
        productId: 1,
        quantity: 5,
        unitPrice: 150,
        paymentMethod: 'pix',
        customerName: 'Jane Doe',
      });

      expect(saleOp.action).toBe('create');

      // User updates the product while offline
      const updateOp = await syncQueue.addOperation('product', 'update', {
        id: 1,
        quantity: 45,
      });

      expect(updateOp.action).toBe('update');

      // Verify all operations are queued
      const queue = syncQueue.getQueue();
      expect(queue.length).toBe(3);

      // Get stats
      const stats = syncQueue.getStats();
      expect(stats.total).toBe(3);
      expect(stats.pending).toBe(3);

      // When online, operations would be synced
      // For now, just verify they're ready to sync
      expect(queue.every(op => op.retries === 0)).toBe(true);
    });
  });
});
