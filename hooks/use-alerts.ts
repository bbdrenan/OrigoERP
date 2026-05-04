import { useState, useCallback, useMemo } from 'react';
import { Product, Sale } from '@/shared/types';

export interface Alert {
  id: string;
  type: 'critical_stock' | 'goal_achieved' | 'high_sales' | 'no_sales' | 'low_margin';
  title: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  productId?: string;
  productName?: string;
  timestamp: Date;
  read: boolean;
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const generateAlerts = useCallback(
    (products: Product[], sales: Sale[], expenses: any[]) => {
      const newAlerts: Alert[] = [];
      const now = new Date();

      // 1. Estoque Crítico (< 10 unidades)
      products.forEach((product) => {
        if (product.currentStock < 10 && product.currentStock > 0) {
          newAlerts.push({
            id: `stock-${product.id}`,
            type: 'critical_stock',
            title: 'Estoque Baixo',
            message: `${product.name} tem apenas ${product.currentStock} unidades`,
            severity: 'warning',
            productId: product.id,
            productName: product.name,
            timestamp: now,
            read: false,
          });
        }

        if (product.currentStock === 0) {
          newAlerts.push({
            id: `out-of-stock-${product.id}`,
            type: 'critical_stock',
            title: 'Produto Fora de Estoque',
            message: `${product.name} está sem estoque!`,
            severity: 'critical',
            productId: product.id,
            productName: product.name,
            timestamp: now,
            read: false,
          });
        }
      });

      // 2. Vendas Altas (> R$ 1000 em um dia)
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todaySales = sales.filter((sale) => {
        const saleDate = new Date(sale.createdAt);
        saleDate.setHours(0, 0, 0, 0);
        return saleDate.getTime() === today.getTime();
      });

      const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0);

      if (todayTotal > 1000) {
        newAlerts.push({
          id: 'high-sales-today',
          type: 'high_sales',
          title: 'Vendas Altas Hoje',
          message: `Você vendeu ${new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          }).format(todayTotal)} hoje!`,
          severity: 'info',
          timestamp: now,
          read: false,
        });
      }

      // 3. Produtos sem vendas há 30 dias
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      products.forEach((product) => {
        const productSales = sales.filter((sale) =>
          sale.items.some((item) => item.productId === product.id)
        );

        if (productSales.length === 0) {
          newAlerts.push({
            id: `no-sales-${product.id}`,
            type: 'no_sales',
            title: 'Produto Sem Vendas',
            message: `${product.name} não foi vendido nos últimos 30 dias`,
            severity: 'warning',
            productId: product.id,
            productName: product.name,
            timestamp: now,
            read: false,
          });
        }
      });

      // 4. Margem de Lucro Baixa (< 15%)
      products.forEach((product) => {
        const margin = product.salePrice > 0 ? ((product.salePrice - product.costPrice) / product.salePrice) * 100 : 0;
        if (margin < 15 && margin > 0) {
          newAlerts.push({
            id: `low-margin-${product.id}`,
            type: 'low_margin',
            title: 'Margem de Lucro Baixa',
            message: `${product.name} tem margem de apenas ${margin.toFixed(1)}%`,
            severity: 'warning',
            productId: product.id,
            productName: product.name,
            timestamp: now,
            read: false,
          });
        }
      });

      setAlerts(newAlerts);
      return newAlerts;
    },
    []
  );

  const markAsRead = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId ? { ...alert, read: true } : alert
      )
    );
  }, []);

  const dismissAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
  }, []);

  const unreadCount = useMemo(
    () => alerts.filter((alert) => !alert.read).length,
    [alerts]
  );

  const criticalAlerts = useMemo(
    () => alerts.filter((alert) => alert.severity === 'critical'),
    [alerts]
  );

  return {
    alerts,
    generateAlerts,
    markAsRead,
    dismissAlert,
    unreadCount,
    criticalAlerts,
  };
}
