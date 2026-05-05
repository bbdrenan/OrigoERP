import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Provider {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: string;
}

export default function AccountingIntegrationScreen() {
  const router = useRouter();
  const colors = useColors();

  const [providers, setProviders] = useState<Provider[]>([
    {
      id: 'omie',
      name: 'Omie ERP',
      icon: '📊',
      connected: false,
    },
    {
      id: 'bluesoft',
      name: 'Bluesoft',
      icon: '🔵',
      connected: false,
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');

  const handleConnect = (providerId: string) => {
    setSelectedProvider(providerId);
    setShowForm(true);
  };

  const handleSaveApiKey = () => {
    if (!apiKey) {
      Alert.alert('Erro', 'Preencha a chave de API');
      return;
    }

    setProviders(providers.map(p => {
      if (p.id === selectedProvider) {
        return {
          ...p,
          connected: true,
          lastSync: new Date().toISOString(),
        };
      }
      return p;
    }));

    setApiKey('');
    setShowForm(false);
    setSelectedProvider(null);
    Alert.alert('Sucesso', 'Sistema de contabilidade conectado!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDisconnect = (providerId: string) => {
    Alert.alert(
      'Desconectar',
      'Tem certeza que deseja desconectar este sistema?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desconectar',
          onPress: () => {
            setProviders(providers.map(p => {
              if (p.id === providerId) {
                return { ...p, connected: false, lastSync: undefined };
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

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Contabilidade</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo */}
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Sistemas Conectados</Text>
            <Text className="text-3xl font-bold text-primary">{connectedCount}/2</Text>
          </View>

          {/* Formulário */}
          {showForm && selectedProvider && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="font-bold text-foreground">
                Conectar {providers.find(p => p.id === selectedProvider)?.name}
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
                    setSelectedProvider(null);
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

          {/* Sistemas de Contabilidade */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Sistemas de Contabilidade</Text>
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
                      {provider.connected && provider.lastSync && (
                        <Text className="text-xs text-muted mt-1">
                          Última sincronização: {new Date(provider.lastSync).toLocaleDateString('pt-BR')}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Pressable
                    onPress={() =>
                      provider.connected
                        ? handleDisconnect(provider.id)
                        : handleConnect(provider.id)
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
                  <View className="pt-3 border-t border-current border-opacity-20 gap-2">
                    <Text className="text-xs text-muted">✓ Conectado e ativo</Text>
                    <Pressable
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="bg-primary rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold">Sincronizar Agora</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Sincronizações Automáticas */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">🔄 Sincronizações Automáticas</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200 mb-3">
              Seus dados serão sincronizados automaticamente:
            </Text>
            <View className="gap-2">
              <Text className="text-xs text-blue-800 dark:text-blue-200">• NF-e emitidas (diariamente)</Text>
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Movimentações financeiras (em tempo real)</Text>
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Estoque de produtos (a cada 6 horas)</Text>
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Dados de clientes (diariamente)</Text>
            </View>
          </View>

          {/* Informações */}
          <View className="bg-amber-50 dark:bg-amber-900 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
            <Text className="font-bold text-amber-900 dark:text-amber-100 mb-2">⚠️ Importante</Text>
            <Text className="text-sm text-amber-800 dark:text-amber-200">
              Certifique-se de ter as credenciais corretas do seu sistema de contabilidade. A sincronização pode levar alguns minutos na primeira vez.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
