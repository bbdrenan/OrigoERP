import { ScrollView, View, Text, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

export default function PricingScreen() {
  const colors = useColors();
  const [costPrice, setCostPrice] = useState('');
  const [pricePercentage, setPricePercentage] = useState('30');
  const [marginPercentage, setMarginPercentage] = useState('20');
  const [discountPercent, setDiscountPercent] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Passo 1: Preço de Vendas = Custo / (100% - Porcentagem Desejada)
  const calculateSalesPrice = () => {
    if (!costPrice || !pricePercentage) return null;
    const cost = parseFloat(costPrice);
    const percentage = parseFloat(pricePercentage);
    
    // Validar se porcentagem é válida (não pode ser 100% ou mais)
    if (percentage >= 100) return null;
    
    return cost / ((100 - percentage) / 100);
  };

  // Passo 2: Preço Final = Preço de Vendas / (100% - Margem de Lucro Desejada)
  const calculateFinalPrice = () => {
    const salesPrice = calculateSalesPrice();
    if (!salesPrice || !marginPercentage) return null;
    const margin = parseFloat(marginPercentage);
    
    // Validar se margem é válida (não pode ser 100% ou mais)
    if (margin >= 100) return null;
    
    return salesPrice / ((100 - margin) / 100);
  };

  // Calcular lucro por unidade (Preço Final - Custo)
  const calculateProfit = () => {
    const finalPrice = calculateFinalPrice();
    if (!finalPrice || !costPrice) return null;
    return finalPrice - parseFloat(costPrice);
  };

  // Calcular margem real (Lucro / Preço Final)
  const calculateRealMargin = () => {
    const finalPrice = calculateFinalPrice();
    const profit = calculateProfit();
    if (!finalPrice || !profit) return null;
    return (profit / finalPrice) * 100;
  };

  // Simulador de Desconto
  const calculateDiscountImpact = () => {
    const finalPrice = calculateFinalPrice();
    if (!finalPrice || !costPrice || !discountPercent) return null;

    const cost = parseFloat(costPrice);
    const discount = parseFloat(discountPercent);
    
    // Validar desconto máximo (100% do preço final)
    if (discount > 100) return null;

    const discountAmount = finalPrice * (discount / 100);
    const priceAfterDiscount = finalPrice - discountAmount;
    const profit = priceAfterDiscount - cost;
    const profitMargin = priceAfterDiscount > 0 ? (profit / priceAfterDiscount) * 100 : 0;
    const hasProfit = priceAfterDiscount > cost;

    return {
      originalPrice: finalPrice,
      discountAmount,
      priceAfterDiscount,
      profit,
      profitMargin,
      hasProfit,
      discountPercent: discount,
    };
  };

  const salesPrice = calculateSalesPrice();
  const finalPrice = calculateFinalPrice();
  const profit = calculateProfit();
  const realMargin = calculateRealMargin();
  const discountImpact = calculateDiscountImpact();

  const pricePercentageOptions = [10, 15, 20, 25, 30, 35, 40, 50];
  const marginPercentageOptions = [10, 15, 20, 25, 30, 35, 40];
  const discountOptions = [5, 10, 15, 20, 25, 30];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/business" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Simulador de Preço</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Custo → Preço de Vendas → Preço Final → Desconto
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
                placeholder="5.00"
                value={costPrice}
                onChangeText={setCostPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Seção 2: Preço de Vendas */}
          {costPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                2️⃣ Preço de Vendas
              </Text>
              <Text className="text-sm text-muted">
                Fórmula: Preço de Vendas = Custo / (100% - Porcentagem)
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Porcentagem Desejada (%)</Text>
                <TextInput
                  placeholder="30"
                  value={pricePercentage}
                  onChangeText={setPricePercentage}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-xs text-muted">Porcentagens Comuns:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {pricePercentageOptions.map((percentage) => (
                    <Pressable
                      key={percentage}
                      onPress={() => setPricePercentage(percentage.toString())}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className={`px-3 py-2 rounded-lg border ${
                        pricePercentage === percentage.toString()
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          pricePercentage === percentage.toString()
                            ? 'text-white'
                            : 'text-foreground'
                        }`}
                      >
                        {percentage}%
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Resultado do Preço de Vendas */}
              {salesPrice && (
                <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-3">
                  <View className="flex-row justify-between items-center">
                    <View>
                      <Text className="text-xs text-muted mb-1">Preço de Vendas</Text>
                      <Text className="text-2xl font-bold text-reluiz-primary">
                        {formatCurrency(salesPrice)}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-xs text-muted mb-1">Lucro (sem margem)</Text>
                      <Text className="text-lg font-bold text-reluiz-success">
                        {formatCurrency(salesPrice - parseFloat(costPrice))}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Seção 3: Preço Final com Margem de Lucro */}
          {salesPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                3️⃣ Preço Final (com Margem de Lucro)
              </Text>
              <Text className="text-sm text-muted">
                Fórmula: Preço Final = Preço de Vendas / (100% - Margem)
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Margem de Lucro Desejada (%)</Text>
                <TextInput
                  placeholder="20"
                  value={marginPercentage}
                  onChangeText={setMarginPercentage}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-xs text-muted">Margens Comuns:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {marginPercentageOptions.map((margin) => (
                    <Pressable
                      key={margin}
                      onPress={() => setMarginPercentage(margin.toString())}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className={`px-3 py-2 rounded-lg border ${
                        marginPercentage === margin.toString()
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          marginPercentage === margin.toString()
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

              {/* Resultado do Preço Final */}
              {finalPrice && profit !== null && realMargin !== null && (
                <View className="bg-green-50 rounded-lg p-4 border border-green-300 gap-3">
                  <View className="flex-row justify-between items-center mb-3">
                    <View>
                      <Text className="text-xs text-muted mb-1">Preço Final</Text>
                      <Text className="text-2xl font-bold text-reluiz-success">
                        {formatCurrency(finalPrice)}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-xs text-muted mb-1">Lucro por Unidade</Text>
                      <Text className="text-lg font-bold text-reluiz-primary">
                        {formatCurrency(profit)}
                      </Text>
                    </View>
                  </View>

                  <View className="border-t border-green-300 pt-3">
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-foreground">Margem Real:</Text>
                      <Text className={`font-bold ${realMargin >= 20 ? 'text-reluiz-success' : 'text-yellow-600'}`}>
                        {realMargin.toFixed(2)}%
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Seção 4: Simulador de Desconto */}
          {finalPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                4️⃣ Simulador de Desconto
              </Text>
              <Text className="text-sm text-muted">
                Veja o impacto de descontos no seu preço final
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Desconto (%) - Máximo 100%</Text>
                <TextInput
                  placeholder="10"
                  value={discountPercent}
                  onChangeText={setDiscountPercent}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-xs text-muted">Descontos Comuns:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {discountOptions.map((discount) => (
                    <Pressable
                      key={discount}
                      onPress={() => setDiscountPercent(discount.toString())}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className={`px-3 py-2 rounded-lg border ${
                        discountPercent === discount.toString()
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          discountPercent === discount.toString()
                            ? 'text-white'
                            : 'text-foreground'
                        }`}
                      >
                        -{discount}%
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {discountImpact && (
                <View className={`rounded-lg p-4 border gap-3 ${
                  discountImpact.hasProfit
                    ? 'bg-green-50 border-green-300'
                    : 'bg-red-50 border-red-300'
                }`}>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Preço Original:</Text>
                    <Text className="font-bold text-foreground">
                      {formatCurrency(discountImpact.originalPrice)}
                    </Text>
                  </View>

                  <View className="flex-row justify-between">
                    <Text className="text-sm text-foreground">Valor do Desconto:</Text>
                    <Text className="font-bold text-red-600">
                      -{formatCurrency(discountImpact.discountAmount)}
                    </Text>
                  </View>

                  <View className="border-t border-gray-300 pt-3 mt-2">
                    <View className="flex-row justify-between mb-3">
                      <Text className="text-sm font-semibold text-foreground">Preço com Desconto:</Text>
                      <Text className="font-bold text-lg text-foreground">
                        {formatCurrency(discountImpact.priceAfterDiscount)}
                      </Text>
                    </View>

                    <View className="flex-row justify-between mb-3">
                      <Text className="text-sm text-foreground">Lucro por Unidade:</Text>
                      <Text className={`font-bold ${discountImpact.hasProfit ? 'text-reluiz-success' : 'text-red-600'}`}>
                        {formatCurrency(discountImpact.profit)}
                      </Text>
                    </View>

                    <View className="flex-row justify-between">
                      <Text className="text-sm text-foreground">Margem de Lucro:</Text>
                      <Text className={`font-bold ${discountImpact.profitMargin >= 20 ? 'text-reluiz-success' : discountImpact.hasProfit ? 'text-yellow-600' : 'text-red-600'}`}>
                        {discountImpact.profitMargin.toFixed(2)}%
                      </Text>
                    </View>
                  </View>

                  {!discountImpact.hasProfit && (
                    <Text className="text-xs text-red-600 mt-2">
                      ⚠️ Desconto muito alto = PREJUÍZO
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
