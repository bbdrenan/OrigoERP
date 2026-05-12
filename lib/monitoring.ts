/**
 * Serviço de Monitoramento e Analytics
 * Integração com Sentry, New Relic e Firebase
 */

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
}

/**
 * Inicializar monitoramento
 */
export function initMonitoring() {
  console.log('[Monitoring] Inicializando serviço de monitoramento...');

  // Configurar Sentry (quando instalado)
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    console.log('[Monitoring] Sentry detectado');
  }

  // Configurar Firebase Analytics (quando instalado)
  if (typeof window !== 'undefined' && (window as any).firebase) {
    console.log('[Monitoring] Firebase detectado');
  }
}

/**
 * Rastrear erro
 */
export function captureError(error: Error, context?: Record<string, any>) {
  console.error('[Error]', error.message, context);

  // Enviar para Sentry se disponível
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.captureException(error, { contexts: { app: context } });
  }

  // Enviar para backend
  sendToBackend({
    type: 'error',
    message: error.message,
    stack: error.stack,
    context,
  });
}

/**
 * Rastrear mensagem
 */
export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  console.log(`[${level.toUpperCase()}]`, message);

  // Enviar para Sentry se disponível
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.captureMessage(message, level);
  }
}

/**
 * Definir usuário para rastreamento
 */
export function setUser(userId: string, email: string, name: string) {
  console.log('[User]', { userId, email, name });

  // Enviar para Sentry se disponível
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.setUser({ id: userId, email, username: name });
  }
}

/**
 * Limpar usuário
 */
export function clearUser() {
  console.log('[User] Limpando usuário');

  // Enviar para Sentry se disponível
  if (typeof window !== 'undefined' && (window as any).Sentry) {
    (window as any).Sentry.setUser(null);
  }
}

/**
 * Analytics Service
 */
class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private sessionId = this.generateSessionId();

  /**
   * Rastrear evento
   */
  trackEvent(event: AnalyticsEvent) {
    this.events.push(event);
    console.log('[Analytics]', event.name, event.properties);

    // Enviar para backend
    this.sendToBackend(event);
  }

  /**
   * Rastrear login
   */
  trackLogin(userId: string, method: 'email' | 'oauth' | 'biometric') {
    this.trackEvent({
      name: 'login',
      properties: {
        userId,
        method,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Rastrear criação de produto
   */
  trackProductCreated(productId: string, price: number) {
    this.trackEvent({
      name: 'product_created',
      properties: {
        productId,
        price,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Rastrear venda
   */
  trackSaleCreated(saleId: string, total: number, itemCount: number) {
    this.trackEvent({
      name: 'sale_created',
      properties: {
        saleId,
        total,
        itemCount,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Rastrear sincronização
   */
  trackSyncCompleted(itemsCount: number, duration: number, success: boolean) {
    this.trackEvent({
      name: 'sync_completed',
      properties: {
        itemsCount,
        duration,
        success,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Rastrear erro de sincronização
   */
  trackSyncError(error: string, itemsCount: number) {
    this.trackEvent({
      name: 'sync_error',
      properties: {
        error,
        itemsCount,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Rastrear notificação push
   */
  trackPushNotification(type: string, action: string) {
    this.trackEvent({
      name: 'push_notification',
      properties: {
        type,
        action,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Rastrear 2FA
   */
  track2FAEnabled(userId: string, method: 'sms' | 'email' | 'authenticator') {
    this.trackEvent({
      name: '2fa_enabled',
      properties: {
        userId,
        method,
        timestamp: new Date().toISOString(),
      },
    });
  }

  /**
   * Enviar eventos para backend
   */
  private async sendToBackend(event: AnalyticsEvent) {
    try {
      await fetch('https://api.origoerp.com.br/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...event,
          sessionId: this.sessionId,
        }),
      }).catch(() => {
        // Falha silenciosa em desenvolvimento
      });
    } catch (error) {
      console.error('[Analytics] Falha ao enviar evento:', error);
    }
  }

  /**
   * Obter eventos
   */
  getEvents() {
    return this.events;
  }

  /**
   * Limpar eventos
   */
  clearEvents() {
    this.events = [];
  }

  /**
   * Gerar ID de sessão
   */
  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const analytics = new AnalyticsService();

/**
 * Performance Monitoring
 */
export class PerformanceMonitor {
  private metrics: Map<string, number> = new Map();

  /**
   * Iniciar medição
   */
  start(label: string): () => void {
    const startTime = performance.now();

    return () => {
      const duration = performance.now() - startTime;
      this.metrics.set(label, duration);

      // Log em desenvolvimento
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Performance] ${label}: ${duration.toFixed(2)}ms`);
      }

      // Alertar se lento
      if (duration > 1000) {
        captureMessage(`Operação lenta: ${label} (${duration.toFixed(2)}ms)`, 'warning');
      }
    };
  }

  /**
   * Obter métrica
   */
  getMetric(label: string): number | undefined {
    return this.metrics.get(label);
  }

  /**
   * Obter todas as métricas
   */
  getAllMetrics() {
    return Object.fromEntries(this.metrics);
  }

  /**
   * Limpar métricas
   */
  clear() {
    this.metrics.clear();
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * Enviar dados para backend
 */
async function sendToBackend(data: any) {
  try {
    await fetch('https://api.origoerp.com.br/api/monitoring', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }).catch(() => {
      // Falha silenciosa
    });
  } catch (error) {
    console.error('[Monitoring] Falha ao enviar dados:', error);
  }
}
