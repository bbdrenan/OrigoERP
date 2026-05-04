import { ScrollView, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useCloudSync } from '@/hooks/use-cloud-sync';
import { useState } from 'react';

export default function SyncBackupScreen() {
  const colors = useColors();
  const { syncStatus, syncToCloud, createBackup } = useCloudSync();
  const [lastBackupTime, setLastBackupTime] = useState<string | null>(null);

  const handleSync = async () => {
    try {
      await syncToCloud();
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    }
  };

  const handleBackup = async () => {
    try {
      await createBackup();
      setLastBackupTime(new Date().toLocaleString('pt-BR'));
    } catch (error) {
      console.error('Erro ao fazer backup:', error);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Sincronização</Text>
            <Text className="text-blue-100 text-sm mt-1">Backup e sincronização em nuvem</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status de Sincronização */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Status</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted">Sincronização:</Text>
                <View className="flex-row items-center gap-2">
                  {syncStatus.isSyncing ? (
                    <>
                      <ActivityIndicator color={colors.primary} size="small" />
                      <Text className="text-sm font-semibold text-reluiz-primary">
                        Sincronizando...
                      </Text>
                    </>
                  ) : (
                    <>
                      <View className="w-3 h-3 rounded-full bg-reluiz-success" />
                      <Text className="text-sm font-semibold text-reluiz-success">
                        Sincronizado
                      </Text>
                    </>
                  )}
                </View>
              </View>

              {syncStatus.lastSyncTime && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-muted">Último sync:</Text>
                  <Text className="text-sm font-semibold text-foreground">
                    {syncStatus.lastSyncTime.toLocaleString('pt-BR')}
                  </Text>
                </View>
              )}

              {syncStatus.syncProgress > 0 && syncStatus.syncProgress < 100 && (
                <View className="gap-1">
                  <View className="flex-row justify-between">
                    <Text className="text-xs text-muted">Progresso:</Text>
                    <Text className="text-xs text-muted">{syncStatus.syncProgress}%</Text>
                  </View>
                  <View className="bg-gray-200 rounded-full h-2 overflow-hidden">
                    <View
                      className="bg-reluiz-primary h-full"
                      style={{ width: `${syncStatus.syncProgress}%` }}
                    />
                  </View>
                </View>
              )}

              {syncStatus.syncError && (
                <View className="bg-red-50 border border-red-300 rounded p-2">
                  <Text className="text-xs text-red-700">{syncStatus.syncError}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Botões de Ação */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Ações</Text>

            {/* Sincronizar Agora */}
            <Pressable
              onPress={handleSync}
              disabled={syncStatus.isSyncing}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-reluiz-primary rounded-lg py-4 items-center flex-row justify-center gap-2">
                {syncStatus.isSyncing && <ActivityIndicator color="white" size="small" />}
                <Text className="text-white font-bold">
                  {syncStatus.isSyncing ? 'Sincronizando...' : '🔄 Sincronizar Agora'}
                </Text>
              </View>
            </Pressable>

            {/* Fazer Backup */}
            <Pressable
              onPress={handleBackup}
              disabled={syncStatus.isSyncing}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="border border-reluiz-primary rounded-lg py-4 items-center flex-row justify-center gap-2">
                <Text className="text-reluiz-primary font-bold">💾 Fazer Backup Agora</Text>
              </View>
            </Pressable>
          </View>

          {/* Informações */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Informações</Text>

            <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
              <Text className="text-xs font-bold text-blue-700">ℹ️ Sincronização Automática</Text>
              <Text className="text-xs text-blue-700">
                Os dados são sincronizados automaticamente a cada 5 minutos. Você também pode sincronizar manualmente a qualquer momento.
              </Text>
            </View>

            <View className="bg-green-50 border border-green-300 rounded-lg p-4 gap-2">
              <Text className="text-xs font-bold text-green-700">✅ Backup em Nuvem</Text>
              <Text className="text-xs text-green-700">
                Seus dados são armazenados com segurança em nuvem. Você pode restaurar a qualquer momento.
              </Text>
            </View>

            <View className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 gap-2">
              <Text className="text-xs font-bold text-yellow-700">⚠️ Importante</Text>
              <Text className="text-xs text-yellow-700">
                Mantenha a sincronização ativa para não perder dados. Se trocar de dispositivo, seus dados serão restaurados automaticamente.
              </Text>
            </View>
          </View>

          {lastBackupTime && (
            <View className="bg-surface border border-border rounded-lg p-4">
              <Text className="text-xs text-muted">Último backup:</Text>
              <Text className="text-sm font-semibold text-foreground mt-1">{lastBackupTime}</Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
