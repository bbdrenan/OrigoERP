import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface System {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  documentsSync: number;
  transactionsSync: number;
}

export default function AccountingSyncScreen() {
  const router = useRouter();
  const colors = useColors();

  const [systems, setSystems] = useState<System[]>([
    {
      id: 'bluesoft',
      name: 'Bluesoft',
      icon: '📘',
      connected: false,
      documentsSync: 0,
      transactionsSync: 0,
    },
    {
      id: 'omie',
      name: 'Omie ERP',
      icon: '📊',
      connected: false,
      documentsSync: 0,
      transactionsSync: 0,
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');

  const handleConnect = (systemId: string) => {
    setSelectedSystem(systemId);
    setShowForm(true);
  };

  const handleSaveCredentials = () => {
    if (!apiKey || !apiSecret) {
      Alert.alert('Erro', 'Preencha a chave e o segredo de API');
      return;
    }

    setSystems(systems.map(s => {
      if (s.id === selectedSystem) {
        return {
          ...s,
          connected: true,
          documentsSync: Math.floor(Math.random() * 500),
          transactionsSync: Math.floor(Math.random() * 1000),
        };
      }
      return s;
    }));

    setApiKey('');
    setApiSecret('');
    setShowForm(false);
    setSelectedSystem(null);
    Alert.alert('Sucesso', 'Sistema de contabilidade conectado!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDisconnect = (systemId: string) => {
    Alert.alert(
      'Desconectar',
      'Tem certeza que deseja desconectar este sistema?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desconectar',
          onPress: () => {
            setSystems(systems.map(s => {
              if (s.id === systemId) {
                return { ...s, connected: false, documentsSync: 0, transactionsSync: 0 };
              }
              return s;
            }));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleSync = (systemId: string, type: 'documents' | 'transactions') => {
    Alert.alert('Sincronizando', `Sincronizando ${type}...`);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const connectedCount = systems.filter(s => s.connected).length;
  const totalDocuments = systems.reduce((sum, s) => sum + s.documentsSync, 0);
  const totalTransactions = systems.reduce((sum, s) => sum + s.transactionsSync, 0);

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
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Conectados</Text>
                <Text className="text-2xl font-bold text-primary">{connectedCount}/2</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Documentos</Text>
                <Text className="text-2xl font-bold text-primary">{totalDocuments}</Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Transações</Text>
                <Text className="text-2xl font-bold text-primary">{totalTransactions}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Última Sync</Text>
                <Text className="text-2xl font-bold text-primary">Agora</Text>
              </View>
            </View>
          </View>

          {/* Formulário */}
          {showForm && selectedSystem && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="font-bold text-foreground">
                Conectar {systems.find(s => s.id === selectedSystem)?.name}
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Chave de API</Text>
                <TextInput
                  placeholder="Insira sua chave de API"
                  value={apiKey}
                  onChangeText={setApiKey}
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Segredo de API</Text>
                <TextInput
                  placeholder="Insira seu segredo de API"
                  value={apiSecret}
                  onChangeText={setApiSecret}
                  secureTextEntry
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="flex-row gap-2 mt-2">
                <Pressable
                  onPress={() => {
                    setShowForm(false);
                    setSelectedSystem(null);
                    setApiKey('');
                    setApiSecret('');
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

          {/* Sistemas */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Sistemas de Contabilidade</Text>
            {systems.map(system => (
              <View
                key={system.id}
                className={`border rounded-lg p-4 ${
                  system.connected
                    ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Text className="text-3xl">{system.icon}</Text>
                    <View className="flex-1">
                      <Text className="font-bold text-foreground">{system.name}</Text>
                      {system.connected && (
                        <Text className="text-xs text-muted mt-1">
                          Docs: {system.documentsSync} | Trans: {system.transactionsSync}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Pressable
                    onPress={() =>
                      system.connected
                        ? handleDisconnect(system.id)
                        : handleConnect(system.id)
                    }
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className={`rounded px-4 py-2 ${
                      system.connected ? 'bg-red-500' : 'bg-primary'
                    }`}
                  >
                    <Text className="text-white text-xs font-semibold">
                      {system.connected ? 'Desconectar' : 'Conectar'}
                    </Text>
                  </Pressable>
                </View>

                {system.connected && (
                  <View className="pt-3 border-t border-current border-opacity-20 gap-2 flex-row">
                    <Pressable
                      onPress={() => handleSync(system.id, 'documents')}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="flex-1 bg-primary rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold text-center">Sync Docs</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleSync(system.id, 'transactions')}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="flex-1 bg-blue-500 rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold text-center">Sync Trans</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">🔗 Sobre Integração</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Conecte seus sistemas de contabilidade para sincronizar automaticamente documentos fiscais, transações e dados de estoque.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
