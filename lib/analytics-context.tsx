import React, { createContext, useContext, useEffect, useState } from 'react';
import { Mixpanel } from 'mixpanel-react-native';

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
  setUserIdentity: (userId: string) => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

// Inicializar Mixpanel (você precisa adicionar seu token)
const MIXPANEL_TOKEN = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN || 'YOUR_MIXPANEL_TOKEN';

let mixpanelInstance: Mixpanel | null = null;

async function initMixpanel() {
  if (!mixpanelInstance) {
    try {
      mixpanelInstance = new Mixpanel(MIXPANEL_TOKEN, true);
      await mixpanelInstance.init();
    } catch (error) {
      console.error('Erro ao inicializar Mixpanel:', error);
    }
  }
  return mixpanelInstance;
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initMixpanel().then(() => {
      setIsInitialized(true);
    });
  }, []);

  // Função genérica para rastrear eventos
  const trackEvent = async (event: AnalyticsEvent) => {
    const eventData = {
      ...event,
      timestamp: event.timestamp || new Date().toISOString(),
    };

    // Log local para desenvolvimento
    if (__DEV__) {
      console.log('📊 Analytics Event:', eventData);
    }

    // Rastrear com Mixpanel
    if (isInitialized && mixpanelInstance) {
      try {
        await mixpanelInstance.track(event.name, event.properties || {});
      } catch (error) {
        console.error('Erro ao rastrear evento com Mixpanel:', error);
      }
    }

    // Fallback: Firebase Analytics (opcional)
    // analytics().logEvent(event.name, event.properties);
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

  // Definir identidade do usuário
  const setUserIdentity = async (userId: string) => {
    if (isInitialized && mixpanelInstance) {
      try {
        await mixpanelInstance.identify(userId);
        // Rastrear identificação do usuário
        await trackEvent({
          name: 'user_identified',
          properties: { user_id: userId },
        });
      } catch (error) {
        console.error('Erro ao definir identidade do usuário:', error);
      }
    }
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
        setUserIdentity,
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
