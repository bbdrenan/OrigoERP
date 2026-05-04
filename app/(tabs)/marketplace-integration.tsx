import { ScrollView, View, Text, Pressable, FlatList, ActivityIndicator, TextInput } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useMarketplaceIntegration } from '@/hooks/use-marketplace-integration';
import { useState } from 'react';

export default function MarketplaceIntegrationScreen() {
  const colors = useColors();
  const { status, accounts, products, orders, connectShopify, connectMercadoLivre, connectOLX, syncProducts, syncOrders } =
    useMarketplaceIntegration();
  const [selectedTab, setSelectedTab] = useState<'accounts' | 'products' | 'orders' | 'connect'>('accounts');
  const [shopifyStore, setShopifyStore] = useState('');
  const [shopifyKey, setShopifyKey] = useState('');

  const handleConnectShopify = async () => {
    if (!shopifyStore || !shopifyKey) return;
    try {
      await connectShopify(shopifyStore, shopifyKey, '');
      setShopifyStore('');
      setShopifyKey('');
    } catch (error) {
      console.error('Erro ao conectar:', error);
    }
  };

  const handleSyncProducts = async () => {
    try {
      await syncProducts();
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    }
  };

  const handleSyncOrders = async () => {
    try {
      await syncOrders();
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'shopify':
        return '🛍️';
      case 'mercado_livre':
        return '🏪';
      case 'olx':
        return '📱';
      default:
        return '🏬';
    }
  };

  const getPlatformName = (platform: string) => {
    switch (platform) {
      case 'shopify':
        return 'Shopify';
      case 'mercado_livre':
        return 'Mercado Livre';
      case 'olx':
        return 'OLX';
      default:
        return platform;
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Marketplaces</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {accounts.length} contas conectadas
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm font-bold text-foreground">Status</Text>
              <Text className="text-sm font-bold text-reluiz-primary">
                {status.isSyncing ? '⏳ Sincronizando...' : '✅ Pronto'}
              </Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-muted">Produtos sincronizados:</Text>
              <Text className="text-sm font-bold text-reluiz-primary">{status.totalProductsSynced}</Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-muted">Pedidos sincronizados:</Text>
              <Text className="text-sm font-bold text-reluiz-primary">{status.totalOrdersSynced}</Text>
            </View>
          </View>

          {/* Abas */}
          <View className="flex-row gap-2 bg-surface rounded-lg p-1 overflow-hidden">
            <Pressable
              onPress={() => setSelectedTab('accounts')}
              className={`flex-1 ${selectedTab === 'accounts' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'accounts' ? 'text-white' : 'text-foreground'
                }`}
              >
                🔗 Contas
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('products')}
              className={`flex-1 ${selectedTab === 'products' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'products' ? 'text-white' : 'text-foreground'
                }`}
              >
                📦 Produtos
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('orders')}
              className={`flex-1 ${selectedTab === 'orders' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'orders' ? 'text-white' : 'text-foreground'
                }`}
              >
                🛒 Pedidos
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('connect')}
              className={`flex-1 ${selectedTab === 'connect' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'connect' ? 'text-white' : 'text-foreground'
                }`}
              >
                ➕ Conectar
              </Text>
            </Pressable>
          </View>

          {/* Conteúdo das Abas */}
          {selectedTab === 'accounts' && (
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-foreground">Contas Conectadas</Text>
                <Pressable
                  onPress={handleSyncProducts}
                  disabled={status.isSyncing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-reluiz-primary rounded-lg px-3 py-1">
                    <Text className="text-white text-xs font-bold">
                      {status.isSyncing ? '⏳' : '🔄'} Sincronizar
                    </Text>
                  </View>
                </Pressable>
              </View>

              {accounts.length > 0 ? (
                <FlatList
                  data={accounts}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <View className="bg-surface border border-border rounded-lg p-4 mb-3">
                      <View className="flex-row items-center justify-between mb-2">
                        <View className="flex-row items-center gap-2 flex-1">
                          <Text className="text-2xl">{getPlatformIcon(item.platform)}</Text>
                          <View className="flex-1">
                            <Text className="text-sm font-bold text-foreground">
                              {getPlatformName(item.platform)}
                            </Text>
                            <Text className="text-xs text-muted">{item.storeName}</Text>
                          </View>
                        </View>
                        <View className="bg-green-500 rounded-full px-2 py-1">
                          <Text className="text-white text-xs font-bold">✓ Ativo</Text>
                        </View>
                      </View>
                      <View className="flex-row items-center justify-between pt-2 border-t border-border">
                        <Text className="text-xs text-muted">Produtos: {item.productsCount}</Text>
                        <Text className="text-xs text-muted">Pedidos: {item.ordersCount}</Text>
                      </View>
                    </View>
                  )}
                />
              ) : (
                <View className="items-center justify-center py-12">
                  <Text className="text-3xl">🔗</Text>
                  <Text className="text-lg font-bold text-foreground mt-2">Sem Contas</Text>
                  <Text className="text-sm text-muted text-center mt-1">
                    Clique em "Conectar" para adicionar uma conta
                  </Text>
                </View>
              )}
            </View>
          )}

          {selectedTab === 'products' && (
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-foreground">Produtos Sincronizados</Text>
                <Pressable
                  onPress={handleSyncProducts}
                  disabled={status.isSyncing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-reluiz-primary rounded-lg px-3 py-1">
                    <Text className="text-white text-xs font-bold">
                      {status.isSyncing ? '⏳' : '🔄'} Sincronizar
                    </Text>
                  </View>
                </Pressable>
              </View>

              {products.length > 0 ? (
                <FlatList
                  data={products.slice(0, 10)}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <View className="bg-surface border border-border rounded-lg p-3 mb-2">
                      <View className="flex-row items-start justify-between mb-1">
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">{item.name}</Text>
                          <Text className="text-xs text-muted">SKU: {item.sku}</Text>
                        </View>
                        <Text className="text-sm font-bold text-reluiz-primary">R$ {item.price.toFixed(2)}</Text>
                      </View>
                      <View className="flex-row items-center justify-between pt-1 border-t border-border">
                        <Text className="text-xs text-muted">{getPlatformName(item.platform)}</Text>
                        <Text className="text-xs font-bold text-green-600">Qtd: {item.quantity}</Text>
                      </View>
                    </View>
                  )}
                />
              ) : (
                <View className="items-center justify-center py-12">
                  <Text className="text-3xl">📦</Text>
                  <Text className="text-lg font-bold text-foreground mt-2">Sem Produtos</Text>
                  <Text className="text-sm text-muted text-center mt-1">
                    Sincronize suas contas para ver produtos
                  </Text>
                </View>
              )}
            </View>
          )}

          {selectedTab === 'orders' && (
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-foreground">Pedidos Sincronizados</Text>
                <Pressable
                  onPress={handleSyncOrders}
                  disabled={status.isSyncing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-reluiz-primary rounded-lg px-3 py-1">
                    <Text className="text-white text-xs font-bold">
                      {status.isSyncing ? '⏳' : '🔄'} Sincronizar
                    </Text>
                  </View>
                </Pressable>
              </View>

              {orders.length > 0 ? (
                <FlatList
                  data={orders.slice(0, 10)}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <View className="bg-surface border border-border rounded-lg p-3 mb-2">
                      <View className="flex-row items-start justify-between mb-1">
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-foreground">#{item.orderId}</Text>
                          <Text className="text-xs text-muted">{item.customerName}</Text>
                        </View>
                        <Text className="text-sm font-bold text-reluiz-primary">R$ {item.totalAmount.toFixed(2)}</Text>
                      </View>
                      <View className="flex-row items-center justify-between pt-1 border-t border-border">
                        <Text className="text-xs text-muted">{getPlatformName(item.platform)}</Text>
                        <View className="bg-blue-500 rounded px-2 py-1">
                          <Text className="text-white text-xs font-bold">{item.status}</Text>
                        </View>
                      </View>
                    </View>
                  )}
                />
              ) : (
                <View className="items-center justify-center py-12">
                  <Text className="text-3xl">🛒</Text>
                  <Text className="text-lg font-bold text-foreground mt-2">Sem Pedidos</Text>
                  <Text className="text-sm text-muted text-center mt-1">
                    Sincronize suas contas para ver pedidos
                  </Text>
                </View>
              )}
            </View>
          )}

          {selectedTab === 'connect' && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">Conectar Marketplace</Text>

              <View className="gap-3">
                <Pressable
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-blue-50 border border-blue-300 rounded-lg p-4">
                    <View className="flex-row items-center gap-3 mb-3">
                      <Text className="text-2xl">🛍️</Text>
                      <View className="flex-1">
                        <Text className="text-sm font-bold text-blue-700">Shopify</Text>
                        <Text className="text-xs text-blue-600">Conecte sua loja Shopify</Text>
                      </View>
                    </View>

                    <View className="gap-2">
                      <TextInput
                        placeholder="Nome da loja"
                        value={shopifyStore}
                        onChangeText={setShopifyStore}
                        className="border border-blue-300 rounded-lg px-3 py-2 text-foreground"
                        placeholderTextColor="#999"
                      />
                      <TextInput
                        placeholder="API Key"
                        value={shopifyKey}
                        onChangeText={setShopifyKey}
                        secureTextEntry
                        className="border border-blue-300 rounded-lg px-3 py-2 text-foreground"
                        placeholderTextColor="#999"
                      />
                      <Pressable
                        onPress={handleConnectShopify}
                        disabled={status.isConnecting || !shopifyStore || !shopifyKey}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      >
                        <View className="bg-blue-600 rounded-lg py-2 items-center">
                          {status.isConnecting ? (
                            <ActivityIndicator color="white" size="small" />
                          ) : (
                            <Text className="text-white text-xs font-bold">Conectar</Text>
                          )}
                        </View>
                      </Pressable>
                    </View>
                  </View>
                </Pressable>

                <View className="bg-green-50 border border-green-300 rounded-lg p-4">
                  <View className="flex-row items-center gap-3 mb-3">
                    <Text className="text-2xl">🏪</Text>
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-green-700">Mercado Livre</Text>
                      <Text className="text-xs text-green-600">Conecte sua conta Mercado Livre</Text>
                    </View>
                  </View>
                  <Pressable
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-green-600 rounded-lg py-2 items-center">
                      <Text className="text-white text-xs font-bold">Autenticar com OAuth</Text>
                    </View>
                  </Pressable>
                </View>

                <View className="bg-orange-50 border border-orange-300 rounded-lg p-4">
                  <View className="flex-row items-center gap-3 mb-3">
                    <Text className="text-2xl">📱</Text>
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-orange-700">OLX</Text>
                      <Text className="text-xs text-orange-600">Conecte sua conta OLX</Text>
                    </View>
                  </View>
                  <Pressable
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-orange-600 rounded-lg py-2 items-center">
                      <Text className="text-white text-xs font-bold">Autenticar com OLX</Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            </View>
          )}

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre Marketplaces</Text>
            <Text className="text-xs text-blue-700">
              Sincronize seus produtos e pedidos de múltiplos marketplaces em um único lugar. Gerencie estoque, preços e pedidos automaticamente.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
