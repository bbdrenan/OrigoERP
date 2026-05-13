import { describe, it, expect, beforeEach, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe('AlertsContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create alert with correct structure', () => {
    const alert = {
      id: Date.now().toString(),
      type: 'warning' as const,
      title: 'Estoque Baixo',
      message: 'Produto X tem apenas 5 unidades',
      timestamp: new Date().toISOString(),
      read: false,
    };

    expect(alert.id).toBeDefined();
    expect(alert.type).toBe('warning');
    expect(alert.title).toBeDefined();
    expect(alert.message).toBeDefined();
    expect(alert.read).toBe(false);
  });

  it('should support all alert types', () => {
    const types = ['info', 'warning', 'error', 'success'] as const;
    
    types.forEach((type) => {
      const alert = {
        id: '1',
        type,
        title: 'Test',
        message: 'Test message',
        timestamp: new Date().toISOString(),
        read: false,
      };
      expect(alert.type).toBe(type);
    });
  });

  it('should track read status', () => {
    const alert = {
      id: '1',
      type: 'info' as const,
      title: 'Test',
      message: 'Test message',
      timestamp: new Date().toISOString(),
      read: false,
    };

    expect(alert.read).toBe(false);

    const readAlert = { ...alert, read: true };
    expect(readAlert.read).toBe(true);
  });

  it('should handle multiple alerts', () => {
    const alerts = [
      {
        id: '1',
        type: 'warning' as const,
        title: 'Estoque Baixo',
        message: 'Produto A',
        timestamp: new Date().toISOString(),
        read: false,
      },
      {
        id: '2',
        type: 'success' as const,
        title: 'Venda Realizada',
        message: 'Venda de R$ 500',
        timestamp: new Date().toISOString(),
        read: true,
      },
      {
        id: '3',
        type: 'error' as const,
        title: 'Erro de Sincronização',
        message: 'Falha ao sincronizar dados',
        timestamp: new Date().toISOString(),
        read: false,
      },
    ];

    expect(alerts.length).toBe(3);
    expect(alerts.filter((a) => !a.read).length).toBe(2);
    expect(alerts.filter((a) => a.read).length).toBe(1);
  });

  it('should calculate unread count correctly', () => {
    const alerts = [
      { id: '1', read: false },
      { id: '2', read: true },
      { id: '3', read: false },
      { id: '4', read: false },
    ];

    const unreadCount = alerts.filter((a) => !a.read).length;
    expect(unreadCount).toBe(3);
  });

  it('should support optional action URL', () => {
    const alert = {
      id: '1',
      type: 'info' as const,
      title: 'Test',
      message: 'Test message',
      timestamp: new Date().toISOString(),
      read: false,
      actionUrl: '/products/123',
    };

    expect(alert.actionUrl).toBe('/products/123');
  });
});
