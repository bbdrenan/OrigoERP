import { ScrollView, View, Text, Pressable, FlatList, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import { useState } from 'react';

export default function NotificationsScreen() {
  const colors = useColors();
  const { notifications, preferences, markAsRead, clearReadNotifications, updatePreferences } =
    usePushNotifications();
  const [showPreferences, setShowPreferences] = useState(false);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return '🚨';
      case 'success':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '📢';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'alert':
        return 'bg-red-50 border-red-300';
      case 'success':
        return 'bg-green-50 border-green-300';
      case 'warning':
        return 'bg-yellow-50 border-yellow-300';
      case 'info':
        return 'bg-blue-50 border-blue-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Notificações</Text>
            {unreadCount > 0 && (
              <Text className="text-blue-100 text-sm mt-1">{unreadCount} não lidas</Text>
            )}
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Abas */}
          <View className="flex-row gap-2">
            <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-reluiz-primary rounded-lg py-2 px-3 items-center">
                <Text className="text-white text-xs font-bold">Todas ({notifications.length})</Text>
              </View>
            </Pressable>
            <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="border border-border rounded-lg py-2 px-3 items-center">
                <Text className="text-foreground text-xs font-bold">Não Lidas ({unreadCount})</Text>
              </View>
            </Pressable>
          </View>

          {/* Botões de Ação */}
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setShowPreferences(!showPreferences)}
              className="flex-1"
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="border border-reluiz-primary rounded-lg py-2 px-3 items-center">
                <Text className="text-reluiz-primary text-xs font-bold">⚙️ Preferências</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={clearReadNotifications}
              className="flex-1"
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="border border-red-300 rounded-lg py-2 px-3 items-center">
                <Text className="text-red-600 text-xs font-bold">🗑️ Limpar</Text>
              </View>
            </Pressable>
          </View>

          {/* Preferências */}
          {showPreferences && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-4">
              <Text className="text-sm font-bold text-foreground">Preferências de Notificações</Text>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground">Alertas de Estoque</Text>
                <Switch
                  value={preferences.stockAlerts}
                  onValueChange={(value) => updatePreferences({ stockAlerts: value })}
                />
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground">Alertas de Metas</Text>
                <Switch
                  value={preferences.goalAlerts}
                  onValueChange={(value) => updatePreferences({ goalAlerts: value })}
                />
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground">Alertas de Vendas</Text>
                <Switch
                  value={preferences.saleAlerts}
                  onValueChange={(value) => updatePreferences({ saleAlerts: value })}
                />
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground">Alertas do Sistema</Text>
                <Switch
                  value={preferences.systemAlerts}
                  onValueChange={(value) => updatePreferences({ systemAlerts: value })}
                />
              </View>

              <View className="gap-2 pt-2 border-t border-border">
                <Text className="text-sm text-foreground">Limite de Estoque Baixo:</Text>
                <View className="flex-row items-center gap-2">
                  <Pressable
                    onPress={() =>
                      updatePreferences({
                        lowStockThreshold: Math.max(1, preferences.lowStockThreshold - 5),
                      })
                    }
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-red-50 border border-red-300 rounded px-3 py-2">
                      <Text className="text-red-600 font-bold">−</Text>
                    </View>
                  </Pressable>

                  <View className="flex-1 bg-surface border border-border rounded px-3 py-2 items-center">
                    <Text className="text-sm font-bold text-foreground">
                      {preferences.lowStockThreshold} unidades
                    </Text>
                  </View>

                  <Pressable
                    onPress={() =>
                      updatePreferences({
                        lowStockThreshold: preferences.lowStockThreshold + 5,
                      })
                    }
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-green-50 border border-green-300 rounded px-3 py-2">
                      <Text className="text-green-600 font-bold">+</Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          {/* Lista de Notificações */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Histórico</Text>

            {notifications.length > 0 ? (
              <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => markAsRead(item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View
                      className={`border rounded-lg p-4 mb-2 ${getNotificationColor(item.type)} ${
                        !item.read ? 'border-2' : ''
                      }`}
                    >
                      <View className="flex-row items-start gap-3">
                        <Text className="text-2xl">{getNotificationIcon(item.type)}</Text>
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2 mb-1">
                            <Text className="text-sm font-bold text-foreground flex-1">
                              {item.title}
                            </Text>
                            {!item.read && (
                              <View className="w-2 h-2 rounded-full bg-reluiz-primary" />
                            )}
                          </View>
                          <Text className="text-sm text-muted mb-1">{item.body}</Text>
                          <Text className="text-xs text-muted">
                            {item.timestamp.toLocaleString('pt-BR')}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </Pressable>
                )}
              />
            ) : (
              <View className="items-center justify-center py-12">
                <Text className="text-3xl">🔔</Text>
                <Text className="text-lg font-bold text-foreground mt-2">Sem Notificações</Text>
                <Text className="text-sm text-muted text-center mt-1">
                  Você receberá notificações quando eventos importantes ocorrerem
                </Text>
              </View>
            )}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre Notificações</Text>
            <Text className="text-xs text-blue-700">
              Receba alertas em tempo real sobre eventos importantes do seu negócio. Configure suas preferências para receber apenas as notificações que importam.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
