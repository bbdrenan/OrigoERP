import { ScrollView, View, Text, TextInput, Pressable, Alert, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

export default function PricingScreen() {
  const colors = useColors();
  const { state } = useBusiness();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [costPrice, setCostPrice] = useState('');
  const [fixedCosts, setFixedCosts] = useState('');
  const [desiredMargin, setDesiredMargin] = useState('30');
  const [simulationPrice, setSimulationPrice] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const calculateIdealPrice = () => {
    if (!costPrice || !desiredMargin) {
      Alert.alert('Erro', 'Preencha custo e margem desejada');
      return;
    }

    const cost = parseFloat(costPrice);
    const margin = parseFloat(desiredMargin);
    const fixedCost = parseFloat(fixedCosts) || 0;

    // Fórmula: Preço = (Custo + Custos Fixos) / (1 - Margem%)
    const idealPrice = (cost + fixedCost) / (1 - margin / 100);

    return idealPrice;
  };

  const idealPrice = calculateIdealPrice();
  const profit = idealPrice ? idealPrice - parseFloat(costPrice) - (parseFloat(fixedCosts) || 0) : 0;
  const profitMargin = idealPrice && parseFloat(costPrice) > 0 
    ? ((idealPrice - parseFloat(costPrice)) / idealPrice) * 100 
    : 0;

  const handleSimulation = () => {
    if (!simulationPrice) {
      Alert.alert('Erro', 'Digite um preço para simular');
      return;
    }

    const simPrice = parseFloat(simulationPrice);
    const cost = parseFloat(costPrice) || 0;
    const simProfit = simPrice - cost;
    const simMargin = simPrice > 0 ? (simProfit / simPrice) * 100 : 0;

    return {
      price: simPrice,
      profit: simProfit,
      margin: simMargin,
    };
  };

  const simulation = handleSimulation();

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Formação de Preço</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Calcule o preço ideal para seus produtos
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seção de Cálculo */}
          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">
              Calculadora de Preço Ideal
            </Text>

            {/* Custo */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Custo do Produto (R$) *</Text>
              <TextInput
                placeholder="0.00"
                value={costPrice}
                onChangeText={setCostPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Custos Fixos */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Custos Fixos Rateados (R$)</Text>
              <TextInput
                placeholder="0.00"
                value={fixedCosts}
                onChangeText={setFixedCosts}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
              <Text className="text-xs text-muted">
                Aluguel, salários, etc. dividido pela quantidade de produtos
              </Text>
            </View>

            {/* Margem Desejada */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Margem Desejada (%) *
              </Text>
              <View className="flex-row items-center gap-2">
                <TextInput
                  placeholder="30"
                  value={desiredMargin}
                  onChangeText={setDesiredMargin}
                  keyboardType="decimal-pad"
                  className="flex-1 bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
                <Text className="text-foreground font-semibold">%</Text>
              </View>
              <View className="flex-row gap-2 mt-2">
                {[15, 20, 25, 30, 40, 50].map((margin) => (
                  <Pressable
                    key={margin}
                    onPress={() => setDesiredMargin(margin.toString())}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View
                      className={`px-3 py-1 rounded ${
                        desiredMargin === margin.toString()
                          ? 'bg-reluiz-primary'
                          : 'bg-surface border border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          desiredMargin === margin.toString()
                            ? 'text-white'
                            : 'text-foreground'
                        }`}
                      >
                        {margin}%
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Resultado do Cálculo */}
          {idealPrice && (
            <View className="gap-3 bg-green-50 rounded-lg p-4 border border-green-200">
              <Text className="font-bold text-foreground text-lg">
                Preço Ideal Calculado
              </Text>

              <View className="flex-row justify-between items-center pb-3 border-b border-green-200">
                <Text className="text-sm text-foreground">Preço de Venda</Text>
                <Text className="text-2xl font-bold text-reluiz-success">
                  {formatCurrency(idealPrice)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center pb-3 border-b border-green-200">
                <Text className="text-sm text-foreground">Lucro por Unidade</Text>
                <Text className="text-lg font-bold text-reluiz-success">
                  {formatCurrency(profit)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-foreground">Margem Efetiva</Text>
                <Text className="text-lg font-bold text-reluiz-success">
                  {profitMargin.toFixed(1)}%
                </Text>
              </View>
            </View>
          )}

          {/* Simulador de Preço */}
          <View className="gap-4 border-t border-border pt-6">
            <Text className="text-lg font-bold text-foreground">
              Simulador de Preço
            </Text>
            <Text className="text-xs text-muted">
              Veja o impacto de aumentar ou diminuir o preço
            </Text>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Simular Preço (R$)
              </Text>
              <TextInput
                placeholder={idealPrice ? idealPrice.toFixed(2) : '0.00'}
                value={simulationPrice}
                onChangeText={setSimulationPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {simulation && (
              <View className="bg-surface border border-border rounded-lg p-4 gap-3">
                <View className="flex-row justify-between items-center pb-2 border-b border-border">
                  <Text className="text-sm text-foreground">Preço Simulado</Text>
                  <Text className="font-bold text-foreground">
                    {formatCurrency(simulation.price)}
                  </Text>
                </View>

                <View className="flex-row justify-between items-center pb-2 border-b border-border">
                  <Text className="text-sm text-foreground">Lucro por Unidade</Text>
                  <Text
                    className={`font-bold ${
                      simulation.profit >= 0 ? 'text-reluiz-success' : 'text-reluiz-error'
                    }`}
                  >
                    {formatCurrency(simulation.profit)}
                  </Text>
                </View>

                <View className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground">Margem</Text>
                  <Text
                    className={`font-bold ${
                      simulation.margin >= 0 ? 'text-reluiz-success' : 'text-reluiz-error'
                    }`}
                  >
                    {simulation.margin.toFixed(1)}%
                  </Text>
                </View>

                {idealPrice && (
                  <View className="mt-3 pt-3 border-t border-border">
                    <Text className="text-xs text-muted">
                      {simulation.price > idealPrice
                        ? `✓ Preço ${((((simulation.price - idealPrice) / idealPrice) * 100).toFixed(1))}% acima do ideal`
                        : simulation.price < idealPrice
                        ? `✗ Preço ${((((idealPrice - simulation.price) / idealPrice) * 100).toFixed(1))}% abaixo do ideal`
                        : '= Preço igual ao ideal'}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Dicas */}
          <View className="gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="font-semibold text-foreground">💡 Dicas de Precificação</Text>
            <View className="gap-2">
              <Text className="text-sm text-foreground">
                • Margem de 30-40% é ideal para varejo
              </Text>
              <Text className="text-sm text-foreground">
                • Considere custos fixos para maior precisão
              </Text>
              <Text className="text-sm text-foreground">
                • Revise preços mensalmente conforme custos mudam
              </Text>
              <Text className="text-sm text-foreground">
                • Produtos com baixa margem podem não ser lucrativos
              </Text>
            </View>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
