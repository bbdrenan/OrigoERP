import React, { createContext, useContext } from 'react';

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp?: string;
}

interface AnalyticsContextType {
  trackEvent: (event: AnalyticsEvent) => void;
  trackPageView: (pageName: string) => void;
  trackSale: (saleData: any) => void;
  trackProductCreated: (productData: any) => void;
  trackAlertTriggered: (alertType: string) => void;
  trackOfflineSyncCompleted: (itemsCount: number) => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  // Função genérica para rastrear eventos
  const trackEvent = (event: AnalyticsEvent) => {
    const eventData = {
      ...event,
      timestamp: event.timestamp || new Date().toISOString(),
    };

    // Log local para desenvolvimento
    if (__DEV__) {
      console.log('📊 Analytics Event:', eventData);
    }

    // TODO: Integrar com Mixpanel ou Firebase Analytics
    // Exemplo para Mixpanel:
    // mixpanel.track(event.name, event.properties);

    // Exemplo para Firebase:
    // analytics().logEvent(event.name, event.properties);

    // Por enquanto, apenas armazenar em AsyncStorage para análise local
    try {
      // Aqui você pode adicionar lógica para persistir eventos
    } catch (error) {
      console.error('Erro ao rastrear evento:', error);
    }
  };

  // Rastrear visualizações de página
  const trackPageView = (pageName: string) => {
    trackEvent({
      name: 'page_view',
      properties: {
        page_name: pageName,
      },
    });
  };

  // Rastrear vendas
  const trackSale = (saleData: any) => {
    trackEvent({
      name: 'sale_completed',
      properties: {
        sale_id: saleData.id,
        total: saleData.total,
        items_count: saleData.items?.length || 0,
        payment_method: saleData.paymentMethod,
        discount: saleData.discount,
      },
    });
  };

  // Rastrear criação de produto
  const trackProductCreated = (productData: any) => {
    trackEvent({
      name: 'product_created',
      properties: {
        product_id: productData.id,
        product_name: productData.name,
        price: productData.price,
        cost: productData.cost,
      },
    });
  };

  // Rastrear alertas disparados
  const trackAlertTriggered = (alertType: string) => {
    trackEvent({
      name: 'alert_triggered',
      properties: {
        alert_type: alertType,
      },
    });
  };

  // Rastrear sincronização offline completada
  const trackOfflineSyncCompleted = (itemsCount: number) => {
    trackEvent({
      name: 'offline_sync_completed',
      properties: {
        items_synced: itemsCount,
      },
    });
  };

  return (
    <AnalyticsContext.Provider
      value={{
        trackEvent,
        trackPageView,
        trackSale,
        trackProductCreated,
        trackAlertTriggered,
        trackOfflineSyncCompleted,
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics deve ser usado dentro de AnalyticsProvider');
  }
  return context;
}
