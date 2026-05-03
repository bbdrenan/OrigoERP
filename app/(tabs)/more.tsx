import { ScrollView, View, Text, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';

export default function MoreScreen() {
  const router = useRouter();
  const colors = useColors();

  const menuItems = [
    {
      id: 'financial',
      title: 'Financeiro',
      description: 'DRE, indicadores e análise financeira',
      icon: '📊',
      onPress: () => router.push('/financial'),
    },
    {
      id: 'pricing',
      title: 'Formação de Preço',
      description: 'Calcule o preço ideal para seus produtos',
      icon: '💰',
      onPress: () => router.push('/pricing'),
    },
    {
      id: 'reports',
      title: 'Relatórios',
      description: 'Análises, insights e comparativos',
      icon: '📈',
      onPress: () => router.push('/reports'),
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

        <View className="flex-1 px-4 py-6 gap-3">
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
                    Recursos Principais
                  </Text>
                  <Text className="text-sm text-foreground mt-1">
                    • Controle completo de estoque{'\n'}
                    • Venda rápida com cálculo automático{'\n'}
                    • Indicadores financeiros em tempo real{'\n'}
                    • Formação de preço inteligente{'\n'}
                    • Relatórios e insights automáticos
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
