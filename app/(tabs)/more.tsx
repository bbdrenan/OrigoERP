import { ScrollView, View, Text, Pressable, Alert, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { BackButton } from '@/components/back-button';
import { useThemeContext } from '@/lib/theme-provider';
import { useCloudBackup } from '@/hooks/use-cloud-backup';
import { useBusiness } from '@/lib/business-context';
import { useState, useEffect } from 'react';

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

  const menuItems = [
    {
      id: 'settings',
      title: 'Configurações',
      description: 'Personalizar app, tema e preferências',
      icon: '⚙️',
      onPress: () => Alert.alert('Em breve', 'Seção de configurações em desenvolvimento'),
    },
  ];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Mais</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Recursos adicionais do ReLuiz Business
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-3">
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

          {menuItems.map((item) => (
            <Pressable
              key={item.id}
              onPress={item.onPress}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-4">
                <Text className="text-3xl">{item.icon}</Text>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {item.title}
                  </Text>
                  <Text className="text-sm text-muted mt-1">
                    {item.description}
                  </Text>
                </View>
                <Text className="text-2xl text-muted">›</Text>
              </View>
            </Pressable>
          ))}

          {/* Seção de Informações */}
          <View className="mt-8 gap-4">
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
                    Recursos Principais
                  </Text>
                  <Text className="text-sm text-foreground mt-1">
                    • 📦 Controle de estoque inteligente{' \n'}
                    • 🛒 Venda rápida com cálculo automático{' \n'}
                    • 📊 Indicadores financeiros em tempo real{' \n'}
                    • 💰 Formação de preço com margem de lucro{' \n'}
                    • 🎯 Modo Consultor com recomendações{' \n'}
                    • 📈 Relatórios e insights automáticos
                  </Text>
                </View>
              </View>
            </View>

            <View className="bg-purple-50 rounded-lg p-4 border border-purple-200 gap-3">
              <View className="flex-row items-start gap-3">
                <Text className="text-2xl">💡</Text>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">
                    Modo Consultor
                  </Text>
                  <Text className="text-sm text-foreground mt-1">
                    O app analisa seus dados e oferece recomendações personalizadas para otimizar seu negócio.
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
