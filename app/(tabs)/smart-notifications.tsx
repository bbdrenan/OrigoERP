import { ScrollView, Text, View, Pressable, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Notification {
  id: string;
  type: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export default function SmartNotificationsScreen() {
  const router = useRouter();
  const colors = useColors();

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'notif_1',
      type: 'stock',
      priority: 'critical',
      title: 'Estoque Crítico',
      message: 'Produto "Camiseta Azul" com apenas 3 unidades',
      timestamp: new Date().toISOString(),
      read: false,
    },
    {
      id: 'notif_2',
      type: 'goal',
      priority: 'high',
      title: 'Meta Atingida',
      message: 'Você atingiu 95% da meta de vendas de maio',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: false,
    },
    {
      id: 'notif_3',
      type: 'payment',
      priority: 'high',
      title: 'Pagamento Vencido',
      message: 'Fatura #123 vencida há 2 dias',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      read: false,
    },
    {
      id: 'notif_4',
      type: 'sales',
      priority: 'medium',
      title: 'Venda Realizada',
      message: 'Venda de R$ 450 registrada com sucesso',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      read: true,
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(notifications.map(n => {
      if (n.id === notificationId) {
        return { ...n, read: true };
      }
      return n;
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleDelete = (notificationId: string) => {
    setNotifications(notifications.filter(n => n.id !== notificationId));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleClearAll = () => {
    setNotifications([]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'critical') return n.priority === 'critical';
    return true;
  });

  const stats = {
    total: notifications.length,
    unread: notifications.filter(n => !n.read).length,
    critical: notifications.filter(n => n.priority === 'critical').length,
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900 border-red-300 dark:border-red-700';
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900 border-orange-300 dark:border-orange-700';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700';
      case 'low':
        return 'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700';
      default:
        return 'bg-surface border-border';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical':
        return '🔴';
      case 'high':
        return '🟠';
      case 'medium':
        return '🟡';
      case 'low':
        return '🔵';
      default:
        return '⚪';
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Notificações</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Estatísticas */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Total</Text>
                <Text className="text-2xl font-bold text-foreground">{stats.total}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Não Lidas</Text>
                <Text className="text-2xl font-bold text-primary">{stats.unread}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Críticas</Text>
                <Text className="text-2xl font-bold text-red-500">{stats.critical}</Text>
              </View>
            </View>
          </View>

          {/* Filtros */}
          <View className="flex-row gap-2">
            {['all', 'unread', 'critical'].map(f => (
              <Pressable
                key={f}
                onPress={() => setFilter(f as any)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`flex-1 rounded-lg py-2 ${
                  filter === f ? 'bg-primary' : 'bg-surface border border-border'
                }`}
              >
                <Text className={`text-xs font-semibold text-center ${
                  filter === f ? 'text-white' : 'text-foreground'
                }`}>
                  {f === 'all' ? 'Todas' : f === 'unread' ? 'Não Lidas' : 'Críticas'}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Notificações */}
          <View className="gap-3">
            {filteredNotifications.length === 0 ? (
              <View className="bg-surface border border-border rounded-lg p-6 items-center">
                <Text className="text-muted text-center">Nenhuma notificação</Text>
              </View>
            ) : (
              filteredNotifications.map(notification => (
                <View
                  key={notification.id}
                  className={`border rounded-lg p-4 ${getPriorityColor(notification.priority)} ${
                    !notification.read ? 'opacity-100' : 'opacity-70'
                  }`}
                >
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-row items-start gap-3 flex-1">
                      <Text className="text-2xl">{getPriorityIcon(notification.priority)}</Text>
                      <View className="flex-1">
                        <Text className="font-bold text-foreground text-sm">{notification.title}</Text>
                        <Text className="text-xs text-foreground mt-1">{notification.message}</Text>
                      </View>
                    </View>
                  </View>

                  <View className="flex-row gap-2 mt-3">
                    {!notification.read && (
                      <Pressable
                        onPress={() => handleMarkAsRead(notification.id)}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                        className="flex-1 bg-primary rounded px-3 py-2"
                      >
                        <Text className="text-white text-xs font-semibold text-center">Marcar Lida</Text>
                      </Pressable>
                    )}
                    <Pressable
                      onPress={() => handleDelete(notification.id)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="flex-1 bg-red-500 rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold text-center">Deletar</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Ações */}
          {notifications.length > 0 && (
            <Pressable
              onPress={handleClearAll}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-red-500 rounded-lg py-3"
            >
              <Text className="text-white font-semibold text-center">Limpar Todas</Text>
            </Pressable>
          )}

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">🔔 Sobre Notificações</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Notificações inteligentes são priorizadas automaticamente. Críticas aparecem primeiro, seguidas por altas, médias e baixas.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
