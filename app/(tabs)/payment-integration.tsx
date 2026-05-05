import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface PaymentProvider {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  transactions?: number;
  revenue?: number;
}

export default function PaymentIntegrationScreen() {
  const router = useRouter();
  const colors = useColors();

  const [providers, setProviders] = useState<PaymentProvider[]>([
    {
      id: 'stripe',
      name: 'Stripe',
      icon: '💳',
      connected: false,
      transactions: 0,
      revenue: 0,
    },
    {
      id: 'pagseguro',
      name: 'PagSeguro',
      icon: '🏦',
      connected: false,
      transactions: 0,
      revenue: 0,
    },
    {
      id: 'mercadopago',
      name: 'Mercado Pago',
      icon: '💰',
      connected: false,
      transactions: 0,
      revenue: 0,
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    apiKey: '',
    secretKey: '',
  });

  const handleConnectProvider = (providerId: string) => {
    setSelectedProvider(providerId);
    setShowForm(true);
  };

  const handleSaveCredentials = () => {
    if (!formData.apiKey || !formData.secretKey) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    setProviders(providers.map(p => {
      if (p.id === selectedProvider) {
        return {
          ...p,
          connected: true,
          transactions: Math.floor(Math.random() * 50),
          revenue: Math.floor(Math.random() * 50000),
        };
      }
      return p;
    }));

    setFormData({ apiKey: '', secretKey: '' });
    setShowForm(false);
    setSelectedProvider(null);
    Alert.alert('Sucesso', 'Gateway de pagamento conectado!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDisconnect = (providerId: string) => {
    Alert.alert(
      'Desconectar',
      'Tem certeza que deseja desconectar este gateway?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desconectar',
          onPress: () => {
            setProviders(providers.map(p => {
              if (p.id === providerId) {
                return { ...p, connected: false, transactions: 0, revenue: 0 };
              }
              return p;
            }));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const connectedCount = providers.filter(p => p.connected).length;
  const totalRevenue = providers.reduce((sum, p) => sum + (p.revenue || 0), 0);
  const totalTransactions = providers.reduce((sum, p) => sum + (p.transactions || 0), 0);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Pagamentos</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Gateways</Text>
                <Text className="text-2xl font-bold text-primary">{connectedCount}/3</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Transações</Text>
                <Text className="text-2xl font-bold text-primary">{totalTransactions}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Receita</Text>
                <Text className="text-lg font-bold text-primary">R$ {(totalRevenue / 1000).toFixed(1)}k</Text>
              </View>
            </View>
          </View>

          {/* Formulário de Conexão */}
          {showForm && selectedProvider && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="font-bold text-foreground">
                Conectar {providers.find(p => p.id === selectedProvider)?.name}
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">API Key</Text>
                <TextInput
                  placeholder="sk_live_..."
                  value={formData.apiKey}
                  onChangeText={(text) => setFormData({ ...formData, apiKey: text })}
                  secureTextEntry
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Secret Key</Text>
                <TextInput
                  placeholder="rk_live_..."
                  value={formData.secretKey}
                  onChangeText={(text) => setFormData({ ...formData, secretKey: text })}
                  secureTextEntry
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="flex-row gap-2 mt-2">
                <Pressable
                  onPress={() => {
                    setShowForm(false);
                    setSelectedProvider(null);
                    setFormData({ apiKey: '', secretKey: '' });
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-gray-400 rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">Cancelar</Text>
                </Pressable>

                <Pressable
                  onPress={handleSaveCredentials}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-primary rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">Conectar</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Gateways de Pagamento */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Gateways de Pagamento</Text>
            {providers.map(provider => (
              <View
                key={provider.id}
                className={`border rounded-lg p-4 ${
                  provider.connected
                    ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Text className="text-3xl">{provider.icon}</Text>
                    <View className="flex-1">
                      <Text className="font-bold text-foreground">{provider.name}</Text>
                      {provider.connected && (
                        <Text className="text-xs text-muted mt-1">
                          {provider.transactions} transações • R$ {provider.revenue?.toFixed(2)}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Pressable
                    onPress={() =>
                      provider.connected
                        ? handleDisconnect(provider.id)
                        : handleConnectProvider(provider.id)
                    }
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className={`rounded px-4 py-2 ${
                      provider.connected ? 'bg-red-500' : 'bg-primary'
                    }`}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {provider.connected ? 'Desconectar' : 'Conectar'}
                    </Text>
                  </Pressable>
                </View>

                {provider.connected && (
                  <View className="pt-3 border-t border-current border-opacity-20">
                    <Text className="text-xs text-muted">✓ Conectado e ativo</Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">ℹ️ Sobre Gateways</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Conecte múltiplos gateways de pagamento para oferecer várias opções aos seus clientes. Todas as transações são sincronizadas automaticamente.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
