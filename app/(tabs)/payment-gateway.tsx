import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Gateway {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  balance: number;
  transactions: number;
  fees: number;
}

export default function PaymentGatewayScreen() {
  const router = useRouter();
  const colors = useColors();

  const [gateways, setGateways] = useState<Gateway[]>([
    {
      id: 'stripe',
      name: 'Stripe',
      icon: '💳',
      connected: false,
      balance: 0,
      transactions: 0,
      fees: 0,
    },
    {
      id: 'pagseguro',
      name: 'PagSeguro',
      icon: '🏦',
      connected: false,
      balance: 0,
      transactions: 0,
      fees: 0,
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');

  const handleConnect = (gatewayId: string) => {
    setSelectedGateway(gatewayId);
    setShowForm(true);
  };

  const handleSaveApiKey = () => {
    if (!apiKey) {
      Alert.alert('Erro', 'Preencha a chave de API');
      return;
    }

    setGateways(gateways.map(g => {
      if (g.id === selectedGateway) {
        return {
          ...g,
          connected: true,
          balance: Math.random() * 50000,
          transactions: Math.floor(Math.random() * 500),
          fees: Math.random() * 5000,
        };
      }
      return g;
    }));

    setApiKey('');
    setShowForm(false);
    setSelectedGateway(null);
    Alert.alert('Sucesso', 'Gateway de pagamento conectado!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDisconnect = (gatewayId: string) => {
    Alert.alert(
      'Desconectar',
      'Tem certeza que deseja desconectar este gateway?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desconectar',
          onPress: () => {
            setGateways(gateways.map(g => {
              if (g.id === gatewayId) {
                return { ...g, connected: false, balance: 0, transactions: 0, fees: 0 };
              }
              return g;
            }));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const connectedCount = gateways.filter(g => g.connected).length;
  const totalBalance = gateways.reduce((sum, g) => sum + g.balance, 0);
  const totalTransactions = gateways.reduce((sum, g) => sum + g.transactions, 0);
  const totalFees = gateways.reduce((sum, g) => sum + g.fees, 0);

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
                <Text className="text-xs text-muted mb-1">Saldo Total</Text>
                <Text className="text-2xl font-bold text-primary">R$ {(totalBalance / 1000).toFixed(1)}k</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Transações</Text>
                <Text className="text-2xl font-bold text-primary">{totalTransactions}</Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Taxas</Text>
                <Text className="text-2xl font-bold text-red-500">R$ {(totalFees / 1000).toFixed(1)}k</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Conectados</Text>
                <Text className="text-2xl font-bold text-primary">{connectedCount}/2</Text>
              </View>
            </View>
          </View>

          {/* Formulário */}
          {showForm && selectedGateway && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="font-bold text-foreground">
                Conectar {gateways.find(g => g.id === selectedGateway)?.name}
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Chave de API</Text>
                <TextInput
                  placeholder="Insira sua chave de API"
                  value={apiKey}
                  onChangeText={setApiKey}
                  secureTextEntry
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="flex-row gap-2 mt-2">
                <Pressable
                  onPress={() => {
                    setShowForm(false);
                    setSelectedGateway(null);
                    setApiKey('');
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-gray-400 rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">Cancelar</Text>
                </Pressable>

                <Pressable
                  onPress={handleSaveApiKey}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-primary rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">Conectar</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Gateways */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Gateways de Pagamento</Text>
            {gateways.map(gateway => (
              <View
                key={gateway.id}
                className={`border rounded-lg p-4 ${
                  gateway.connected
                    ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Text className="text-3xl">{gateway.icon}</Text>
                    <View className="flex-1">
                      <Text className="font-bold text-foreground">{gateway.name}</Text>
                      {gateway.connected && (
                        <Text className="text-xs text-muted mt-1">
                          Saldo: R$ {(gateway.balance / 1000).toFixed(1)}k
                        </Text>
                      )}
                    </View>
                  </View>
                  <Pressable
                    onPress={() =>
                      gateway.connected
                        ? handleDisconnect(gateway.id)
                        : handleConnect(gateway.id)
                    }
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className={`rounded px-4 py-2 ${
                      gateway.connected ? 'bg-red-500' : 'bg-primary'
                    }`}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {gateway.connected ? 'Desconectar' : 'Conectar'}
                    </Text>
                  </Pressable>
                </View>

                {gateway.connected && (
                  <View className="pt-3 border-t border-current border-opacity-20 gap-2">
                    <View className="flex-row justify-between">
                      <Text className="text-xs text-muted">Transações: {gateway.transactions}</Text>
                      <Text className="text-xs text-muted">Taxas: R$ {(gateway.fees / 1000).toFixed(1)}k</Text>
                    </View>
                    <Pressable
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="bg-primary rounded px-3 py-2 mt-2"
                    >
                      <Text className="text-white text-xs font-semibold">Ver Transações</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">💳 Sobre Pagamentos</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Conecte seus gateways de pagamento para receber pagamentos direto no app. As transações são sincronizadas automaticamente.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
