import { ScrollView, View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function BusinessScreen() {
  const colors = useColors();
  const router = useRouter();

  const businessOptions = [
    {
      id: 'dre',
      title: 'DRE',
      description: 'Demonstração de Resultado do Exercício',
      icon: 'chart.bar.fill',
      color: '#3B82F6',
      action: () => router.push('/(tabs)/business/dre'),
    },
    {
      id: 'pricing',
      title: 'Simulador de Preço',
      description: 'Custo → Markup → Preço → Margem',
      icon: 'tag.fill',
      color: '#F59E0B',
      action: () => router.push('/(tabs)/business/pricing'),
    },
    {
      id: 'goals',
      title: 'Simulador de Meta',
      description: 'Planeje seu crescimento e projete lucros',
      icon: 'target',
      color: '#10B981',
      action: () => router.push('/(tabs)/business/goals'),
    },
    {
      id: 'expenses',
      title: 'Custo Fixo',
      description: 'Gerencie custos e despesas fixas',
      icon: 'creditcard.fill',
      color: '#EF4444',
      action: () => router.push('/(tabs)/business/expenses'),
    },
  ];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Negócios</Text>
          <Text className="text-blue-100 text-sm mt-1">
            DRE, Custo, Despesa Fixa e Simulação de Preço
          </Text>
        </View>

        {/* Menu de Opções */}
        <View className="flex-1 px-4 py-6 gap-4">
          {businessOptions.map((option) => (
            <Pressable
              key={option.id}
              onPress={option.action}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface border border-border rounded-2xl p-4 flex-row items-center gap-4">
                <View
                  className="w-16 h-16 rounded-xl items-center justify-center"
                  style={{ backgroundColor: option.color + '20' }}
                >
                  <IconSymbol size={32} name={option.icon as any} color={option.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-bold text-foreground">
                    {option.title}
                  </Text>
                  <Text className="text-sm text-muted mt-1">
                    {option.description}
                  </Text>
                </View>
                <Text className="text-2xl text-muted">›</Text>
              </View>
            </Pressable>
          ))}

          {/* Dica */}
          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              💡 Dica
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Use a DRE para acompanhar seu desempenho, Simulador de Preço para calcular preços, Simulador de Meta para projetar crescimento, e Custo Fixo para gerenciar despesas.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
