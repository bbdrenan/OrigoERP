import { ScrollView, View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function FinanceScreen() {
  const colors = useColors();
  const router = useRouter();

  const financeOptions = [
    {
      id: 'financial',
      title: 'DRE Simplificada',
      description: 'Receita, custos e lucro do mês',
      icon: 'chart.bar.fill',
      route: '/financial',
      color: '#06B6D4',
    },
    {
      id: 'cashflow',
      title: 'Fluxo de Caixa',
      description: 'Previsão de saldo para próximas semanas',
      icon: 'banknote',
      route: '/cashflow',
      color: '#F59E0B',
    },
    {
      id: 'expenses',
      title: 'Despesas Fixas',
      description: 'Gerenciar custos e despesas do negócio',
      icon: 'creditcard',
      route: '/expenses',
      color: '#EF4444',
    },
    {
      id: 'pricing',
      title: 'Formação de Preço',
      description: 'Calcule preço mínimo e margem de lucro',
      icon: 'tag.fill',
      route: '/pricing',
      color: '#8B5CF6',
    },
    {
      id: 'goals',
      title: 'Metas & Simulador',
      description: 'Defina metas e simule crescimento',
      icon: 'chart.bar.fill',
      route: '/goals',
      color: '#10B981',
    },
  ];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Financeiro</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Controle completo de finanças
            </Text>
          </View>
        </View>

        {/* Menu de Opções */}
        <View className="flex-1 px-4 py-6 gap-3">
          {financeOptions.map((option) => (
            <Pressable
              key={option.id}
              onPress={() => router.push(option.route as any)}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface border border-border rounded-2xl p-4 flex-row items-center gap-4">
                <View
                  className="w-14 h-14 rounded-xl items-center justify-center"
                  style={{ backgroundColor: option.color + '20' }}
                >
                  <IconSymbol size={28} name={option.icon as any} color={option.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-foreground">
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

          {/* Dica */}
          <View className="bg-green-50 rounded-lg p-4 border border-green-200 mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              💡 Comece por aqui
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              1. Registre suas despesas fixas
              2. Configure a formação de preço
              3. Acompanhe DRE e fluxo de caixa
              4. Defina metas de crescimento
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
