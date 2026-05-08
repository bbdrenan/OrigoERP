/**
 * Dashboard de Gerenciamento de Backups
 * Visualiza, restaura e gerencia backups do DigitalOcean Spaces
 */

import { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { backupService, BackupRecord, BackupConfig } from '@/lib/backup-service';

export default function BackupsDashboardScreen() {
  const colors = useColors();
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [config, setConfig] = useState<BackupConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPerformingBackup, setIsPerformingBackup] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBackupData();
  }, []);

  const loadBackupData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [backupHistory, backupConfig] = await Promise.all([
        backupService.getHistory(),
        backupService.getConfig(),
      ]);

      setBackups(backupHistory.reverse()); // Mostrar mais recentes primeiro
      setConfig(backupConfig);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar backups');
      console.error('Erro ao carregar backups:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePerformBackup = async () => {
    try {
      setIsPerformingBackup(true);
      setError(null);

      const result = await backupService.performBackup();

      Alert.alert('✅ Sucesso', 'Backup realizado com sucesso!');
      await loadBackupData();
    } catch (err: any) {
      const errorMsg = err.message || 'Erro ao fazer backup';
      setError(errorMsg);
      Alert.alert('❌ Erro', errorMsg);
      console.error('Erro ao fazer backup:', err);
    } finally {
      setIsPerformingBackup(false);
    }
  };

  const handleRestoreBackup = async (backup: BackupRecord) => {
    Alert.alert(
      '⚠️ Restaurar Backup',
      'Isso vai substituir todos os dados atuais pelos dados do backup. Tem certeza?',
      [
        { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: async () => {
            try {
              setIsLoading(true);
              await backupService.restore(backup.url);
              Alert.alert('✅ Sucesso', 'Backup restaurado com sucesso!');
              await loadBackupData();
            } catch (err: any) {
              Alert.alert('❌ Erro', err.message || 'Erro ao restaurar backup');
              console.error('Erro ao restaurar:', err);
            } finally {
              setIsLoading(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleDeleteBackup = async (backupId: string) => {
    Alert.alert(
      '🗑️ Deletar Backup',
      'Tem certeza que deseja deletar este backup? Essa ação não pode ser desfeita.',
      [
        { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
        {
          text: 'Deletar',
          onPress: async () => {
            try {
              setIsLoading(true);
              await backupService.delete(backupId);
              Alert.alert('✅ Sucesso', 'Backup deletado com sucesso!');
              await loadBackupData();
            } catch (err: any) {
              Alert.alert('❌ Erro', err.message || 'Erro ao deletar backup');
              console.error('Erro ao deletar:', err);
            } finally {
              setIsLoading(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleToggleAutoBackup = async () => {
    try {
      if (config) {
        const newConfig = { autoBackupEnabled: !config.autoBackupEnabled };
        await backupService.saveConfig(newConfig);
        setConfig({ ...config, ...newConfig });
        Alert.alert(
          '✅ Atualizado',
          `Backup automático ${!config.autoBackupEnabled ? 'ativado' : 'desativado'}`
        );
      }
    } catch (err: any) {
      Alert.alert('❌ Erro', err.message || 'Erro ao atualizar configuração');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  if (isLoading && backups.length === 0) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Carregando backups...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Backups</Text>
            <Text className="text-sm text-muted">
              Gerencie seus backups automáticos no DigitalOcean Spaces
            </Text>
          </View>

          {/* Botão de Backup */}
          <TouchableOpacity
            onPress={handlePerformBackup}
            disabled={isPerformingBackup}
            className="bg-primary rounded-lg p-4 active:opacity-80"
          >
            <Text className="text-center text-white font-semibold">
              {isPerformingBackup ? '⏳ Fazendo Backup...' : '💾 Fazer Backup Agora'}
            </Text>
          </TouchableOpacity>

          {/* Configurações */}
          {config && (
            <View className="bg-surface rounded-lg p-4 gap-3">
              <Text className="text-lg font-semibold text-foreground">⚙️ Configurações</Text>

              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Backup Automático</Text>
                  <Text className="text-sm text-muted">
                    {config.autoBackupEnabled ? 'Ativado' : 'Desativado'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={handleToggleAutoBackup}
                  className={`px-4 py-2 rounded-lg ${
                    config.autoBackupEnabled ? 'bg-success' : 'bg-border'
                  }`}
                >
                  <Text className="text-white text-sm font-semibold">
                    {config.autoBackupEnabled ? 'Ativo' : 'Inativo'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View className="border-t border-border pt-3">
                <Text className="text-sm text-muted">
                  Intervalo: {Math.round(config.backupInterval / (60 * 60 * 1000))} horas
                </Text>
                <Text className="text-sm text-muted">
                  Máximo de backups: {config.maxBackups}
                </Text>
                {config.lastBackupTime && (
                  <Text className="text-sm text-muted">
                    Último backup: {formatDate(config.lastBackupTime)}
                  </Text>
                )}
              </View>
            </View>
          )}

          {/* Erro */}
          {error && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error font-semibold">❌ Erro</Text>
              <Text className="text-error text-sm mt-1">{error}</Text>
            </View>
          )}

          {/* Lista de Backups */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-semibold text-foreground">
                Histórico ({backups.length})
              </Text>
              {backups.length > 0 && (
                <Text className="text-xs text-muted">
                  {backups.filter((b) => b.status === 'success').length} sucesso
                </Text>
              )}
            </View>

            {backups.length === 0 ? (
              <View className="bg-surface rounded-lg p-6 items-center">
                <Text className="text-muted text-center">
                  Nenhum backup realizado ainda. Clique em "Fazer Backup Agora" para começar!
                </Text>
              </View>
            ) : (
              <View className="gap-2">
                {backups.map((backup) => (
                  <View
                    key={backup.id}
                    className={`rounded-lg p-4 border ${
                      backup.status === 'success'
                        ? 'bg-success/10 border-success'
                        : 'bg-error/10 border-error'
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">
                          {backup.status === 'success' ? '✅' : '❌'} {formatDate(backup.timestamp)}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          Tamanho: {formatSize(backup.size)}
                        </Text>
                      </View>
                    </View>

                    {backup.status === 'success' ? (
                      <View className="flex-row gap-2">
                        <TouchableOpacity
                          onPress={() => handleRestoreBackup(backup)}
                          className="flex-1 bg-primary/20 rounded px-3 py-2"
                        >
                          <Text className="text-primary text-xs font-semibold text-center">
                            Restaurar
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeleteBackup(backup.id)}
                          className="flex-1 bg-error/20 rounded px-3 py-2"
                        >
                          <Text className="text-error text-xs font-semibold text-center">
                            Deletar
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View>
                        <Text className="text-error text-xs">
                          Erro: {backup.error || 'Falha desconhecida'}
                        </Text>
                        <TouchableOpacity
                          onPress={() => handleDeleteBackup(backup.id)}
                          className="mt-2 bg-error/20 rounded px-3 py-2"
                        >
                          <Text className="text-error text-xs font-semibold text-center">
                            Remover do Histórico
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Info */}
          <View className="bg-primary/10 border border-primary rounded-lg p-4">
            <Text className="text-primary font-semibold">ℹ️ Sobre Backups</Text>
            <Text className="text-primary text-sm mt-2">
              • Backups são salvos no DigitalOcean Spaces{'\n'}
              • Backup automático ocorre a cada 24 horas{'\n'}
              • Máximo de 10 backups mantidos{'\n'}
              • Você pode restaurar ou deletar backups a qualquer momento
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
