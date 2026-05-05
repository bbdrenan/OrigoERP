import { ScrollView, View, Text, Pressable, FlatList, TextInput } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useMovementHistory } from '@/hooks/use-movement-history';
import { useColors } from '@/hooks/use-colors';
import { useState, useEffect } from 'react';
import { AuditAction } from '@/shared/audit-types';

const ACTION_LABELS: Record<AuditAction, string> = {
  [AuditAction.CREATE]: '➕ Criado',
  [AuditAction.UPDATE]: '✏️ Atualizado',
  [AuditAction.DELETE]: '🗑️ Deletado',
  [AuditAction.SALE]: '💰 Venda',
  [AuditAction.STOCK_IN]: '📥 Entrada Estoque',
  [AuditAction.STOCK_OUT]: '📤 Saída Estoque',
  [AuditAction.PAYMENT]: '💳 Pagamento',
};

export default function AuditScreen() {
  const colors = useColors();
  const { auditLogs, loadHistory, getAuditHistory } = useMovementHistory();
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<AuditAction | 'ALL'>('ALL');

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredLogs = getAuditHistory().filter((log) => {
    const matchesSearch =
      log.description.toLowerCase().includes(searchText.toLowerCase()) ||
      log.entityName.toLowerCase().includes(searchText.toLowerCase());

    const matchesFilter = selectedFilter === 'ALL' || log.action === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Auditoria</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Histórico de todas as operações
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-4 gap-4">
          {/* Busca */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Buscar</Text>
            <TextInput
              placeholder="Buscar por descrição ou entidade"
              value={searchText}
              onChangeText={setSearchText}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Filtros */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Filtrar por Ação</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="gap-2">
              <Pressable
                onPress={() => setSelectedFilter('ALL')}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`rounded-full px-4 py-2 ${
                  selectedFilter === 'ALL'
                    ? 'bg-reluiz-primary'
                    : 'bg-surface border border-border'
                }`}
              >
                <Text
                  className={
                    selectedFilter === 'ALL'
                      ? 'text-white font-semibold text-sm'
                      : 'text-foreground font-semibold text-sm'
                  }
                >
                  Todas
                </Text>
              </Pressable>

              {Object.entries(ACTION_LABELS).map(([action, label]) => (
                <Pressable
                  key={action}
                  onPress={() => setSelectedFilter(action as AuditAction)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className={`rounded-full px-4 py-2 ${
                    selectedFilter === action
                      ? 'bg-reluiz-primary'
                      : 'bg-surface border border-border'
                  }`}
                >
                  <Text
                    className={
                      selectedFilter === action
                        ? 'text-white font-semibold text-sm'
                        : 'text-foreground font-semibold text-sm'
                    }
                  >
                    {label.split(' ')[0]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Lista de Auditoria */}
          {filteredLogs.length > 0 ? (
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                {filteredLogs.length} registr{filteredLogs.length === 1 ? 'o' : 'os'}
              </Text>
              <FlatList
                data={filteredLogs}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View className="bg-surface border border-border rounded-lg p-4 mb-2">
                    <View className="flex-row items-start justify-between mb-2">
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">
                          {ACTION_LABELS[item.action]}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          {item.entityName}
                        </Text>
                      </View>
                      <View className="bg-blue-50 rounded px-2 py-1">
                        <Text className="text-xs font-semibold text-reluiz-primary">
                          {item.entity}
                        </Text>
                      </View>
                    </View>

                    <Text className="text-sm text-foreground mb-2">
                      {item.description}
                    </Text>

                    {item.changes && Object.keys(item.changes).length > 0 && (
                      <View className="bg-background rounded p-2 mb-2">
                        <Text className="text-xs font-semibold text-muted mb-1">Alterações:</Text>
                        {Object.entries(item.changes).map(([key, value]) => (
                          <Text key={key} className="text-xs text-muted">
                            • {key}: {String(value)}
                          </Text>
                        ))}
                      </View>
                    )}

                    <Text className="text-xs text-muted">
                      {formatDate(item.createdAt)}
                    </Text>
                  </View>
                )}
                scrollEnabled={false}
              />
            </View>
          ) : (
            <View className="flex-1 items-center justify-center mt-8">
              <Text className="text-lg font-semibold text-foreground mb-2">
                Nenhum registro encontrado
              </Text>
              <Text className="text-sm text-muted">
                {auditLogs.length === 0
                  ? 'Nenhuma operação registrada ainda'
                  : 'Tente ajustar os filtros de busca'}
              </Text>
            </View>
          )}

          {auditLogs.length > 0 && (
            <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 mt-4">
              <Text className="text-xs font-semibold text-reluiz-primary mb-1">
                💡 Dica
              </Text>
              <Text className="text-xs text-foreground">
                O histórico de auditoria registra todas as operações do seu negócio. Use para rastrear mudanças, investigar discrepâncias e manter conformidade.
              </Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
