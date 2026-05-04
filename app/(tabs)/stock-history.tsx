import { ScrollView, View, Text, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useLocalSearchParams } from 'expo-router';
import { ChangeLogCard } from '@/components/changelog-card';

export default function ProductHistoryScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useBusiness();

  const product = state.products.find((p) => p.id === id);
  const productLogs = state.productChangeLogs
    .filter((log) => log.productId === id)
    .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/stock" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Histórico</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {product?.name || 'Produto'}
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6">
          {productLogs.length > 0 ? (
            <FlatList
              data={productLogs}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ChangeLogCard log={item} />}
              scrollEnabled={false}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-lg font-semibold text-foreground mb-2">
                Nenhuma alteração registrada
              </Text>
              <Text className="text-sm text-muted">
                Alterações de preço e estoque aparecerão aqui
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
