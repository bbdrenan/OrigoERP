import { ScrollView, View, Text, Pressable, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useState } from 'react';

type PermissionKey = 'vendas' | 'estoque' | 'clientes' | 'financeiro' | 'relatorios' | 'sincronizacao';

export default function PermissionsScreen() {
  const [permissions, setPermissions] = useState<Record<PermissionKey, boolean>>({
    vendas: true,
    estoque: true,
    clientes: true,
    financeiro: true,
    relatorios: true,
    sincronizacao: true,
  });

  const togglePermission = (key: PermissionKey) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const permissionsList: Array<{ key: PermissionKey; title: string; desc: string }> = [
    { key: 'vendas', title: 'Vendas', desc: 'Criar e editar vendas' },
    { key: 'estoque', title: 'Estoque', desc: 'Gerenciar produtos e insumos' },
    { key: 'clientes', title: 'Clientes', desc: 'Adicionar e editar clientes' },
    { key: 'financeiro', title: 'Financeiro', desc: 'Acessar dados financeiros' },
    { key: 'relatorios', title: 'Relatórios', desc: 'Visualizar relatórios' },
    { key: 'sincronizacao', title: 'Sincronização', desc: 'Sincronizar dados' },
  ];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Permissões</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Gerencie permissões de usuários
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-2">
            <Text className="text-sm font-semibold text-foreground">
              ℹ️ Usuário Atual
            </Text>
            <Text className="text-xs text-foreground">
              Você é o administrador e tem acesso a todos os recursos.
            </Text>
          </View>

          <Text className="text-lg font-bold text-foreground mt-2">
            Permissões do Administrador
          </Text>

          {permissionsList.map((perm) => (
            <View
              key={perm.key}
              className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between"
            >
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  {perm.title}
                </Text>
                <Text className="text-sm text-muted mt-1">
                  {perm.desc}
                </Text>
              </View>
              <Switch
                value={permissions[perm.key]}
                onValueChange={() => togglePermission(perm.key)}
                disabled={true}
                trackColor={{ false: '#ccc', true: '#10B981' }}
                thumbColor="#fff"
              />
            </View>
          ))}

          <View className="bg-yellow-50 rounded-lg p-4 border border-yellow-200 mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              ⚠️ Nota
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Como administrador, você tem acesso total. Para gerenciar permissões de outros usuários, adicione-os na seção de Usuários.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
