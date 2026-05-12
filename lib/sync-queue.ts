/**
 * Sync Queue Service
 * Handles offline-first synchronization for products and sales
 * Queues operations when offline and syncs when online
 */

let AsyncStorage: any;

// Use mock storage in tests, real AsyncStorage in production
if (typeof window === 'undefined') {
  // Node.js environment (tests)
  const mockStorage: Record<string, string> = {};
  AsyncStorage = {
    getItem: async (key: string) => mockStorage[key] || null,
    setItem: async (key: string, value: string) => {
      mockStorage[key] = value;
    },
    removeItem: async (key: string) => {
      delete mockStorage[key];
    },
  };
} else {
  // React Native environment
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
}

export interface QueuedOperation {
  id: string;
  type: 'product' | 'sale';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
  retries: number;
  maxRetries: number;
  error?: string;
}

const QUEUE_KEY = 'sync_queue';
const MAX_RETRIES = 3;
const SYNC_INTERVAL = 5000; // 5 seconds

class SyncQueueService {
  private queue: QueuedOperation[] = [];
  private isOnline = true;
  private isSyncing = false;
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private listeners: ((queue: QueuedOperation[]) => void)[] = [];

  constructor() {
    this.initialize();
  }

  private async initialize() {
    // Load queue from storage
    await this.loadQueue();

    // For now, assume online (NetInfo is optional)
    // In production, integrate with actual network monitoring
    this.isOnline = true;

    if (this.isOnline) {
      this.startSyncing();
    }
  }

  /**
   * Add operation to queue
   */
  async addOperation(
    type: 'product' | 'sale',
    action: 'create' | 'update' | 'delete',
    data: any
  ): Promise<QueuedOperation> {
    const operation: QueuedOperation = {
      id: `${type}_${action}_${Date.now()}`,
      type,
      action,
      data,
      timestamp: Date.now(),
      retries: 0,
      maxRetries: MAX_RETRIES,
    };

    this.queue.push(operation);
    await this.saveQueue();
    this.notifyListeners();

    // Try to sync immediately if online
    if (this.isOnline && !this.isSyncing) {
      this.startSyncing();
    }

    return operation;
  }

  /**
   * Get all queued operations
   */
  getQueue(): QueuedOperation[] {
    return [...this.queue];
  }

  /**
   * Get queue statistics
   */
  getStats() {
    return {
      total: this.queue.length,
      pending: this.queue.filter(op => !op.error).length,
      failed: this.queue.filter(op => op.error).length,
      isOnline: this.isOnline,
      isSyncing: this.isSyncing,
    };
  }

  /**
   * Subscribe to queue changes
   */
  subscribe(listener: (queue: QueuedOperation[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Start syncing operations
   */
  private startSyncing() {
    if (this.isSyncing || this.syncInterval) return;

    this.isSyncing = true;
    this.syncInterval = setInterval(() => {
      this.sync().catch(error => console.error('Sync error:', error));
    }, SYNC_INTERVAL);

    // Sync immediately
    this.sync().catch(error => console.error('Initial sync error:', error));
  }

  /**
   * Stop syncing operations
   */
  private stopSyncing() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.isSyncing = false;
  }

  /**
   * Sync all queued operations
   */
  private async sync() {
    if (!this.isOnline || this.queue.length === 0) {
      if (!this.isOnline) {
        this.stopSyncing();
      }
      return;
    }

    const pendingOperations = this.queue.filter(op => !op.error || op.retries < op.maxRetries);

    for (const operation of pendingOperations) {
      try {
        await this.syncOperation(operation);
        // Remove from queue after successful sync
        this.queue = this.queue.filter(op => op.id !== operation.id);
      } catch (error) {
        operation.retries++;
        operation.error = error instanceof Error ? error.message : 'Unknown error';

        if (operation.retries >= operation.maxRetries) {
          console.error(`Operation ${operation.id} failed after ${operation.maxRetries} retries`);
        }
      }
    }

    await this.saveQueue();
    this.notifyListeners();

    // Stop syncing if queue is empty
    if (this.queue.length === 0) {
      this.stopSyncing();
    }
  }

  /**
   * Sync a single operation
   */
  private async syncOperation(operation: QueuedOperation): Promise<void> {
    const token = await this.getAccessToken();
    if (!token) {
      throw new Error('No access token available');
    }

    const API_URL = 'http://localhost:3000/api';
    let url: string;
    let method: string;

    if (operation.type === 'product') {
      if (operation.action === 'create') {
        url = `${API_URL}/products`;
        method = 'POST';
      } else if (operation.action === 'update') {
        url = `${API_URL}/products/${operation.data.id}`;
        method = 'PUT';
      } else {
        url = `${API_URL}/products/${operation.data.id}`;
        method = 'DELETE';
      }
    } else {
      if (operation.action === 'create') {
        url = `${API_URL}/sales`;
        method = 'POST';
      } else if (operation.action === 'update') {
        url = `${API_URL}/sales/${operation.data.id}`;
        method = 'PUT';
      } else {
        url = `${API_URL}/sales/${operation.data.id}`;
        method = 'DELETE';
      }
    }

    const options: RequestInit = {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };

    if (method !== 'DELETE') {
      options.body = JSON.stringify(operation.data);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }
  }

  /**
   * Get access token
   */
  private async getAccessToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      return token;
    } catch {
      return null;
    }
  }

  /**
   * Load queue from storage
   */
  private async loadQueue() {
    try {
      const data = await AsyncStorage.getItem(QUEUE_KEY);
      if (data) {
        this.queue = JSON.parse(data);
      }
    } catch (error) {
      console.error('Failed to load queue:', error);
    }
  }

  /**
   * Save queue to storage
   */
  private async saveQueue() {
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to save queue:', error);
    }
  }

  /**
   * Notify all listeners
   */
  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.queue]));
  }

  /**
   * Clear queue (for testing)
   */
  async clearQueue() {
    this.queue = [];
    await this.saveQueue();
    this.notifyListeners();
  }

  /**
   * Retry failed operations
   */
  async retryFailed() {
    const failedOps = this.queue.filter(op => op.error);
    failedOps.forEach(op => {
      op.retries = 0;
      op.error = undefined;
    });
    await this.saveQueue();
    if (this.isOnline && !this.isSyncing) {
      this.startSyncing();
    }
  }
}

// Export singleton instance
export const syncQueue = new SyncQueueService();
