import { ScrollView, View, Text, Pressable, ActivityIndicator, TextInput, Modal, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useProductGoals } from '@/hooks/use-product-goals';
import { useColors } from '@/hooks/use-colors';
import { useEffect, useState, useMemo } from 'react';

export default function ProductGoalsScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const { goals, loadGoals, addGoal, deleteGoal, getGoalProgress } = useProductGoals();
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [targetQuantity, setTargetQuantity] = useState('');
  const [targetRevenue, setTargetRevenue] = useState('');
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    loadGoals().then(() => setIsLoading(false));
  }, [loadGoals]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleAddGoal = async () => {
    if (!selectedProduct || !targetQuantity || !targetRevenue) {
      alert('Preencha todos os campos');
      return;
    }

    const product = state.products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const now = new Date();
    let endDate = new Date();

    switch (period) {
      case 'week':
        endDate.setDate(now.getDate() + 7);
        break;
      case 'month':
        endDate.setMonth(now.getMonth() + 1);
        break;
      case 'quarter':
        endDate.setMonth(now.getMonth() + 3);
        break;
      case 'year':
        endDate.setFullYear(now.getFullYear() + 1);
        break;
    }

    await addGoal({
      productId: selectedProduct,
      productName: product.name,
      targetQuantity: parseInt(targetQuantity),
      targetRevenue: parseFloat(targetRevenue),
      period,
      startDate: now,
      endDate,
      currentQuantity: 0,
      currentRevenue: 0,
    });

    setSelectedProduct('');
    setTargetQuantity('');
    setTargetRevenue('');
    setPeriod('month');
    setShowModal(false);
  };

  const periodLabels = {
    week: 'Semanal',
    month: 'Mensal',
    quarter: 'Trimestral',
    year: 'Anual',
  };

  const achievedGoals = useMemo(
    () => goals.filter((g) => {
      const progress = getGoalProgress(g.productId);
      return progress?.isAchieved;
    }),
    [goals, getGoalProgress]
  );

  const activeGoals = useMemo(
    () => goals.filter((g) => {
      const progress = getGoalProgress(g.productId);
      return !progress?.isAchieved;
    }),
    [goals, getGoalProgress]
  );

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/financial" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Metas de Vendas</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Acompanhe metas por produto
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Botão Adicionar Meta */}
          <Pressable
            onPress={() => setShowModal(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <View className="bg-reluiz-primary rounded-lg p-4 flex-row items-center justify-center gap-2">
              <Text className="text-white font-bold text-base">+ Adicionar Meta</Text>
            </View>
          </Pressable>

          {/* Resumo */}
          {goals.length > 0 && (
            <View className="flex-row gap-2">
              <View className="flex-1 bg-blue-50 border border-blue-300 rounded-lg p-3">
                <Text className="text-xs text-muted">Metas Ativas</Text>
                <Text className="text-2xl font-bold text-reluiz-primary mt-1">
                  {activeGoals.length}
                </Text>
              </View>
              <View className="flex-1 bg-green-50 border border-green-300 rounded-lg p-3">
                <Text className="text-xs text-muted">Atingidas</Text>
                <Text className="text-2xl font-bold text-reluiz-success mt-1">
                  {achievedGoals.length}
                </Text>
              </View>
            </View>
          )}

          {/* Metas Ativas */}
          {activeGoals.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Metas em Andamento</Text>

              <FlatList
                data={activeGoals}
                keyExtractor={(item) => item.productId}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const progress = getGoalProgress(item.productId);
                  return (
                    <View className="bg-surface border border-border rounded-lg p-4 mb-3 gap-3">
                      <View className="flex-row justify-between items-start">
                        <View className="flex-1">
                          <Text className="text-base font-bold text-foreground">
                            {item.productName}
                          </Text>
                          <Text className="text-xs text-muted mt-1">
                            {periodLabels[item.period]} • {progress?.daysRemaining} dias restantes
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => deleteGoal(item.productId)}
                          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                        >
                          <Text className="text-lg">🗑️</Text>
                        </Pressable>
                      </View>

                      {/* Progresso de Quantidade */}
                      <View className="gap-1">
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-muted">Meta de Quantidade</Text>
                          <Text className="text-xs font-bold text-foreground">
                            {item.currentQuantity}/{item.targetQuantity} un.
                          </Text>
                        </View>
                        <View className="bg-gray-200 rounded-full h-2 overflow-hidden">
                          <View
                            className="bg-reluiz-primary h-full"
                            style={{
                              width: `${progress?.quantityProgress || 0}%`,
                            }}
                          />
                        </View>
                        <Text className="text-xs text-muted mt-1">
                          {(progress?.quantityProgress || 0).toFixed(0)}% concluído
                        </Text>
                      </View>

                      {/* Progresso de Receita */}
                      <View className="gap-1">
                        <View className="flex-row justify-between">
                          <Text className="text-xs text-muted">Meta de Receita</Text>
                          <Text className="text-xs font-bold text-foreground">
                            {formatCurrency(item.currentRevenue)}/{formatCurrency(item.targetRevenue)}
                          </Text>
                        </View>
                        <View className="bg-gray-200 rounded-full h-2 overflow-hidden">
                          <View
                            className="bg-reluiz-success h-full"
                            style={{
                              width: `${progress?.revenueProgress || 0}%`,
                            }}
                          />
                        </View>
                        <Text className="text-xs text-muted mt-1">
                          {(progress?.revenueProgress || 0).toFixed(0)}% concluído
                        </Text>
                      </View>
                    </View>
                  );
                }}
              />
            </View>
          )}

          {/* Metas Atingidas */}
          {achievedGoals.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">✅ Metas Atingidas</Text>

              <FlatList
                data={achievedGoals}
                keyExtractor={(item) => item.productId}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-green-50 border border-green-300 rounded-lg p-3 mb-2 flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-foreground">
                        {item.productName}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {item.currentQuantity} un. • {formatCurrency(item.currentRevenue)}
                      </Text>
                    </View>
                    <Text className="text-2xl">🎉</Text>
                  </View>
                )}
              />
            </View>
          )}

          {goals.length === 0 && (
            <View className="items-center justify-center gap-3 py-12">
              <Text className="text-3xl">🎯</Text>
              <Text className="text-lg font-bold text-foreground">Sem Metas</Text>
              <Text className="text-sm text-muted text-center">
                Crie metas para acompanhar o desempenho de cada produto
              </Text>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>

      {/* Modal Adicionar Meta */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-2xl p-6 gap-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-foreground">Nova Meta</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl">✕</Text>
              </Pressable>
            </View>

            {/* Seleção de Produto */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Produto *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="gap-2"
              >
                {state.products.map((product) => (
                  <Pressable
                    key={product.id}
                    onPress={() => setSelectedProduct(product.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View
                      className={`px-4 py-2 rounded-lg border ${
                        selectedProduct === product.id
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold ${
                          selectedProduct === product.id
                            ? 'text-white'
                            : 'text-foreground'
                        }`}
                      >
                        {product.name}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Meta de Quantidade */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Meta de Quantidade (un.) *</Text>
              <TextInput
                placeholder="100"
                value={targetQuantity}
                onChangeText={setTargetQuantity}
                keyboardType="number-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Meta de Receita */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Meta de Receita (R$) *</Text>
              <TextInput
                placeholder="5000.00"
                value={targetRevenue}
                onChangeText={setTargetRevenue}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Período */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Período *</Text>
              <View className="flex-row gap-2">
                {(['week', 'month', 'quarter', 'year'] as const).map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => setPeriod(p)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View
                      className={`flex-1 px-3 py-2 rounded-lg border ${
                        period === p
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold text-center ${
                          period === p ? 'text-white' : 'text-foreground'
                        }`}
                      >
                        {periodLabels[p]}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Botões */}
            <View className="flex-row gap-2 mt-4">
              <Pressable
                onPress={() => setShowModal(false)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="flex-1"
              >
                <View className="bg-surface border border-border rounded-lg p-3">
                  <Text className="text-foreground font-bold text-center">Cancelar</Text>
                </View>
              </Pressable>
              <Pressable
                onPress={handleAddGoal}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="flex-1"
              >
                <View className="bg-reluiz-primary rounded-lg p-3">
                  <Text className="text-white font-bold text-center">Criar Meta</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
