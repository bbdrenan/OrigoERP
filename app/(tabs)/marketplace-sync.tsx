import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Marketplace {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  products?: number;
  orders?: number;
  lastSync?: string;
}

export default function MarketplaceSyncScreen() {
  const router = useRouter();
  const colors = useColors();

  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([
    {
      id: 'shopify',
      name: 'Shopify',
      icon: '🛒',
      connected: false,
    },
    {
      id: 'mercado-livre',
      name: 'Mercado Livre',
      icon: '🟡',
      connected: true,
      products: 45,
      orders: 12,
      lastSync: '2026-05-05 09:30',
    },
    {
      id: 'olx',
      name: 'OLX',
      icon: '📱',
      connected: false,
    },
  ]);

  const [syncing, setSyncing] = useState(false);

  const handleConnectMarketplace = (marketplaceId: string) => {
    Alert.alert(
      'Conectar Marketplace',
      'Você será redirecionado para autenticar com o marketplace. Continuar?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Conectar',
          onPress: () => {
            setMarketplaces(
              marketplaces.map(m =>
                m.id === marketplaceId
                  ? {
                      ...m,
                      connected: true,
                      products: Math.floor(Math.random() * 50) + 10,
                      orders: Math.floor(Math.random() * 20),
                      lastSync: new Date().toLocaleString('pt-BR'),
                    }
                  : m
              )
            );
            Alert.alert('Sucesso', 'Marketplace conectado com sucesso!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleDisconnectMarketplace = (marketplaceId: string) => {
    Alert.alert(
      'Desconectar Marketplace',
      'Tem certeza que deseja desconectar este marketplace?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desconectar',
          onPress: () => {
            setMarketplaces(
              marketplaces.map(m =>
                m.id === marketplaceId
                  ? { ...m, connected: false, products: undefined, orders: undefined, lastSync: undefined }
                  : m
              )
            );
            Alert.alert('Sucesso', 'Marketplace desconectado!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleSyncAll = async () => {
    setSyncing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      setMarketplaces(
        marketplaces.map(m =>
          m.connected ? { ...m, lastSync: new Date().toLocaleString('pt-BR') } : m
        )
      );

      Alert.alert('Sucesso', 'Todos os marketplaces sincronizados!');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao sincronizar marketplaces');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSyncing(false);
    }
  };

  const connectedCount = marketplaces.filter(m => m.connected).length;
  const totalProducts = marketplaces.reduce((sum, m) => sum + (m.products || 0), 0);
  const totalOrders = marketplaces.reduce((sum, m) => sum + (m.orders || 0), 0);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Marketplaces</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Conectados</Text>
                <Text className="text-2xl font-bold text-primary">{connectedCount}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Produtos</Text>
                <Text className="text-2xl font-bold text-primary">{totalProducts}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Pedidos</Text>
                <Text className="text-2xl font-bold text-primary">{totalOrders}</Text>
              </View>
            </View>
          </View>

          {/* Botão Sincronizar */}
          <Pressable
            onPress={handleSyncAll}
            disabled={syncing || connectedCount === 0}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className={`rounded-lg py-3 ${connectedCount > 0 ? 'bg-primary' : 'bg-gray-400'}`}
          >
            <Text className="text-white font-semibold text-center">
              {syncing ? 'Sincronizando...' : 'Sincronizar Todos'}
            </Text>
          </Pressable>

          {/* Marketplaces */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Marketplaces Disponíveis</Text>
            {marketplaces.map(marketplace => (
              <View
                key={marketplace.id}
                className={`border rounded-lg p-4 ${
                  marketplace.connected
                    ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Text className="text-3xl">{marketplace.icon}</Text>
                    <View className="flex-1">
                      <Text className="font-bold text-foreground">{marketplace.name}</Text>
                      {marketplace.connected && (
                        <Text className="text-xs text-muted mt-1">
                          {marketplace.products} produtos • {marketplace.orders} pedidos
                        </Text>
                      )}
                    </View>
                  </View>
                  <Pressable
                    onPress={() =>
                      marketplace.connected
                        ? handleDisconnectMarketplace(marketplace.id)
                        : handleConnectMarketplace(marketplace.id)
                    }
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className={`rounded px-4 py-2 ${
                      marketplace.connected ? 'bg-red-500' : 'bg-primary'
                    }`}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {marketplace.connected ? 'Desconectar' : 'Conectar'}
                    </Text>
                  </Pressable>
                </View>

                {marketplace.connected && marketplace.lastSync && (
                  <View className="pt-3 border-t border-current border-opacity-20">
                    <Text className="text-xs text-muted">
                      Última sincronização: {marketplace.lastSync}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">ℹ️ Sobre Marketplaces</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Conecte seus marketplaces para sincronizar automaticamente produtos, estoque e pedidos. Seus dados ficarão sempre atualizados em tempo real.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
