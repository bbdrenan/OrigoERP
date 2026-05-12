import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../hooks/use-auth';

export enum WebSocketEventType {
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  AUTH = 'auth',
  PRODUCT_CREATED = 'product.created',
  PRODUCT_UPDATED = 'product.updated',
  PRODUCT_DELETED = 'product.deleted',
  SALE_CREATED = 'sale.created',
  SALE_UPDATED = 'sale.updated',
  SALE_DELETED = 'sale.deleted',
  SYNC_START = 'sync.start',
  SYNC_COMPLETE = 'sync.complete',
  SYNC_ERROR = 'sync.error',
  NOTIFICATION = 'notification',
  PING = 'ping',
  PONG = 'pong',
}

export interface WebSocketMessage {
  type: WebSocketEventType;
  data: any;
  timestamp: number;
  userId?: string;
}

export interface WebSocketListener {
  (message: WebSocketMessage): void;
}

/**
 * Cliente WebSocket para sincronização real-time
 */
class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private token: string | null = null;
  private deviceId: string;
  private listeners: Map<WebSocketEventType, Set<WebSocketListener>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private heartbeatInterval: any = null;
  private isAuthenticated = false;

  constructor(url: string = 'wss://api.origoerp.com.br/ws') {
    this.url = url;
    this.deviceId = this.generateDeviceId();
  }

  /**
   * Conectar ao servidor WebSocket
   */
  public connect(token: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('[WebSocket] Já conectado');
      return;
    }

    this.token = token;

    try {
      console.log('[WebSocket] Conectando a', this.url);
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => this.handleOpen();
      this.ws.onmessage = (event) => this.handleMessage(event.data);
      this.ws.onclose = () => this.handleClose();
      this.ws.onerror = (error) => this.handleError(error);
    } catch (error) {
      console.error('[WebSocket] Erro ao conectar:', error);
      this.scheduleReconnect();
    }
  }

  /**
   * Desconectar do servidor
   */
  public disconnect() {
    console.log('[WebSocket] Desconectando');
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isAuthenticated = false;
  }

  /**
   * Enviar mensagem
   */
  public send(message: WebSocketMessage) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('[WebSocket] WebSocket não está conectado');
      return;
    }

    try {
      this.ws.send(JSON.stringify(message));
    } catch (error) {
      console.error('[WebSocket] Erro ao enviar mensagem:', error);
    }
  }

  /**
   * Registrar listener para evento
   */
  public on(eventType: WebSocketEventType, listener: WebSocketListener) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(listener);

    // Retornar função para remover listener
    return () => {
      const listeners = this.listeners.get(eventType);
      if (listeners) {
        listeners.delete(listener);
      }
    };
  }

  /**
   * Remover listener
   */
  public off(eventType: WebSocketEventType, listener: WebSocketListener) {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.delete(listener);
    }
  }

  /**
   * Emitir evento para todos os listeners
   */
  private emit(eventType: WebSocketEventType, message: WebSocketMessage) {
    const listeners = this.listeners.get(eventType);
    if (listeners) {
      listeners.forEach((listener) => {
        try {
          listener(message);
        } catch (error) {
          console.error('[WebSocket] Erro em listener:', error);
        }
      });
    }
  }

  /**
   * Handler para conexão aberta
   */
  private handleOpen() {
    console.log('[WebSocket] Conectado');
    this.reconnectAttempts = 0;

    // Autenticar
    if (this.token) {
      this.send({
        type: WebSocketEventType.AUTH,
        data: { token: this.token, deviceId: this.deviceId },
        timestamp: Date.now(),
      });
    }

    // Iniciar heartbeat
    this.startHeartbeat();
  }

  /**
   * Handler para mensagem recebida
   */
  private handleMessage(data: string) {
    try {
      const message: WebSocketMessage = JSON.parse(data);

      // Verificar autenticação
      if (message.type === WebSocketEventType.AUTH) {
        if (message.data.success) {
          console.log('[WebSocket] Autenticado');
          this.isAuthenticated = true;
        } else {
          console.error('[WebSocket] Erro de autenticação:', message.data.error);
          this.disconnect();
        }
      }

      // Responder a ping
      if (message.type === WebSocketEventType.PING) {
        this.send({
          type: WebSocketEventType.PONG,
          data: { timestamp: Date.now() },
          timestamp: Date.now(),
        });
      }

      // Emitir evento
      this.emit(message.type, message);
    } catch (error) {
      console.error('[WebSocket] Erro ao processar mensagem:', error);
    }
  }

  /**
   * Handler para desconexão
   */
  private handleClose() {
    console.log('[WebSocket] Desconectado');
    this.isAuthenticated = false;
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    this.scheduleReconnect();
  }

  /**
   * Handler para erro
   */
  private handleError(error: Event) {
    console.error('[WebSocket] Erro:', error);
  }

  /**
   * Agendar reconexão
   */
  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] Máximo de tentativas de reconexão atingido');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`[WebSocket] Reconectando em ${delay}ms (tentativa ${this.reconnectAttempts})`);
    setTimeout(() => {
      if (this.token) {
        this.connect(this.token);
      }
    }, delay);
  }

  /**
   * Iniciar heartbeat
   */
  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({
          type: WebSocketEventType.PING,
          data: { timestamp: Date.now() },
          timestamp: Date.now(),
        });
      }
    }, 30000); // A cada 30 segundos
  }

  /**
   * Gerar ID único do dispositivo
   */
  private generateDeviceId(): string {
    return `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Obter status de conexão
   */
  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN && this.isAuthenticated;
  }

  /**
   * Notificar produto criado
   */
  public notifyProductCreated(product: any) {
    this.send({
      type: WebSocketEventType.PRODUCT_CREATED,
      data: product,
      timestamp: Date.now(),
    });
  }

  /**
   * Notificar produto atualizado
   */
  public notifyProductUpdated(product: any) {
    this.send({
      type: WebSocketEventType.PRODUCT_UPDATED,
      data: product,
      timestamp: Date.now(),
    });
  }

  /**
   * Notificar produto deletado
   */
  public notifyProductDeleted(productId: string) {
    this.send({
      type: WebSocketEventType.PRODUCT_DELETED,
      data: { productId },
      timestamp: Date.now(),
    });
  }

  /**
   * Notificar venda criada
   */
  public notifySaleCreated(sale: any) {
    this.send({
      type: WebSocketEventType.SALE_CREATED,
      data: sale,
      timestamp: Date.now(),
    });
  }

  /**
   * Notificar venda atualizada
   */
  public notifySaleUpdated(sale: any) {
    this.send({
      type: WebSocketEventType.SALE_UPDATED,
      data: sale,
      timestamp: Date.now(),
    });
  }

  /**
   * Notificar venda deletada
   */
  public notifySaleDeleted(saleId: string) {
    this.send({
      type: WebSocketEventType.SALE_DELETED,
      data: { saleId },
      timestamp: Date.now(),
    });
  }
}

// Instância global do cliente WebSocket
export const wsClient = new WebSocketClient();

/**
 * Hook para usar WebSocket no app
 */
export function useWebSocket() {
  const auth = useAuth();
  const user = auth.user;
  const token = user ? (user as any).token : null;
  const unsubscribeRef = useRef<(() => void)[]>([]);

  // Conectar quando componente monta
  useEffect(() => {
    if (user && token) {
      wsClient.connect(token);
    }

    return () => {
      // Desconectar quando componente desmonta
      // (opcional - pode manter conectado)
    };
  }, [user, token]);

  // Registrar listener
  const on = useCallback(
    (eventType: WebSocketEventType, listener: WebSocketListener) => {
      const unsubscribe = wsClient.on(eventType, listener);
      unsubscribeRef.current.push(unsubscribe);
      return unsubscribe;
    },
    []
  );

  // Desregistrar listener
  const off = useCallback((eventType: WebSocketEventType, listener: WebSocketListener) => {
    wsClient.off(eventType, listener);
  }, []);

  // Enviar mensagem
  const send = useCallback((message: WebSocketMessage) => {
    wsClient.send(message);
  }, []);

  // Obter status
  const isConnected = useCallback(() => {
    return wsClient.isConnected();
  }, []);

  // Limpar listeners ao desmontar
  useEffect(() => {
    return () => {
      unsubscribeRef.current.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  return {
    on,
    off,
    send,
    isConnected,
    wsClient,
  };
}
