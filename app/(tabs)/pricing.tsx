import { ScrollView, View, Text, TextInput, Pressable, Alert, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

export default function PricingScreen() {
  const colors = useColors();
  const { state } = useBusiness();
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

  // Cálculo de Preço de Venda Mínimo (sem lucro, apenas cobrindo custos)
  const calculateMinimumPrice = () => {
    if (!costPrice) return null;
    const cost = parseFloat(costPrice);
    const fixedCost = parseFloat(fixedCosts) || 0;
    return cost + fixedCost;
  };

  // Cálculo de Preço Ideal (mínimo + margem de lucro)
  const calculateIdealPrice = () => {
    const minimumPrice = calculateMinimumPrice();
    if (!minimumPrice || !desiredMargin) return null;
    
    const margin = parseFloat(desiredMargin);
    const profitAmount = minimumPrice * (margin / 100);
    return minimumPrice + profitAmount;
  };

  const minimumPrice = calculateMinimumPrice();
  const idealPrice = calculateIdealPrice();
  
  const profitAmount = idealPrice && minimumPrice ? idealPrice - minimumPrice : 0;
  const maxDiscount = minimumPrice ? minimumPrice : 0; // Desconto máximo sem prejuízo

  const simulation = (() => {
    if (!simulationPrice || !minimumPrice) {
      return null;
    }

    const simPrice = parseFloat(simulationPrice);
    const cost = parseFloat(costPrice) || 0;
    const fixedCost = parseFloat(fixedCosts) || 0;
    const totalCost = cost + fixedCost;
    
    const simProfit = simPrice - totalCost;
    const simMargin = simPrice > 0 ? (simProfit / simPrice) * 100 : 0;
    const discountFromIdeal = idealPrice ? ((idealPrice - simPrice) / idealPrice) * 100 : 0;
    const hasProfit = simPrice >= minimumPrice;

    return {
      price: simPrice,
      profit: simProfit,
      margin: simMargin,
      discountFromIdeal,
      hasProfit,
    };
  })();

  const marginOptions = [10, 15, 20, 25, 30, 40, 50];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Formação de Preço</Text>
          <Text className="text-blue-100 text-sm mt-1">
            Preço Mínimo + Margem de Lucro
          </Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seção de Cálculo */}
          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">
              Calculadora de Preço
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
              <Text className="text-xs text-muted">Ex: aluguel, salário, utilidades divididos por produto</Text>
            </View>

            {/* Margem Desejada */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Margem de Lucro Desejada (%) *</Text>
              <TextInput
                placeholder="30"
                value={desiredMargin}
                onChangeText={setDesiredMargin}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Botões Rápidos de Margem */}
            <View className="gap-2">
              <Text className="text-xs text-muted">Margens Comuns:</Text>
              <View className="flex-row flex-wrap gap-2">
                {marginOptions.map((margin) => (
                  <Pressable
                    key={margin}
                    onPress={() => setDesiredMargin(margin.toString())}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className={`px-3 py-2 rounded-lg border ${
                      desiredMargin === margin.toString()
                        ? 'bg-reluiz-primary border-reluiz-primary'
                        : 'bg-surface border-border'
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
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Resultado do Cálculo */}
          {minimumPrice && idealPrice && (
            <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-3">
              <Text className="font-bold text-foreground text-lg">Resultado</Text>

              {/* Preço de Venda Mínimo */}
              <View className="bg-white rounded-lg p-3 border border-yellow-300">
                <Text className="text-xs text-muted mb-1">Preço de Venda Mínimo</Text>
                <View className="flex-row items-baseline justify-between">
                  <Text className="text-2xl font-bold text-yellow-600">
                    {formatCurrency(minimumPrice)}
                  </Text>
                  <Text className="text-xs text-muted">(sem lucro)</Text>
                </View>
                <Text className="text-xs text-muted mt-1">
                  ⚠️ Abaixo disso = prejuízo
                </Text>
              </View>

              {/* Preço Ideal */}
              <View className="bg-white rounded-lg p-3 border border-green-300">
                <Text className="text-xs text-muted mb-1">Preço Ideal de Venda</Text>
                <View className="flex-row items-baseline justify-between">
                  <Text className="text-2xl font-bold text-reluiz-success">
                    {formatCurrency(idealPrice)}
                  </Text>
                  <Text className="text-xs text-muted">({desiredMargin}% margem)</Text>
                </View>
              </View>

              {/* Margem de Lucro */}
              <View className="bg-white rounded-lg p-3 border border-blue-300">
                <Text className="text-xs text-muted mb-1">Lucro por Unidade</Text>
                <View className="flex-row items-baseline justify-between">
                  <Text className="text-2xl font-bold text-reluiz-primary">
                    {formatCurrency(profitAmount)}
                  </Text>
                  <Text className="text-xs text-muted">({desiredMargin}% do preço)</Text>
                </View>
              </View>

              {/* Desconto Máximo */}
              <View className="bg-red-50 rounded-lg p-3 border border-red-200">
                <Text className="text-xs text-muted mb-1">Desconto Máximo Permitido</Text>
                <View className="flex-row items-baseline justify-between">
                  <Text className="text-lg font-bold text-red-600">
                    {formatCurrency(maxDiscount)}
                  </Text>
                  <Text className="text-xs text-muted">até aqui sem prejuízo</Text>
                </View>
              </View>
            </View>
          )}

          {/* Simulador de Preço */}
          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">
              Simulador de Preço
            </Text>
            <Text className="text-sm text-muted">
              Teste diferentes preços e veja o impacto no lucro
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
              <View className={`rounded-lg p-4 border ${
                simulation.hasProfit
                  ? 'bg-green-50 border-green-300'
                  : 'bg-red-50 border-red-300'
              }`}>
                <View className="gap-3">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Preço Simulado:</Text>
                    <Text className="font-bold text-foreground">
                      {formatCurrency(simulation.price)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Lucro:</Text>
                    <Text className={`font-bold ${
                      simulation.profit >= 0 ? 'text-reluiz-success' : 'text-reluiz-error'
                    }`}>
                      {formatCurrency(simulation.profit)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Margem:</Text>
                    <Text className={`font-bold ${
                      simulation.margin >= 0 ? 'text-reluiz-success' : 'text-reluiz-error'
                    }`}>
                      {simulation.margin.toFixed(1)}%
                    </Text>
                  </View>

                  {idealPrice && (
                    <View className="flex-row justify-between pt-2 border-t border-gray-300">
                      <Text className="text-sm text-foreground">Desconto do Ideal:</Text>
                      <Text className="font-bold text-muted">
                        {simulation.discountFromIdeal > 0 
                          ? `-${simulation.discountFromIdeal.toFixed(1)}%`
                          : `+${Math.abs(simulation.discountFromIdeal).toFixed(1)}%`
                        }
                      </Text>
                    </View>
                  )}

                  {!simulation.hasProfit && (
                    <View className="bg-red-100 rounded p-2 mt-2">
                      <Text className="text-xs text-red-700 font-semibold">
                        ⚠️ ATENÇÃO: Preço abaixo do mínimo! Você terá prejuízo.
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>

          {/* Dicas */}
          <View className="bg-amber-50 rounded-lg p-4 border border-amber-200 gap-2">
            <Text className="font-bold text-foreground">💡 Dicas Importantes</Text>
            <Text className="text-xs text-foreground leading-relaxed">
              • <Text className="font-semibold">Preço Mínimo</Text>: Nunca venda abaixo disso, senão terá prejuízo
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              • <Text className="font-semibold">Margem de Lucro</Text>: É o quanto você ganha de lucro em cada venda
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              • <Text className="font-semibold">Desconto Máximo</Text>: Você pode descontar até o preço mínimo sem ter prejuízo
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              • <Text className="font-semibold">Simulador</Text>: Use para testar diferentes preços e ver o impacto
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
