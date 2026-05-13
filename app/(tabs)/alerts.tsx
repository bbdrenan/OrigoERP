import React, { useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, FlatList, Alert as RNAlert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAlerts } from '@/lib/alerts-context';
import { useProducts } from '@/lib/products-context';
import { useSales } from '@/lib/sales-context';
import * as Haptics from 'expo-haptics';

export default function AlertsScreen() {
  const { alerts, markAsRead, deleteAlert, clearAllAlerts, addAlert } = useAlerts();
  const { products } = useProducts();
  const { sales } = useSales();

  // Verificar estoque baixo e gerar alertas
  useEffect(() => {
    checkStockLevels();
    checkSalesMetrics();
  }, [products, sales]);

  const checkStockLevels = async () => {
    const lowStockProducts = products.filter((p) => p.quantity < 10);

    for (const product of lowStockProducts) {
      const existingAlert = alerts.find(
        (a) => a.message.includes(product.id) && a.type === 'warning'
      );

      if (!existingAlert) {
        await addAlert({
          type: 'warning',
          title: '📦 Estoque Baixo',
          message: `Produto "${product.name}" tem apenas ${product.quantity} unidades em estoque`,
        });
      }
    }
  };

  const checkSalesMetrics = async () => {
    if (sales.length === 0) return;

    const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    const avgSale = totalSales / sales.length;

    if (avgSale > 1000) {
      const existingAlert = alerts.find((a) => a.message.includes('Vendas altas'));

      if (!existingAlert) {
        await addAlert({
          type: 'success',
          title: '🎉 Vendas em Alta',
          message: `Ticket médio de R$ ${avgSale.toFixed(2)} - Ótimo desempenho!`,
        });
      }
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'success':
        return '✅';
      default:
        return 'ℹ️';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-error';
      case 'warning':
        return 'bg-warning';
      case 'success':
        return 'bg-success';
      default:
        return 'bg-primary';
    }
  };

  const handleDeleteAlert = (id: string) => {
    RNAlert.alert('Confirmar', 'Deseja deletar este alerta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Deletar',
        style: 'destructive',
        onPress: async () => {
          await deleteAlert(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const handleClearAll = () => {
    RNAlert.alert('Confirmar', 'Deseja limpar todos os alertas?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: async () => {
          await clearAllAlerts();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const renderAlertItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={async () => {
        if (!item.read) {
          await markAsRead(item.id);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }}
      className="mb-3"
    >
      <View className={`${getAlertColor(item.type)} rounded-lg p-4 opacity-${item.read ? 50 : 100}`}>
        <View className="flex-row items-start gap-3">
          <Text className="text-2xl">{getAlertIcon(item.type)}</Text>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-foreground">{item.title}</Text>
            <Text className="text-xs text-muted mt-1">{item.message}</Text>
            <Text className="text-xs text-muted mt-2">
              {new Date(item.timestamp).toLocaleString('pt-BR')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDeleteAlert(item.id)}
            className="p-2"
          >
            <Text className="text-lg">✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1">
        {/* Header */}
        <View className="px-4 py-4 border-b border-border">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-2xl font-bold text-foreground">Alertas</Text>
              <Text className="text-sm text-muted mt-1">
                {alerts.length} alerta{alerts.length !== 1 ? 's' : ''}
                {alerts.filter((a) => !a.read).length > 0 && (
                  <Text className="text-warning font-semibold">
                    {' '}
                    ({alerts.filter((a) => !a.read).length} não lido{alerts.filter((a) => !a.read).length !== 1 ? 's' : ''})
                  </Text>
                )}
              </Text>
            </View>
            {alerts.length > 0 && (
              <TouchableOpacity
                onPress={handleClearAll}
                className="bg-border rounded-lg px-3 py-2"
              >
                <Text className="text-xs font-semibold text-foreground">Limpar Tudo</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Alertas List */}
        {alerts.length === 0 ? (
          <View className="flex-1 items-center justify-center px-4">
            <Text className="text-4xl mb-4">🎯</Text>
            <Text className="text-lg font-semibold text-foreground text-center">
              Nenhum alerta
            </Text>
            <Text className="text-sm text-muted text-center mt-2">
              Você está em dia! Todos os alertas foram resolvidos.
            </Text>
          </View>
        ) : (
          <FlatList
            data={alerts}
            renderItem={renderAlertItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            scrollEnabled={true}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
