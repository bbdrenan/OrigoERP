import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { AuthServiceBackend } from './auth-service';

/**
 * Tipos de eventos WebSocket
 */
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

interface ConnectedClient {
  ws: WebSocket;
  userId: string;
  deviceId: string;
  isAlive: boolean;
  lastHeartbeat: number;
}

export class WebSocketServerManager {
  private wss: WebSocketServer;
  private clients: Map<string, ConnectedClient> = new Map();
  private userConnections: Map<string, Set<string>> = new Map();
  private heartbeatInterval: any = null;

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.setupWebSocketServer();
    this.startHeartbeat();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: WebSocket) => {
      console.log('[WebSocket] Novo cliente conectado');

      ws.on('message', (data: string) => {
        this.handleMessage(ws, data);
      });

      ws.on('close', () => {
        this.handleDisconnect(ws);
      });

      ws.on('error', (error: Error) => {
        console.error('[WebSocket] Erro:', error.message);
      });

      this.send(ws, {
        type: WebSocketEventType.CONNECT,
        data: { message: 'Conectado ao servidor WebSocket' },
        timestamp: Date.now(),
      });
    });
  }

  private async handleMessage(ws: WebSocket, data: string) {
    try {
      const message: WebSocketMessage = JSON.parse(data);

      if (message.type === WebSocketEventType.AUTH) {
        await this.handleAuth(ws, message);
        return;
      }

      const clientId = this.findClientId(ws);
      if (!clientId) {
        this.send(ws, {
          type: WebSocketEventType.AUTH,
          data: { error: 'Não autenticado' },
          timestamp: Date.now(),
        });
        return;
      }

      const client = this.clients.get(clientId);
      if (!client) {
        return;
      }

      switch (message.type) {
        case WebSocketEventType.PING:
          this.handlePing(ws, clientId);
          break;

        case WebSocketEventType.PRODUCT_CREATED:
        case WebSocketEventType.PRODUCT_UPDATED:
        case WebSocketEventType.PRODUCT_DELETED:
        case WebSocketEventType.SALE_CREATED:
        case WebSocketEventType.SALE_UPDATED:
        case WebSocketEventType.SALE_DELETED:
        case WebSocketEventType.SYNC_START:
        case WebSocketEventType.SYNC_COMPLETE:
        case WebSocketEventType.SYNC_ERROR:
          this.broadcastToUser(client.userId, message);
          break;

        default:
          console.log('[WebSocket] Tipo de evento desconhecido:', message.type);
      }
    } catch (error) {
      console.error('[WebSocket] Erro ao processar mensagem:', error);
      this.send(ws, {
        type: WebSocketEventType.NOTIFICATION,
        data: { error: 'Erro ao processar mensagem' },
        timestamp: Date.now(),
      });
    }
  }

  private async handleAuth(ws: WebSocket, message: WebSocketMessage) {
    try {
      const { token, deviceId } = message.data;

      if (!token || !deviceId) {
        this.send(ws, {
          type: WebSocketEventType.AUTH,
          data: { error: 'Token ou deviceId faltando' },
          timestamp: Date.now(),
        });
        return;
      }

      let decoded: any;
      try {
        decoded = AuthServiceBackend.verifyToken(token);
      } catch (e) {
        decoded = null;
      }
      if (!decoded || !decoded.userId) {
        this.send(ws, {
          type: WebSocketEventType.AUTH,
          data: { error: 'Token inválido' },
          timestamp: Date.now(),
        });
        return;
      }

      const userId = decoded.userId;
      const clientId = `${userId}-${deviceId}`;
      
      this.clients.set(clientId, {
        ws,
        userId,
        deviceId,
        isAlive: true,
        lastHeartbeat: Date.now(),
      });

      if (!this.userConnections.has(userId)) {
        this.userConnections.set(userId, new Set());
      }
      this.userConnections.get(userId)!.add(clientId);

      console.log(`[WebSocket] Cliente autenticado: ${clientId}`);

      this.send(ws, {
        type: WebSocketEventType.AUTH,
        data: { success: true, userId, clientId },
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('[WebSocket] Erro ao autenticar:', error);
      this.send(ws, {
        type: WebSocketEventType.AUTH,
        data: { error: 'Erro ao autenticar' },
        timestamp: Date.now(),
      });
    }
  }

  private handlePing(ws: WebSocket, clientId: string) {
    const client = this.clients.get(clientId);
    if (client) {
      client.isAlive = true;
      client.lastHeartbeat = Date.now();
    }

    this.send(ws, {
      type: WebSocketEventType.PONG,
      data: { timestamp: Date.now() },
      timestamp: Date.now(),
    });
  }

  private handleDisconnect(ws: WebSocket) {
    const clientId = this.findClientId(ws);
    if (!clientId) {
      return;
    }

    const client = this.clients.get(clientId);
    if (client) {
      this.clients.delete(clientId);

      const userConnections = this.userConnections.get(client.userId);
      if (userConnections) {
        userConnections.delete(clientId);
        if (userConnections.size === 0) {
          this.userConnections.delete(client.userId);
        }
      }

      console.log(`[WebSocket] Cliente desconectado: ${clientId}`);
    }
  }

  private send(ws: WebSocket, message: WebSocketMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  public broadcastToUser(userId: string, message: WebSocketMessage) {
    const userConnections = this.userConnections.get(userId);
    if (!userConnections) {
      return;
    }

    message.userId = userId;
    message.timestamp = Date.now();

    userConnections.forEach((clientId) => {
      const client = this.clients.get(clientId);
      if (client) {
        this.send(client.ws, message);
      }
    });
  }

  public notifyUser(userId: string, title: string, body: string, data?: any) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.NOTIFICATION,
      data: { title, body, ...data },
      timestamp: Date.now(),
    });
  }

  public notifyProductCreated(userId: string, product: any) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.PRODUCT_CREATED,
      data: product,
      timestamp: Date.now(),
    });
  }

  public notifyProductUpdated(userId: string, product: any) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.PRODUCT_UPDATED,
      data: product,
      timestamp: Date.now(),
    });
  }

  public notifyProductDeleted(userId: string, productId: string) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.PRODUCT_DELETED,
      data: { productId },
      timestamp: Date.now(),
    });
  }

  public notifySaleCreated(userId: string, sale: any) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.SALE_CREATED,
      data: sale,
      timestamp: Date.now(),
    });
  }

  public notifySaleUpdated(userId: string, sale: any) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.SALE_UPDATED,
      data: sale,
      timestamp: Date.now(),
    });
  }

  public notifySaleDeleted(userId: string, saleId: string) {
    this.broadcastToUser(userId, {
      type: WebSocketEventType.SALE_DELETED,
      data: { saleId },
      timestamp: Date.now(),
    });
  }

  private findClientId(ws: WebSocket): string | null {
    for (const [clientId, client] of this.clients.entries()) {
      if (client.ws === ws) {
        return clientId;
      }
    }
    return null;
  }

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      const now = Date.now();
      const timeout = 30000;

      this.clients.forEach((client, clientId) => {
        if (now - client.lastHeartbeat > timeout) {
          console.log(`[WebSocket] Cliente inativo, desconectando: ${clientId}`);
          client.ws.close();
        } else {
          this.send(client.ws, {
            type: WebSocketEventType.PING,
            data: { timestamp: now },
            timestamp: now,
          });
        }
      });
    }, 15000);
  }

  public stop() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    this.wss.close();
  }

  public getStats() {
    return {
      totalClients: this.clients.size,
      totalUsers: this.userConnections.size,
      clients: Array.from(this.clients.entries()).map(([clientId, client]) => ({
        clientId,
        userId: client.userId,
        deviceId: client.deviceId,
        isAlive: client.isAlive,
      })),
    };
  }
}

export let wsManager: WebSocketServerManager | null = null;

export function initWebSocket(server: Server) {
  wsManager = new WebSocketServerManager(server);
  console.log('[WebSocket] Servidor iniciado');
  return wsManager;
}

export function getWebSocketManager(): WebSocketServerManager {
  if (!wsManager) {
    throw new Error('WebSocket não foi inicializado');
  }
  return wsManager;
}
