import { ScrollView, View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function BusinessScreen() {
  const colors = useColors();
  const router = useRouter();

  const businessOptions = [
    {
      id: 'stock',
      title: 'Estoque',
      description: 'Gerenciar produtos e inventário',
      icon: 'box.fill',
      route: '/stock',
      color: '#3B82F6',
    },
    {
      id: 'sales',
      title: 'Vendas Rápidas',
      description: 'Registrar vendas e atualizar estoque',
      icon: 'cart.fill',
      route: '/sales',
      color: '#10B981',
    },
    {
      id: 'customers',
      title: 'Clientes',
      description: 'Perfil e histórico de compras',
      icon: 'person.fill',
      route: '/customers',
      color: '#8B5CF6',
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
            <Text className="text-white text-2xl font-bold">Negócio</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Gerencie estoque, vendas e clientes
            </Text>
          </View>
        </View>

        {/* Menu de Opções */}
        <View className="flex-1 px-4 py-6 gap-4">
          {businessOptions.map((option) => (
            <Pressable
              key={option.id}
              onPress={() => router.push(option.route as any)}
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
              Comece criando seus produtos no Estoque, depois registre vendas rápidas e acompanhe o histórico de seus clientes.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
