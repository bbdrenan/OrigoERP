import { ScrollView, View, Text, Pressable, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

interface AuditEntry {
  id: string;
  user: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'EXPORT';
  entity: string;
  entityName: string;
  timestamp: string;
  details: string;
  ipAddress: string;
}

export default function AuditLogScreen() {
  const colors = useColors();
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    {
      id: '1',
      user: 'Admin User',
      action: 'CREATE',
      entity: 'Product',
      entityName: 'Produto XYZ',
      timestamp: '2026-05-04 14:30:00',
      details: 'Criou novo produto com preço R$ 50,00',
      ipAddress: '192.168.1.100',
    },
    {
      id: '2',
      user: 'João Vendedor',
      action: 'UPDATE',
      entity: 'Sale',
      entityName: 'Venda #001',
      timestamp: '2026-05-04 14:25:00',
      details: 'Atualizou status para "Entregue"',
      ipAddress: '192.168.1.101',
    },
    {
      id: '3',
      user: 'Admin User',
      action: 'DELETE',
      entity: 'Customer',
      entityName: 'Cliente ABC',
      timestamp: '2026-05-04 14:20:00',
      details: 'Deletou cliente inativo',
      ipAddress: '192.168.1.100',
    },
    {
      id: '4',
      user: 'João Vendedor',
      action: 'LOGIN',
      entity: 'User',
      entityName: 'João Vendedor',
      timestamp: '2026-05-04 08:00:00',
      details: 'Login realizado com sucesso',
      ipAddress: '192.168.1.101',
    },
    {
      id: '5',
      user: 'Admin User',
      action: 'EXPORT',
      entity: 'Report',
      entityName: 'Relatório de Vendas',
      timestamp: '2026-05-03 16:45:00',
      details: 'Exportou relatório em PDF',
      ipAddress: '192.168.1.100',
    },
  ]);

  const [selectedEntry, setSelectedEntry] = useState<AuditEntry | null>(null);

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-green-50 border-green-300';
      case 'UPDATE':
        return 'bg-blue-50 border-blue-300';
      case 'DELETE':
        return 'bg-red-50 border-red-300';
      case 'LOGIN':
        return 'bg-purple-50 border-purple-300';
      case 'EXPORT':
        return 'bg-orange-50 border-orange-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'CREATE':
        return '➕ Criado';
      case 'UPDATE':
        return '✏️ Atualizado';
      case 'DELETE':
        return '🗑️ Deletado';
      case 'LOGIN':
        return '🔐 Login';
      case 'EXPORT':
        return '📤 Exportado';
      default:
        return action;
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Auditoria</Text>
            <Text className="text-blue-100 text-sm mt-1">Histórico de ações no sistema</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Filtros */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Filtros</Text>
            <View className="flex-row gap-2">
              <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                <View className="bg-reluiz-primary rounded-lg py-2 px-3 items-center">
                  <Text className="text-white text-xs font-bold">Últimas 24h</Text>
                </View>
              </Pressable>
              <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                <View className="border border-border rounded-lg py-2 px-3 items-center">
                  <Text className="text-foreground text-xs font-bold">Últimos 7 dias</Text>
                </View>
              </Pressable>
              <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                <View className="border border-border rounded-lg py-2 px-3 items-center">
                  <Text className="text-foreground text-xs font-bold">Tudo</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* Lista de Auditoria */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Atividades Recentes</Text>

            {auditLog.length > 0 ? (
              <FlatList
                data={auditLog}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => setSelectedEntry(selectedEntry?.id === item.id ? null : item)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 ${getActionColor(item.action)}`}>
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2 mb-1">
                            <Text className="text-sm font-bold text-foreground">
                              {getActionLabel(item.action)}
                            </Text>
                            <Text className="text-xs text-muted">{item.entity}</Text>
                          </View>
                          <Text className="text-xs text-muted">{item.user}</Text>
                        </View>
                        <Text className="text-xs text-muted text-right">{item.timestamp}</Text>
                      </View>

                      <View className="flex-row items-center gap-2">
                        <View className="flex-1 bg-white bg-opacity-50 rounded px-2 py-1">
                          <Text className="text-xs font-semibold text-foreground">
                            {item.entityName}
                          </Text>
                        </View>
                      </View>

                      {/* Detalhes Expandidos */}
                      {selectedEntry?.id === item.id && (
                        <View className="gap-3 mt-4 pt-4 border-t border-gray-300">
                          <View>
                            <Text className="text-xs font-bold text-foreground mb-1">Detalhes:</Text>
                            <Text className="text-xs text-muted">{item.details}</Text>
                          </View>

                          <View className="flex-row justify-between">
                            <View>
                              <Text className="text-xs font-bold text-foreground">Usuário:</Text>
                              <Text className="text-xs text-muted">{item.user}</Text>
                            </View>
                            <View>
                              <Text className="text-xs font-bold text-foreground">IP:</Text>
                              <Text className="text-xs text-muted">{item.ipAddress}</Text>
                            </View>
                          </View>

                          <View>
                            <Text className="text-xs font-bold text-foreground">Timestamp:</Text>
                            <Text className="text-xs text-muted">{item.timestamp}</Text>
                          </View>
                        </View>
                      )}
                    </View>
                  </Pressable>
                )}
              />
            ) : (
              <View className="items-center justify-center py-12">
                <Text className="text-3xl">📋</Text>
                <Text className="text-lg font-bold text-foreground mt-2">Sem Atividades</Text>
                <Text className="text-sm text-muted text-center mt-1">
                  Nenhuma atividade registrada neste período
                </Text>
              </View>
            )}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre Auditoria</Text>
            <Text className="text-xs text-blue-700">
              Todas as ações no sistema são registradas automaticamente. Você pode visualizar quem fez o quê, quando e de onde para fins de conformidade e segurança.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
