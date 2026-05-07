import { ScrollView, View, Text, Pressable, Switch, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useThemeContext } from '@/lib/theme-provider';
import { useCloudBackup } from '@/hooks/use-cloud-backup';
import { useBusiness } from '@/lib/business-context';
import { useState, useEffect } from 'react';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function MoreScreen() {
  const router = useRouter();
  const colors = useColors();
  const { colorScheme, setColorScheme } = useThemeContext();
  const { state } = useBusiness();
  const { createBackup, getLastBackupTime } = useCloudBackup();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');
  const [lastBackupTime, setLastBackupTime] = useState<string>('Nunca');

  useEffect(() => {
    loadLastBackupTime();
  }, []);

  const loadLastBackupTime = async () => {
    const lastBackup = await getLastBackupTime();
    if (lastBackup) {
      const formattedTime = lastBackup.toLocaleString('pt-BR');
      setLastBackupTime(formattedTime);
    }
  };

  const handleThemeToggle = (value: boolean) => {
    setIsDarkMode(value);
    setColorScheme(value ? 'dark' : 'light');
  };

  const handleBackupNow = async () => {
    const success = await createBackup(state);
    if (success) {
      await loadLastBackupTime();
      Alert.alert('Sucesso', 'Backup criado com sucesso!');
    } else {
      Alert.alert('Erro', 'Falha ao criar backup');
    }
  };

  const moreOptions = [
    {
      id: 'settings',
      title: 'Configurações',
      description: 'Personalize seu ReLuiz Business',
      icon: 'gear',
      color: '#6366F1',
      route: '/(tabs)/more/settings',
    },
    {
      id: 'reports',
      title: 'Relatórios',
      description: 'Visualize relatórios de vendas, estoque e financeiro',
      icon: 'chart.bar.fill',
      color: '#3B82F6',
      route: '/(tabs)/more/reports',
    },
    {
      id: 'sync',
      title: 'Sincronização',
      description: 'Sincronize dados com a nuvem',
      icon: 'arrow.2.squarepath',
      color: '#10B981',
      route: '/(tabs)/more/sync',
    },
    {
      id: 'permissions',
      title: 'Permissões',
      description: 'Gerencie permissões de usuários',
      icon: 'lock.fill',
      color: '#F59E0B',
      route: '/(tabs)/more/permissions',
    },
    {
      id: 'audit',
      title: 'Auditoria',
      description: 'Histórico de alterações e ações',
      icon: 'list.bullet.clipboard.fill',
      color: '#EF4444',
      route: '/(tabs)/more/audit',
    },
    {
      id: 'nfe',
      title: 'NF-e',
      description: 'Emissão de Notas Fiscais Eletrônicas',
      icon: 'doc.fill',
      color: '#8B5CF6',
      route: '/(tabs)/more/nfe',
    },
    {
      id: 'help',
      title: 'Ajuda',
      description: 'Tutoriais, FAQ e suporte',
      icon: 'questionmark.circle.fill',
      color: '#06B6D4',
      route: '/(tabs)/more/help',
    },
    {
      id: 'pricing',
      title: 'Planos e Preços',
      description: 'Escolha o plano ideal para seu negócio',
      icon: 'creditcard.fill',
      color: '#EC4899',
      route: '/(tabs)/pricing',
    },
  ];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Mais</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Recursos adicionais do ReLuiz Business
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          {/* Dark Mode Toggle */}
          <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-base font-semibold text-foreground">Modo Escuro</Text>
              <Text className="text-sm text-muted mt-1">Alternar entre tema claro e escuro</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={handleThemeToggle}
              trackColor={{ false: '#ccc', true: colors.primary }}
              thumbColor={isDarkMode ? colors.primary : '#f4f3f4'}
            />
          </View>

          {/* Backup Automático */}
          <View className="bg-surface border border-border rounded-lg p-4">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">Backup Automático</Text>
                <Text className="text-xs text-muted mt-1">Último backup: {lastBackupTime}</Text>
              </View>
            </View>
            <Pressable
              onPress={handleBackupNow}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-reluiz-primary rounded-lg py-2 mt-2"
            >
              <Text className="text-white font-semibold text-center">Fazer Backup Agora</Text>
            </Pressable>
          </View>

          {/* Menu de Opções */}
          <View className="mt-2 gap-3">
            <Text className="text-lg font-bold text-foreground">Recursos</Text>
            {moreOptions.map((option) => (
              <Pressable
                key={option.id}
                onPress={() => router.push(option.route as any)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <View className="bg-surface border border-border rounded-2xl p-4 flex-row items-center gap-4">
                  <View
                    className="w-12 h-12 rounded-lg items-center justify-center"
                    style={{ backgroundColor: option.color + '20' }}
                  >
                    <IconSymbol size={24} name={option.icon as any} color={option.color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">
                      {option.title}
                    </Text>
                    <Text className="text-xs text-muted mt-1">
                      {option.description}
                    </Text>
                  </View>
                  <Text className="text-2xl text-muted">›</Text>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Seção de Informações */}
          <View className="mt-6 gap-4">
            <Text className="text-lg font-bold text-foreground">
              Sobre o ReLuiz Business
            </Text>

            <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-3">
              <View className="flex-row items-start gap-3">
                <Text className="text-2xl">🎯</Text>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">
                    Seu Consultor Digital
                  </Text>
                  <Text className="text-sm text-foreground mt-1">
                    ReLuiz Business transforma dados em decisões estratégicas para seu negócio crescer.
                  </Text>
                </View>
              </View>
            </View>

            <View className="bg-green-50 rounded-lg p-4 border border-green-200 gap-3">
              <View className="flex-row items-start gap-3">
                <Text className="text-2xl">✨</Text>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">
                    Versão 1.0.0
                  </Text>
                  <Text className="text-sm text-foreground mt-1">
                    Desenvolvido com ❤️ para empreendedores
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
