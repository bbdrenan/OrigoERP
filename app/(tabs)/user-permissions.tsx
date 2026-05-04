import { ScrollView, View, Text, Pressable, FlatList, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'seller' | 'viewer';
  permissions: {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canExport: boolean;
    canManageUsers: boolean;
  };
}

export default function UserPermissionsScreen() {
  const colors = useColors();
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      name: 'Admin User',
      email: 'admin@reluiz.com',
      role: 'admin',
      permissions: {
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canExport: true,
        canManageUsers: true,
      },
    },
    {
      id: '2',
      name: 'Vendedor João',
      email: 'joao@reluiz.com',
      role: 'seller',
      permissions: {
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: false,
        canExport: false,
        canManageUsers: false,
      },
    },
  ]);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return '👑 Administrador';
      case 'manager':
        return '📊 Gerente';
      case 'seller':
        return '💼 Vendedor';
      case 'viewer':
        return '👁️ Visualizador';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-50 border-red-300';
      case 'manager':
        return 'bg-blue-50 border-blue-300';
      case 'seller':
        return 'bg-green-50 border-green-300';
      case 'viewer':
        return 'bg-gray-50 border-gray-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const updatePermission = (userId: string, permission: keyof User['permissions'], value: boolean) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId
          ? {
              ...user,
              permissions: {
                ...user.permissions,
                [permission]: value,
              },
            }
          : user
      )
    );
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Permissões</Text>
            <Text className="text-blue-100 text-sm mt-1">Controle de acesso por usuário</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Lista de Usuários */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-foreground">Usuários</Text>
              <Pressable
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <Text className="text-sm font-bold text-reluiz-primary">+ Adicionar</Text>
              </Pressable>
            </View>

            {users.length > 0 ? (
              <FlatList
                data={users}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => setSelectedUser(selectedUser?.id === item.id ? null : item)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 ${getRoleColor(item.role)}`}>
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <Text className="text-sm font-bold text-foreground">{item.name}</Text>
                          <Text className="text-xs text-muted mt-1">{item.email}</Text>
                        </View>
                        <View className="bg-white rounded-full px-2 py-1">
                          <Text className="text-xs font-bold text-reluiz-primary">
                            {getRoleLabel(item.role)}
                          </Text>
                        </View>
                      </View>

                      {/* Permissões Expandidas */}
                      {selectedUser?.id === item.id && (
                        <View className="gap-3 mt-4 pt-4 border-t border-gray-300">
                          {/* Visualizar */}
                          <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-foreground">Visualizar dados</Text>
                            <Switch
                              value={item.permissions.canView}
                              onValueChange={(value) =>
                                updatePermission(item.id, 'canView', value)
                              }
                            />
                          </View>

                          {/* Criar */}
                          <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-foreground">Criar registros</Text>
                            <Switch
                              value={item.permissions.canCreate}
                              onValueChange={(value) =>
                                updatePermission(item.id, 'canCreate', value)
                              }
                            />
                          </View>

                          {/* Editar */}
                          <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-foreground">Editar registros</Text>
                            <Switch
                              value={item.permissions.canEdit}
                              onValueChange={(value) =>
                                updatePermission(item.id, 'canEdit', value)
                              }
                            />
                          </View>

                          {/* Deletar */}
                          <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-foreground">Deletar registros</Text>
                            <Switch
                              value={item.permissions.canDelete}
                              onValueChange={(value) =>
                                updatePermission(item.id, 'canDelete', value)
                              }
                            />
                          </View>

                          {/* Exportar */}
                          <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-foreground">Exportar dados</Text>
                            <Switch
                              value={item.permissions.canExport}
                              onValueChange={(value) =>
                                updatePermission(item.id, 'canExport', value)
                              }
                            />
                          </View>

                          {/* Gerenciar Usuários */}
                          <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-foreground">Gerenciar usuários</Text>
                            <Switch
                              value={item.permissions.canManageUsers}
                              onValueChange={(value) =>
                                updatePermission(item.id, 'canManageUsers', value)
                              }
                            />
                          </View>

                          {/* Botões de Ação */}
                          <View className="flex-row gap-2 mt-4">
                            <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                              <View className="bg-reluiz-primary rounded-lg py-2 items-center">
                                <Text className="text-white text-sm font-bold">Salvar</Text>
                              </View>
                            </Pressable>
                            <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                              <View className="border border-red-300 rounded-lg py-2 items-center">
                                <Text className="text-red-600 text-sm font-bold">Remover</Text>
                              </View>
                            </Pressable>
                          </View>
                        </View>
                      )}
                    </View>
                  </Pressable>
                )}
              />
            ) : (
              <View className="items-center justify-center py-12">
                <Text className="text-3xl">👥</Text>
                <Text className="text-lg font-bold text-foreground mt-2">Sem Usuários</Text>
                <Text className="text-sm text-muted text-center mt-1">
                  Adicione usuários para controlar permissões
                </Text>
              </View>
            )}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Roles Disponíveis</Text>
            <Text className="text-xs text-blue-700">
              • Admin: Acesso total{'\n'}
              • Gerente: Acesso a relatórios e análises{'\n'}
              • Vendedor: Criar e editar vendas{'\n'}
              • Visualizador: Apenas visualizar dados
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
