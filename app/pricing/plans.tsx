import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useThemeSelectorContext } from '@/lib/theme-selector-provider';
import { useThemeColors } from '@/hooks/use-theme-colors';
import { LinearGradient } from 'expo-linear-gradient';

export default function PlansScreen() {
  const colors = useColors();
  const themeColors = useThemeColors();
  const { currentTheme, setTheme } = useThemeSelectorContext();

  const handleUpgrade = async () => {
    try {
      await setTheme('premium');
      Alert.alert('Sucesso', 'Você foi atualizado para o plano Premium! 🎉');
    } catch (error) {
      Alert.alert('Erro', 'Falha ao atualizar plano');
    }
  };

  const features = {
    normal: [
      '✓ Dashboard básico',
      '✓ Até 100 produtos',
      '✓ Histórico de vendas (30 dias)',
      '✓ Backup manual',
      '✓ Suporte por email',
    ],
    premium: [
      '✓ Dashboard avançado com gráficos',
      '✓ Produtos ilimitados',
      '✓ Histórico de vendas (1 ano)',
      '✓ Backup automático diário',
      '✓ Notificações push em tempo real',
      '✓ Relatórios em PDF',
      '✓ Suporte prioritário',
      '✓ Tema Premium (Graffiti)',
    ],
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="mb-8">
          <Text className="text-3xl font-bold text-foreground mb-2">Planos Origo</Text>
          <Text className="text-sm text-muted">Escolha o plano perfeito para seu negócio</Text>
        </View>

        {/* Normal Plan */}
        <View className="mb-6 rounded-lg border border-border bg-surface p-6">
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <Text className="text-2xl font-bold text-foreground">Normal</Text>
              <Text className="text-sm text-muted">Gratuito</Text>
            </View>
            {currentTheme === 'normal' && (
              <View
                className="px-3 py-1 rounded-full"
                style={{ backgroundColor: themeColors.primary }}
              >
                <Text className="text-white text-xs font-bold">Ativo</Text>
              </View>
            )}
          </View>

          <View className="mb-6">
            {features.normal.map((feature, index) => (
              <Text key={index} className="text-sm text-foreground mb-2">
                {feature}
              </Text>
            ))}
          </View>

          {currentTheme !== 'normal' && (
            <TouchableOpacity
              onPress={() => setTheme('normal')}
              className="bg-border rounded-lg py-3 items-center"
            >
              <Text className="text-foreground font-semibold">Selecionar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Premium Plan */}
        <TouchableOpacity activeOpacity={0.9} onPress={() => {}}>
          <LinearGradient
            colors={['#FF006E', '#00D9FF', '#7C3AED']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-lg p-1 mb-6"
          >
            <View className="bg-background rounded-lg p-6">
              <View className="flex-row items-center justify-between mb-4">
                <View>
                  <Text className="text-2xl font-bold text-foreground">Premium</Text>
                  <Text className="text-sm text-muted">R$ 99/mês</Text>
                </View>
                {currentTheme === 'premium' && (
                  <View
                    className="px-3 py-1 rounded-full"
                    style={{ backgroundColor: '#FF006E' }}
                  >
                    <Text className="text-white text-xs font-bold">Ativo</Text>
                  </View>
                )}
              </View>

              <View className="mb-6">
                {features.premium.map((feature, index) => (
                  <Text key={index} className="text-sm text-foreground mb-2">
                    {feature}
                  </Text>
                ))}
              </View>

              <LinearGradient
                colors={['#FF006E', '#00D9FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="rounded-lg overflow-hidden"
              >
                <TouchableOpacity
                  onPress={handleUpgrade}
                  className="py-3 items-center"
                  disabled={currentTheme === 'premium'}
                >
                  <Text className="text-white font-bold">
                    {currentTheme === 'premium' ? 'Plano Atual' : 'Atualizar Agora'}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Info Section */}
        <View className="mt-8 p-4 bg-surface rounded-lg border border-border">
          <Text className="text-sm font-semibold text-foreground mb-2">ℹ️ Informações</Text>
          <Text className="text-xs text-muted mb-2">
            • Cancele a qualquer momento sem penalidades
          </Text>
          <Text className="text-xs text-muted mb-2">
            • Teste Premium por 7 dias gratuitamente
          </Text>
          <Text className="text-xs text-muted">
            • Suporte por email para ambos os planos
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
