import { ScrollView, View, Text, Pressable, FlatList, ProgressBarAndroid } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useOfflineMode } from '@/hooks/use-offline-mode';

export default function OfflineModeScreen() {
  const colors = useColors();
  const { status, queue, syncQueue, clearQueue } = useOfflineMode();

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'create':
        return '➕ Criar';
      case 'update':
        return '✏️ Editar';
      case 'delete':
        return '🗑️ Deletar';
      default:
        return action;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'create':
        return 'bg-green-50 border-green-300';
      case 'update':
        return 'bg-blue-50 border-blue-300';
      case 'delete':
        return 'bg-red-50 border-red-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('pt-BR');
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Modo Offline</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {status.isOnline ? '✅ Online' : '🔴 Offline'}
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status */}
          <View className={`border rounded-lg p-4 gap-3 ${status.isOnline ? 'bg-green-50 border-green-300' : 'bg-yellow-50 border-yellow-300'}`}>
            <View className="flex-row items-center gap-2">
              <Text className="text-2xl">{status.isOnline ? '✅' : '⚠️'}</Text>
              <View className="flex-1">
                <Text className="text-sm font-bold text-foreground">
                  {status.isOnline ? 'Conectado à Internet' : 'Sem Conexão'}
                </Text>
                <Text className="text-xs text-muted mt-1">
                  {status.isOnline
                    ? 'Todas as alterações serão sincronizadas em tempo real'
                    : 'As alterações serão sincronizadas quando você reconectar'}
                </Text>
              </View>
            </View>

            {status.lastSyncTime && (
              <View className="pt-2 border-t border-gray-300">
                <Text className="text-xs text-muted">
                  Último sync: {status.lastSyncTime.toLocaleString('pt-BR')}
                </Text>
              </View>
            )}
          </View>

          {/* Fila de Sincronização */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-foreground">Fila de Sincronização</Text>
              <View className="bg-reluiz-primary rounded-full px-2 py-1">
                <Text className="text-white text-xs font-bold">{status.queuedActions}</Text>
              </View>
            </View>

            {status.queuedActions > 0 && (
              <>
                {/* Progresso */}
                {status.isSyncing && (
                  <View className="gap-2">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-xs text-muted">Sincronizando...</Text>
                      <Text className="text-xs font-bold text-reluiz-primary">
                        {status.syncProgress}%
                      </Text>
                    </View>
                    <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <View
                        className="h-full bg-reluiz-primary"
                        style={{ width: `${status.syncProgress}%` }}
                      />
                    </View>
                  </View>
                )}

                {/* Botões de Ação */}
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={syncQueue}
                    disabled={status.isSyncing || !status.isOnline}
                    className="flex-1"
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-reluiz-primary rounded-lg py-3 items-center">
                      <Text className="text-white text-sm font-bold">
                        {status.isSyncing ? '⏳ Sincronizando...' : '🔄 Sincronizar Agora'}
                      </Text>
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={clearQueue}
                    disabled={status.isSyncing}
                    className="flex-1"
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="border border-red-300 rounded-lg py-3 items-center">
                      <Text className="text-red-600 text-sm font-bold">🗑️ Limpar</Text>
                    </View>
                  </Pressable>
                </View>

                {/* Lista de Ações */}
                <FlatList
                  data={queue}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <View className={`border rounded-lg p-3 mb-2 ${getActionColor(item.action)}`}>
                      <View className="flex-row items-start justify-between mb-1">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2 mb-1">
                            <Text className="text-sm font-bold text-foreground">
                              {getActionLabel(item.action)}
                            </Text>
                            <Text className="text-xs text-muted">{item.entity}</Text>
                          </View>
                          <Text className="text-xs text-muted">{formatDate(item.timestamp)}</Text>
                        </View>
                        {item.synced ? (
                          <View className="bg-green-500 rounded px-2 py-1">
                            <Text className="text-xs font-bold text-white">✓ Sincronizado</Text>
                          </View>
                        ) : (
                          <View className="bg-yellow-500 rounded px-2 py-1">
                            <Text className="text-xs font-bold text-white">⏳ Pendente</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  )}
                />
              </>
            )}

            {status.queuedActions === 0 && (
              <View className="items-center justify-center py-12">
                <Text className="text-3xl">✅</Text>
                <Text className="text-lg font-bold text-foreground mt-2">Tudo Sincronizado</Text>
                <Text className="text-sm text-muted text-center mt-1">
                  Nenhuma ação pendente de sincronização
                </Text>
              </View>
            )}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Como Funciona</Text>
            <Text className="text-xs text-blue-700">
              • Quando offline, suas alterações são salvas localmente{'\n'}
              • Quando reconectar, tudo será sincronizado automaticamente{'\n'}
              • Você pode sincronizar manualmente clicando em "Sincronizar Agora"{'\n'}
              • Dados são criptografados e seguros
            </Text>
          </View>

          <View className="bg-green-50 border border-green-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-green-700">✅ Benefícios</Text>
            <Text className="text-xs text-green-700">
              • Trabalhe sem internet{'\n'}
              • Sem perda de dados{'\n'}
              • Sincronização automática{'\n'}
              • Merge inteligente de conflitos
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
