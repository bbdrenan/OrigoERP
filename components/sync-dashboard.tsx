import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { localStorageService } from '@/lib/local-storage-service';
import { syncManager } from '@/lib/supabase-advanced-sync';
import { IconSymbol } from './ui/icon-symbol';

export interface SyncStatus {
  queueLength: number;
  isSyncing: boolean;
  lastSync: Date | null;
  pendingItems: Array<{
    table: string;
    operation: string;
    retries: number;
  }>;
}

export function SyncDashboard() {
  const colors = useColors();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    queueLength: 0,
    isSyncing: false,
    lastSync: null,
    pendingItems: [],
  });
  const [storageSize, setStorageSize] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadSyncStatus();
    const interval = setInterval(loadSyncStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadSyncStatus = async () => {
    try {
      const status = await syncManager.getSyncStatus();
      setSyncStatus(status);

      const size = await localStorageService.getStorageSize();
      setStorageSize(size);
    } catch (error) {
      console.error('Erro ao carregar status de sincronização:', error);
    }
  };

  const handleManualSync = async () => {
    setIsRefreshing(true);
    try {
      await syncManager.sync();
      await loadSyncStatus();
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Nunca';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}m atrás`;
    if (hours < 24) return `${hours}h atrás`;
    return date.toLocaleDateString('pt-BR');
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <ScrollView className="flex-1">
      <View className="p-4 gap-4">
        {/* Status Geral */}
        <View className="bg-surface rounded-lg p-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            Status de Sincronização
          </Text>

          {/* Indicador de Status */}
          <View className="flex-row items-center gap-2 mb-4">
            <View
              className={`w-3 h-3 rounded-full ${
                syncStatus.isSyncing ? 'bg-yellow-500' : 'bg-green-500'
              }`}
            />
            <Text className="text-foreground">
              {syncStatus.isSyncing ? 'Sincronizando...' : 'Sincronizado'}
            </Text>
          </View>

          {/* Informações */}
          <View className="gap-2 mb-4">
            <View className="flex-row justify-between">
              <Text className="text-muted">Última sincronização:</Text>
              <Text className="text-foreground font-semibold">
                {formatDate(syncStatus.lastSync)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Itens na fila:</Text>
              <Text className="text-foreground font-semibold">
                {syncStatus.queueLength}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Armazenamento local:</Text>
              <Text className="text-foreground font-semibold">
                {formatSize(storageSize)}
              </Text>
            </View>
          </View>

          {/* Botão de Sincronização Manual */}
          <Pressable
            onPress={handleManualSync}
            disabled={isRefreshing}
            style={({ pressed }) => [
              {
                opacity: pressed || isRefreshing ? 0.7 : 1,
              },
            ]}
            className="bg-primary rounded-lg py-3 items-center"
          >
            <Text className="text-white font-semibold">
              {isRefreshing ? 'Sincronizando...' : 'Sincronizar Agora'}
            </Text>
          </Pressable>
        </View>

        {/* Itens Pendentes */}
        {syncStatus.pendingItems.length > 0 && (
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-3">
              Itens Pendentes ({syncStatus.pendingItems.length})
            </Text>

            <View className="gap-2">
              {syncStatus.pendingItems.map((item, index) => (
                <View
                  key={index}
                  className="flex-row items-center justify-between bg-background rounded p-2"
                >
                  <View className="flex-1">
                    <Text className="text-foreground font-medium">
                      {item.table}
                    </Text>
                    <Text className="text-muted text-sm">
                      {item.operation} • Tentativa {item.retries + 1}
                    </Text>
                  </View>
                  {item.retries > 0 && (
                    <View className="bg-yellow-100 rounded-full px-2 py-1">
                      <Text className="text-yellow-700 text-xs font-semibold">
                        ⚠️ {item.retries}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Informações Offline-First */}
        <View className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <View className="flex-row gap-2 mb-2">
            <Text className="text-blue-700 font-semibold">ℹ️ Modo Offline-First</Text>
          </View>
          <Text className="text-blue-700 text-sm leading-relaxed">
            Seus dados são salvos localmente e sincronizados automaticamente com a nuvem a cada 30 segundos quando conectado. Você pode continuar trabalhando mesmo sem internet!
          </Text>
        </View>

        {/* Dicas */}
        <View className="bg-surface rounded-lg p-4 border border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            💡 Dicas
          </Text>
          <View className="gap-2">
            <Text className="text-muted text-sm">
              • Sincronização automática a cada 30 segundos
            </Text>
            <Text className="text-muted text-sm">
              • Máximo de 3 tentativas por item
            </Text>
            <Text className="text-muted text-sm">
              • Dados persistem mesmo offline
            </Text>
            <Text className="text-muted text-sm">
              • Clique "Sincronizar Agora" para forçar sincronização
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
