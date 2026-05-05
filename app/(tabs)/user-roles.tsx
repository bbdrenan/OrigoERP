import { ScrollView, Text, View, Pressable, Switch, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Permission {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
}

export default function UserRolesScreen() {
  const router = useRouter();
  const colors = useColors();

  const [roles, setRoles] = useState<Role[]>([
    {
      id: 'admin',
      name: 'Administrador',
      description: 'Acesso completo a todas as funcionalidades',
      permissions: [
        { id: 'view_dashboard', name: 'Ver Dashboard', description: 'Visualizar dashboard', enabled: true },
        { id: 'manage_products', name: 'Gerenciar Produtos', description: 'Criar, editar, deletar produtos', enabled: true },
        { id: 'manage_sales', name: 'Gerenciar Vendas', description: 'Criar, editar, deletar vendas', enabled: true },
        { id: 'manage_customers', name: 'Gerenciar Clientes', description: 'Criar, editar, deletar clientes', enabled: true },
        { id: 'manage_expenses', name: 'Gerenciar Despesas', description: 'Criar, editar, deletar despesas', enabled: true },
        { id: 'view_reports', name: 'Ver Relatórios', description: 'Acessar todos os relatórios', enabled: true },
        { id: 'manage_users', name: 'Gerenciar Usuários', description: 'Criar, editar, deletar usuários', enabled: true },
        { id: 'manage_settings', name: 'Gerenciar Configurações', description: 'Alterar configurações do app', enabled: true },
      ],
    },
    {
      id: 'seller',
      name: 'Vendedor',
      description: 'Acesso limitado para vendas',
      permissions: [
        { id: 'view_dashboard', name: 'Ver Dashboard', description: 'Visualizar dashboard', enabled: true },
        { id: 'manage_products', name: 'Gerenciar Produtos', description: 'Criar, editar, deletar produtos', enabled: false },
        { id: 'manage_sales', name: 'Gerenciar Vendas', description: 'Criar, editar, deletar vendas', enabled: true },
        { id: 'manage_customers', name: 'Gerenciar Clientes', description: 'Criar, editar, deletar clientes', enabled: true },
        { id: 'manage_expenses', name: 'Gerenciar Despesas', description: 'Criar, editar, deletar despesas', enabled: false },
        { id: 'view_reports', name: 'Ver Relatórios', description: 'Acessar todos os relatórios', enabled: true },
        { id: 'manage_users', name: 'Gerenciar Usuários', description: 'Criar, editar, deletar usuários', enabled: false },
        { id: 'manage_settings', name: 'Gerenciar Configurações', description: 'Alterar configurações do app', enabled: false },
      ],
    },
    {
      id: 'viewer',
      name: 'Visualizador',
      description: 'Acesso somente leitura',
      permissions: [
        { id: 'view_dashboard', name: 'Ver Dashboard', description: 'Visualizar dashboard', enabled: true },
        { id: 'manage_products', name: 'Gerenciar Produtos', description: 'Criar, editar, deletar produtos', enabled: false },
        { id: 'manage_sales', name: 'Gerenciar Vendas', description: 'Criar, editar, deletar vendas', enabled: false },
        { id: 'manage_customers', name: 'Gerenciar Clientes', description: 'Criar, editar, deletar clientes', enabled: false },
        { id: 'manage_expenses', name: 'Gerenciar Despesas', description: 'Criar, editar, deletar despesas', enabled: false },
        { id: 'view_reports', name: 'Ver Relatórios', description: 'Acessar todos os relatórios', enabled: true },
        { id: 'manage_users', name: 'Gerenciar Usuários', description: 'Criar, editar, deletar usuários', enabled: false },
        { id: 'manage_settings', name: 'Gerenciar Configurações', description: 'Alterar configurações do app', enabled: false },
      ],
    },
  ]);

  const [selectedRole, setSelectedRole] = useState<string>('admin');

  const handleTogglePermission = (roleId: string, permissionId: string) => {
    setRoles(roles.map(role => {
      if (role.id === roleId) {
        return {
          ...role,
          permissions: role.permissions.map(perm => {
            if (perm.id === permissionId) {
              return { ...perm, enabled: !perm.enabled };
            }
            return perm;
          }),
        };
      }
      return role;
    }));

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSaveRole = () => {
    Alert.alert('Sucesso', 'Permissões salvas com sucesso!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const currentRole = roles.find(r => r.id === selectedRole);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Permissões de Usuário</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seletor de Role */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Selecione uma Função</Text>
            <View className="gap-2">
              {roles.map(role => (
                <Pressable
                  key={role.id}
                  onPress={() => setSelectedRole(role.id)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className={`rounded-lg p-4 border-2 ${
                    selectedRole === role.id
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text className={`font-bold text-base ${
                    selectedRole === role.id ? 'text-white' : 'text-foreground'
                  }`}>
                    {role.name}
                  </Text>
                  <Text className={`text-sm mt-1 ${
                    selectedRole === role.id ? 'text-blue-100' : 'text-muted'
                  }`}>
                    {role.description}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Permissões */}
          {currentRole && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Permissões</Text>
              <View className="gap-2">
                {currentRole.permissions.map(permission => (
                  <View
                    key={permission.id}
                    className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between"
                  >
                    <View className="flex-1">
                      <Text className="font-semibold text-foreground">{permission.name}</Text>
                      <Text className="text-xs text-muted mt-1">{permission.description}</Text>
                    </View>
                    <Switch
                      value={permission.enabled}
                      onValueChange={() => handleTogglePermission(currentRole.id, permission.id)}
                      trackColor={{ false: '#ccc', true: colors.primary }}
                    />
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Resumo */}
          {currentRole && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-2">
              <Text className="font-bold text-foreground">Resumo de Permissões</Text>
              <Text className="text-sm text-muted">
                {currentRole.permissions.filter(p => p.enabled).length} de {currentRole.permissions.length} permissões ativadas
              </Text>
            </View>
          )}

          {/* Botão Salvar */}
          <Pressable
            onPress={handleSaveRole}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className="bg-primary rounded-lg py-3 mt-4"
          >
            <Text className="text-white font-semibold text-center">Salvar Permissões</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
