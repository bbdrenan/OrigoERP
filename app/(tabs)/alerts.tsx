import { ScrollView, View, Text, Pressable, ActivityIndicator, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useAlerts } from '@/hooks/use-alerts';
import { useColors } from '@/hooks/use-colors';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

export default function AlertsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state } = useBusiness();
  const { alerts, generateAlerts, markAsRead, dismissAlert, criticalAlerts } = useAlerts();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    generateAlerts(state.products, state.sales, state.expenses || []);
    setIsLoading(false);
  }, [state.products, state.sales, state.expenses, generateAlerts]);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical_stock':
        return '⚠️';
      case 'goal_achieved':
        return '🎉';
      case 'high_sales':
        return '📈';
      case 'no_sales':
        return '📉';
      case 'low_margin':
        return '💰';
      default:
        return '📢';
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-50 border-red-300';
      case 'warning':
        return 'bg-yellow-50 border-yellow-300';
      case 'info':
        return 'bg-blue-50 border-blue-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const getAlertTextColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-700';
      case 'warning':
        return 'text-yellow-700';
      case 'info':
        return 'text-blue-700';
      default:
        return 'text-foreground';
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/dashboard" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Alertas</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {alerts.length} notificações
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Alertas Críticos */}
          {criticalAlerts.length > 0 && (
            <View className="gap-3">
              <View className="flex-row items-center gap-2">
                <Text className="text-lg font-bold text-foreground">🚨 Crítico</Text>
                <View className="bg-red-500 rounded-full px-2 py-1">
                  <Text className="text-xs font-bold text-white">
                    {criticalAlerts.length}
                  </Text>
                </View>
              </View>

              <FlatList
                data={criticalAlerts}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => markAsRead(item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 flex-row items-start gap-3 ${getAlertColor(item.severity)}`}>
                      <Text className="text-2xl">{getAlertIcon(item.type)}</Text>
                      <View className="flex-1">
                        <Text className={`font-bold ${getAlertTextColor(item.severity)}`}>
                          {item.title}
                        </Text>
                        <Text className={`text-sm mt-1 ${getAlertTextColor(item.severity)}`}>
                          {item.message}
                        </Text>
                        {item.productId && (
                          <Pressable
                            onPress={() =>
                              router.push({
                                pathname: '/(tabs)/stock-edit',
                                params: { productId: item.productId },
                              })
                            }
                            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                          >
                            <Text className="text-xs font-bold text-reluiz-primary mt-2">
                              Ver Produto →
                            </Text>
                          </Pressable>
                        )}
                      </View>
                      <Pressable
                        onPress={() => dismissAlert(item.id)}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      >
                        <Text className="text-lg">✕</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          )}

          {/* Alertas de Aviso */}
          {alerts.filter((a) => a.severity === 'warning').length > 0 && (
            <View className="gap-3">
              <View className="flex-row items-center gap-2">
                <Text className="text-lg font-bold text-foreground">⚠️ Aviso</Text>
                <View className="bg-yellow-500 rounded-full px-2 py-1">
                  <Text className="text-xs font-bold text-white">
                    {alerts.filter((a) => a.severity === 'warning').length}
                  </Text>
                </View>
              </View>

              <FlatList
                data={alerts.filter((a) => a.severity === 'warning')}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => markAsRead(item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 flex-row items-start gap-3 ${getAlertColor(item.severity)}`}>
                      <Text className="text-2xl">{getAlertIcon(item.type)}</Text>
                      <View className="flex-1">
                        <Text className={`font-bold ${getAlertTextColor(item.severity)}`}>
                          {item.title}
                        </Text>
                        <Text className={`text-sm mt-1 ${getAlertTextColor(item.severity)}`}>
                          {item.message}
                        </Text>
                        {item.productId && (
                          <Pressable
                            onPress={() =>
                              router.push({
                                pathname: '/(tabs)/stock-edit',
                                params: { productId: item.productId },
                              })
                            }
                            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                          >
                            <Text className="text-xs font-bold text-reluiz-primary mt-2">
                              Ver Produto →
                            </Text>
                          </Pressable>
                        )}
                      </View>
                      <Pressable
                        onPress={() => dismissAlert(item.id)}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      >
                        <Text className="text-lg">✕</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          )}

          {/* Alertas Informativos */}
          {alerts.filter((a) => a.severity === 'info').length > 0 && (
            <View className="gap-3">
              <View className="flex-row items-center gap-2">
                <Text className="text-lg font-bold text-foreground">ℹ️ Informação</Text>
                <View className="bg-blue-500 rounded-full px-2 py-1">
                  <Text className="text-xs font-bold text-white">
                    {alerts.filter((a) => a.severity === 'info').length}
                  </Text>
                </View>
              </View>

              <FlatList
                data={alerts.filter((a) => a.severity === 'info')}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => markAsRead(item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 flex-row items-start gap-3 ${getAlertColor(item.severity)}`}>
                      <Text className="text-2xl">{getAlertIcon(item.type)}</Text>
                      <View className="flex-1">
                        <Text className={`font-bold ${getAlertTextColor(item.severity)}`}>
                          {item.title}
                        </Text>
                        <Text className={`text-sm mt-1 ${getAlertTextColor(item.severity)}`}>
                          {item.message}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => dismissAlert(item.id)}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      >
                        <Text className="text-lg">✕</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          )}

          {alerts.length === 0 && (
            <View className="items-center justify-center gap-3 py-12">
              <Text className="text-3xl">✨</Text>
              <Text className="text-lg font-bold text-foreground">Tudo Bem!</Text>
              <Text className="text-sm text-muted text-center">
                Nenhum alerta no momento. Seu negócio está funcionando perfeitamente!
              </Text>
            </View>
          )}

          {/* Dicas */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <View className="flex-row items-start gap-2">
              <Text className="text-2xl">💡</Text>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">Como Funciona</Text>
                <Text className="text-xs text-foreground mt-2">
                  • 🚨 Crítico: Estoque zerado ou fora de estoque{'\n'}
                  • ⚠️ Aviso: Estoque baixo, margem baixa, sem vendas{'\n'}
                  • ℹ️ Info: Vendas altas, metas atingidas
                </Text>
              </View>
            </View>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
