import { ScrollView, View, Text, TextInput, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

export default function PricingScreen() {
  const colors = useColors();
  const [costPrice, setCostPrice] = useState('');
  const [markupPercent, setMarkupPercent] = useState('50');
  const [marginPercent, setMarginPercent] = useState('30');
  const [simulationPrice, setSimulationPrice] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Passo 1: Custo → Preço de Venda com Markup
  const calculateSalePrice = () => {
    if (!costPrice || !markupPercent) return null;
    const cost = parseFloat(costPrice);
    const markup = parseFloat(markupPercent);
    return cost + (cost * (markup / 100));
  };

  // Passo 2: Preço de Venda → Margem de Lucro
  const calculateMargin = () => {
    const salePrice = calculateSalePrice();
    if (!salePrice || !costPrice) return null;
    const cost = parseFloat(costPrice);
    const profit = salePrice - cost;
    return (profit / salePrice) * 100;
  };

  // Passo 3: Ajustar Preço para atingir Margem desejada
  const calculatePriceForMargin = () => {
    if (!costPrice || !marginPercent) return null;
    const cost = parseFloat(costPrice);
    const desiredMargin = parseFloat(marginPercent);
    // Preço = Custo / (1 - Margem%)
    return cost / (1 - (desiredMargin / 100));
  };

  const salePrice = calculateSalePrice();
  const currentMargin = calculateMargin();
  const priceForDesiredMargin = calculatePriceForMargin();

  const simulation = (() => {
    if (!simulationPrice || !costPrice) {
      return null;
    }

    const simPrice = parseFloat(simulationPrice);
    const cost = parseFloat(costPrice);
    const profit = simPrice - cost;
    const simMargin = simPrice > 0 ? (profit / simPrice) * 100 : 0;
    const simMarkup = cost > 0 ? ((simPrice - cost) / cost) * 100 : 0;
    const hasProfit = simPrice > cost;

    return {
      price: simPrice,
      profit,
      margin: simMargin,
      markup: simMarkup,
      hasProfit,
    };
  })();

  const markupOptions = [20, 30, 40, 50, 60, 75, 100];
  const marginOptions = [10, 15, 20, 25, 30, 40, 50];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/business" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Formação de Preço</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Custo → Markup → Preço → Margem
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seção 1: Entrada de Custo */}
          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">
              1️⃣ Custo do Produto
            </Text>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Custo Unitário (R$) *</Text>
              <TextInput
                placeholder="10.00"
                value={costPrice}
                onChangeText={setCostPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Seção 2: Markup */}
          {costPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                2️⃣ Aplicar Markup (%)
              </Text>
              <Text className="text-sm text-muted">
                Quanto você quer adicionar ao custo?
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Markup Desejado (%)</Text>
                <TextInput
                  placeholder="50"
                  value={markupPercent}
                  onChangeText={setMarkupPercent}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-xs text-muted">Markups Comuns:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {markupOptions.map((markup) => (
                    <Pressable
                      key={markup}
                      onPress={() => setMarkupPercent(markup.toString())}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className={`px-3 py-2 rounded-lg border ${
                        markupPercent === markup.toString()
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          markupPercent === markup.toString()
                            ? 'text-white'
                            : 'text-foreground'
                        }`}
                      >
                        +{markup}%
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Resultado do Markup */}
              {salePrice && (
                <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-3">
                  <View className="flex-row justify-between items-center">
                    <View>
                      <Text className="text-xs text-muted mb-1">Preço de Venda com Markup</Text>
                      <Text className="text-2xl font-bold text-reluiz-primary">
                        {formatCurrency(salePrice)}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-xs text-muted mb-1">Margem Resultante</Text>
                      <Text className={`text-xl font-bold ${currentMargin && currentMargin >= 20 ? 'text-reluiz-success' : 'text-yellow-600'}`}>
                        {currentMargin?.toFixed(1)}%
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Seção 3: Margem Desejada */}
          {costPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                3️⃣ Margem de Lucro Desejada
              </Text>
              <Text className="text-sm text-muted">
                Qual margem você quer garantir?
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Margem de Lucro (%)</Text>
                <TextInput
                  placeholder="30"
                  value={marginPercent}
                  onChangeText={setMarginPercent}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-xs text-muted">Margens Comuns:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {marginOptions.map((margin) => (
                    <Pressable
                      key={margin}
                      onPress={() => setMarginPercent(margin.toString())}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className={`px-3 py-2 rounded-lg border ${
                        marginPercent === margin.toString()
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          marginPercent === margin.toString()
                            ? 'text-white'
                            : 'text-foreground'
                        }`}
                      >
                        {margin}%
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Resultado da Margem */}
              {priceForDesiredMargin && (
                <View className="bg-green-50 rounded-lg p-4 border border-green-300 gap-3">
                  <View className="flex-row justify-between items-center">
                    <View>
                      <Text className="text-xs text-muted mb-1">Preço para {marginPercent}% Margem</Text>
                      <Text className="text-2xl font-bold text-reluiz-success">
                        {formatCurrency(priceForDesiredMargin)}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-xs text-muted mb-1">Lucro por Unidade</Text>
                      <Text className="text-lg font-bold text-reluiz-primary">
                        {formatCurrency(priceForDesiredMargin - parseFloat(costPrice))}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Seção 4: Simulador */}
          {costPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                4️⃣ Simulador de Preço
              </Text>
              <Text className="text-sm text-muted">
                Teste diferentes preços e veja o impacto
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Preço a Simular (R$)</Text>
                <TextInput
                  placeholder="0.00"
                  value={simulationPrice}
                  onChangeText={setSimulationPrice}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              {simulation && (
                <View className={`rounded-lg p-4 border gap-3 ${
                  simulation.hasProfit
                    ? 'bg-green-50 border-green-300'
                    : 'bg-red-50 border-red-300'
                }`}>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Preço Simulado:</Text>
                    <Text className="font-bold text-foreground">
                      {formatCurrency(simulation.price)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Lucro por Unidade:</Text>
                    <Text className={`font-bold ${simulation.hasProfit ? 'text-reluiz-success' : 'text-red-600'}`}>
                      {formatCurrency(simulation.profit)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Margem de Lucro:</Text>
                    <Text className={`font-bold ${simulation.margin >= 20 ? 'text-reluiz-success' : 'text-yellow-600'}`}>
                      {simulation.margin.toFixed(1)}%
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Markup Aplicado:</Text>
                    <Text className="font-bold text-foreground">
                      +{simulation.markup.toFixed(1)}%
                    </Text>
                  </View>

                  {!simulation.hasProfit && (
                    <Text className="text-xs text-red-600 mt-2">
                      ⚠️ Preço abaixo do custo = PREJUÍZO
                    </Text>
                  )}
                </View>
              )}
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
