import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useColors } from '@/hooks/use-colors';
import { localStorageService } from '@/lib/local-storage-service';
import { syncManager } from '@/lib/supabase-advanced-sync';
import { syncHistoryService, type SyncHistoryEntry } from '@/lib/sync-history-service';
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

export function SyncDashboardEnhanced() {
  const colors = useColors();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    queueLength: 0,
    isSyncing: false,
    lastSync: null,
    pendingItems: [],
  });
  const [storageSize, setStorageSize] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [history, setHistory] = useState<SyncHistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [statistics, setStatistics] = useState<any>(null);

  useEffect(() => {
    loadSyncStatus();
    loadHistory();
    loadStatistics();
    const interval = setInterval(() => {
      loadSyncStatus();
      loadHistory();
    }, 5000);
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

  const loadHistory = async () => {
    try {
      const recentEntries = await syncHistoryService.getRecentEntries(10);
      setHistory(recentEntries);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
  };

  const loadStatistics = async () => {
    try {
      const stats = await syncHistoryService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const handleManualSync = async () => {
    setIsRefreshing(true);
    try {
      // Registrar início da sincronização
      await syncHistoryService.addEntry({
        action: 'sync_started',
        itemCount: syncStatus.queueLength,
      });

      const startTime = Date.now();
      await syncManager.sync();
      const duration = Date.now() - startTime;

      // Registrar sucesso
      await syncHistoryService.addEntry({
        action: 'sync_completed',
        itemsSuccessful: syncStatus.queueLength,
        duration,
      });

      await loadSyncStatus();
      await loadHistory();
      await loadStatistics();
    } catch (error) {
      // Registrar falha
      await syncHistoryService.addEntry({
        action: 'sync_failed',
        errorMessage: error instanceof Error ? error.message : 'Erro desconhecido',
      });
      console.error('Erro ao sincronizar:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleClearHistory = async () => {
    await syncHistoryService.clearHistory();
    setHistory([]);
    await loadStatistics();
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Nunca';
    return syncHistoryService.formatDate(date.toISOString());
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
            {isRefreshing ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <View
                className={`w-3 h-3 rounded-full ${
                  syncStatus.isSyncing ? 'bg-yellow-500' : 'bg-green-500'
                }`}
              />
            )}
            <Text className="text-foreground">
              {isRefreshing ? 'Sincronizando...' : syncStatus.isSyncing ? 'Sincronizando...' : 'Sincronizado'}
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
            className="bg-primary rounded-lg py-3 items-center flex-row justify-center gap-2"
          >
            {isRefreshing ? (
              <>
                <ActivityIndicator color="white" size="small" />
                <Text className="text-white font-semibold">Sincronizando...</Text>
              </>
            ) : (
              <>
                <Text className="text-xl">🔄</Text>
                <Text className="text-white font-semibold">Sincronizar Agora</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Estatísticas */}
        {statistics && (
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-3">
              📊 Estatísticas
            </Text>

            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-muted">Total de sincronizações:</Text>
                <Text className="text-foreground font-semibold">
                  {statistics.totalSyncs}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted">Sincronizações bem-sucedidas:</Text>
                <Text className="text-green-600 font-semibold">
                  {statistics.successfulSyncs}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted">Sincronizações falhadas:</Text>
                <Text className="text-red-600 font-semibold">
                  {statistics.failedSyncs}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted">Itens sincronizados:</Text>
                <Text className="text-foreground font-semibold">
                  {statistics.totalItemsSynced}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-muted">Duração média:</Text>
                <Text className="text-foreground font-semibold">
                  {statistics.averageDuration}ms
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Itens Pendentes */}
        {syncStatus.pendingItems.length > 0 && (
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-lg font-semibold text-foreground mb-3">
              Itens Pendentes ({syncStatus.pendingItems.length})
            </Text>

            <View className="gap-2">
              {syncStatus.pendingItems.map((item, index) => (
                <Animated.View
                  key={index}
                  entering={FadeInDown}
                  exiting={FadeOutUp}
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
                </Animated.View>
              ))}
            </View>
          </View>
        )}

        {/* Histórico de Sincronização */}
        <View className="bg-surface rounded-lg p-4 border border-border">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-foreground">
              📜 Histórico ({history.length})
            </Text>
            <Pressable
              onPress={() => setShowHistory(!showHistory)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <Text className="text-primary font-semibold">
                {showHistory ? 'Ocultar' : 'Mostrar'}
              </Text>
            </Pressable>
          </View>

          {showHistory && history.length > 0 ? (
            <View className="gap-2 mb-3">
              {history.map((entry, index) => (
                <Animated.View
                  key={entry.id}
                  entering={FadeInDown.delay(index * 50)}
                  className="flex-row items-start gap-2 bg-background rounded p-2"
                >
                  <Text className="text-lg mt-0.5">
                    {syncHistoryService.getActionIcon(entry.action)}
                  </Text>
                  <View className="flex-1">
                    <Text className="text-foreground font-medium text-sm">
                      {syncHistoryService.getActionDescription(entry)}
                    </Text>
                    <Text className="text-muted text-xs">
                      {syncHistoryService.formatDate(entry.timestamp)}
                    </Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          ) : showHistory && history.length === 0 ? (
            <Text className="text-muted text-sm text-center py-4">
              Nenhuma sincronização registrada
            </Text>
          ) : null}

          {history.length > 0 && (
            <Pressable
              onPress={handleClearHistory}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="bg-red-100 rounded py-2 items-center"
            >
              <Text className="text-red-700 font-semibold text-sm">
                Limpar Histórico
              </Text>
            </Pressable>
          )}
        </View>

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
            <Text className="text-muted text-sm">
              • Histórico mostra as últimas 50 sincronizações
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
