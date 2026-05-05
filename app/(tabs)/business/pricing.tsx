import { ScrollView, View, Text, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

export default function PricingScreen() {
  const colors = useColors();
  const [costPrice, setCostPrice] = useState('');
  const [priceMarkupPercent, setPriceMarkupPercent] = useState('30');
  const [discountPercent, setDiscountPercent] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  // Passo 1: Custo + Porcentagem = Preço de Vendas
  const calculateSalesPrice = () => {
    if (!costPrice || !priceMarkupPercent) return null;
    const cost = parseFloat(costPrice);
    const markup = parseFloat(priceMarkupPercent);
    return cost + (cost * (markup / 100));
  };

  // Passo 2: Margem de Lucro (calculada sobre o Preço de Vendas)
  const calculateProfitMargin = () => {
    const salesPrice = calculateSalesPrice();
    if (!salesPrice || !costPrice) return null;
    const cost = parseFloat(costPrice);
    const profit = salesPrice - cost;
    return (profit / salesPrice) * 100;
  };

  // Simulador de Desconto
  const calculateDiscountImpact = () => {
    const salesPrice = calculateSalesPrice();
    if (!salesPrice || !costPrice || !discountPercent) return null;

    const cost = parseFloat(costPrice);
    const discount = parseFloat(discountPercent);
    
    // Validar desconto máximo (100% do preço de vendas)
    if (discount > 100) return null;

    const discountAmount = salesPrice * (discount / 100);
    const finalPrice = salesPrice - discountAmount;
    const profit = finalPrice - cost;
    const profitMargin = finalPrice > 0 ? (profit / finalPrice) * 100 : 0;
    const hasProfit = finalPrice > cost;

    return {
      originalPrice: salesPrice,
      discountAmount,
      finalPrice,
      profit,
      profitMargin,
      hasProfit,
      discountPercent: discount,
    };
  };

  const salesPrice = calculateSalesPrice();
  const profitMargin = calculateProfitMargin();
  const discountImpact = calculateDiscountImpact();

  const priceMarkupOptions = [10, 15, 20, 25, 30, 40, 50, 75, 100];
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
              Custo → Preço de Vendas → Margem → Desconto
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
                Qual porcentagem você quer adicionar ao custo?
              </Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Porcentagem (%)</Text>
                <TextInput
                  placeholder="30"
                  value={priceMarkupPercent}
                  onChangeText={setPriceMarkupPercent}
                  keyboardType="decimal-pad"
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-xs text-muted">Porcentagens Comuns:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {priceMarkupOptions.map((markup) => (
                    <Pressable
                      key={markup}
                      onPress={() => setPriceMarkupPercent(markup.toString())}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className={`px-3 py-2 rounded-lg border ${
                        priceMarkupPercent === markup.toString()
                          ? 'bg-reluiz-primary border-reluiz-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          priceMarkupPercent === markup.toString()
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
                      <Text className="text-xs text-muted mb-1">Lucro por Unidade</Text>
                      <Text className="text-lg font-bold text-reluiz-success">
                        {formatCurrency(salesPrice - parseFloat(costPrice))}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Seção 3: Margem de Lucro */}
          {salesPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                3️⃣ Margem de Lucro
              </Text>
              <Text className="text-sm text-muted">
                Calculada sobre o Preço de Vendas
              </Text>

              {profitMargin && (
                <View className="bg-green-50 rounded-lg p-4 border border-green-300 gap-3">
                  <View className="flex-row justify-between items-center">
                    <View>
                      <Text className="text-xs text-muted mb-1">Margem de Lucro</Text>
                      <Text className={`text-2xl font-bold ${profitMargin >= 20 ? 'text-reluiz-success' : 'text-yellow-600'}`}>
                        {profitMargin.toFixed(2)}%
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-xs text-muted mb-1">Preço de Vendas Base</Text>
                      <Text className="text-lg font-bold text-foreground">
                        {formatCurrency(salesPrice)}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Seção 4: Simulador de Desconto */}
          {salesPrice && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">
                4️⃣ Simulador de Desconto
              </Text>
              <Text className="text-sm text-muted">
                Veja o impacto de descontos no seu preço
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
                      <Text className="text-sm font-semibold text-foreground">Preço Final:</Text>
                      <Text className="font-bold text-lg text-foreground">
                        {formatCurrency(discountImpact.finalPrice)}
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
