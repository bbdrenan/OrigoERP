import { Alert, ScrollView, Text, TextInput, View, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Product, ProductCategory, StockType } from '@/shared/types';
import { validateProductForm, formatCurrency } from '@/lib/validation';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

export default function NewProductScreen() {
  const router = useRouter();
  const { dispatch } = useBusiness();
  const colors = useColors();

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    costPrice: '',
    salePrice: '',
    minimumStock: '',
    maximumStock: '',
    currentStock: '',
    stockType: StockType.PRODUCT,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Calcular margem em tempo real
  const costPrice = parseFloat(formData.costPrice) || 0;
  const salePrice = parseFloat(formData.salePrice) || 0;
  const margin = costPrice > 0 ? ((salePrice - costPrice) / costPrice) * 100 : 0;
  const profit = salePrice - costPrice;

  const handleAddProduct = async () => {
    // Validar formulário
    const validationErrors = validateProductForm({
      name: formData.name,
      category: ProductCategory.PRODUCT,
      costPrice: formData.costPrice,
      salePrice: formData.salePrice,
      minStock: formData.minimumStock,
    });

    if (validationErrors.length > 0) {
      const errorMap: Record<string, string> = {};
      validationErrors.forEach((error) => {
        errorMap[error.field] = error.message;
      });
      setErrors(errorMap);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    // Limpar erros se validação passou
    setErrors({});

    // Validação adicional: preço de venda não pode ser menor que custo
    if (salePrice < costPrice) {
      setErrors({ salePrice: 'Preço de venda não pode ser menor que o custo' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);

    try {
      const newProduct: Product = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        costPrice: parseFloat(formData.costPrice),
        salePrice: parseFloat(formData.salePrice),
        minimumStock: parseInt(formData.minimumStock) || 0,
        maximumStock: parseInt(formData.maximumStock) || 999,
        currentStock: parseInt(formData.currentStock) || 0,
        category: ProductCategory.PRODUCT,
        stockType: formData.stockType,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Sucesso', 'Produto criado com sucesso!');
      router.back();
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Erro', 'Falha ao criar produto. Tente novamente.');
      console.error('Erro ao criar produto:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="business" />
          <Text className="text-white text-2xl font-bold flex-1">Novo Produto</Text>
        </View>

        {/* Formulário */}
        <View className="flex-1 px-4 py-6 gap-4">
          {/* Nome */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Nome do Produto * {formData.name.length > 0 && `(${formData.name.length}/50)`}
            </Text>
            <TextInput
              placeholder="Ex: Camiseta Branca"
              value={formData.name}
              onChangeText={(text) => {
                setFormData({ ...formData, name: text.slice(0, 50) });
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              maxLength={50}
              className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                errors.name ? 'border-error' : 'border-border'
              }`}
              placeholderTextColor="#999"
              editable={!isLoading}
            />
            {errors.name && <Text className="text-error text-xs">{errors.name}</Text>}
          </View>

          {/* SKU */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              SKU * {formData.sku.length > 0 && `(${formData.sku.length}/20)`}
            </Text>
            <TextInput
              placeholder="Ex: SKU-001"
              value={formData.sku}
              onChangeText={(text) => {
                setFormData({ ...formData, sku: text.slice(0, 20) });
                if (errors.sku) setErrors({ ...errors, sku: '' });
              }}
              maxLength={20}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
              editable={!isLoading}
            />
          </View>

          {/* Preços */}
          <View className="flex-row gap-4">
            <View className="flex-1 gap-2">
              <Text className="text-sm font-semibold text-foreground">Custo (R$) *</Text>
              <TextInput
                placeholder="0.00"
                value={formData.costPrice}
                onChangeText={(text) => {
                  setFormData({ ...formData, costPrice: text });
                  if (errors.costPrice) setErrors({ ...errors, costPrice: '' });
                }}
                keyboardType="decimal-pad"
                className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                  errors.costPrice ? 'border-error' : 'border-border'
                }`}
                placeholderTextColor="#999"
                editable={!isLoading}
              />
              {errors.costPrice && <Text className="text-error text-xs">{errors.costPrice}</Text>}
            </View>
            <View className="flex-1 gap-2">
              <Text className="text-sm font-semibold text-foreground">Venda (R$) *</Text>
              <TextInput
                placeholder="0.00"
                value={formData.salePrice}
                onChangeText={(text) => {
                  setFormData({ ...formData, salePrice: text });
                  if (errors.salePrice) setErrors({ ...errors, salePrice: '' });
                }}
                keyboardType="decimal-pad"
                className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                  errors.salePrice ? 'border-error' : 'border-border'
                }`}
                placeholderTextColor="#999"
                editable={!isLoading}
              />
              {errors.salePrice && <Text className="text-error text-xs">{errors.salePrice}</Text>}
            </View>
          </View>

          {/* Cálculo de Margem */}
          {costPrice > 0 && salePrice > 0 && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-2">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Lucro por unidade:</Text>
                <Text className={`text-sm font-semibold ${profit > 0 ? 'text-success' : 'text-error'}`}>
                  {formatCurrency(profit)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Margem:</Text>
                <Text className={`text-sm font-semibold ${margin > 0 ? 'text-success' : 'text-error'}`}>
                  {margin.toFixed(1)}%
                </Text>
              </View>
            </View>
          )}

          {/* Estoque Atual */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Atual</Text>
            <TextInput
              placeholder="0"
              value={formData.currentStock}
              onChangeText={(text) => setFormData({ ...formData, currentStock: text.replace(/[^0-9]/g, '') })}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
              editable={!isLoading}
            />
          </View>

          {/* Estoque Mínimo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Mínimo</Text>
            <TextInput
              placeholder="0"
              value={formData.minimumStock}
              onChangeText={(text) => setFormData({ ...formData, minimumStock: text.replace(/[^0-9]/g, '') })}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
              editable={!isLoading}
            />
          </View>

          {/* Estoque Máximo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Máximo</Text>
            <TextInput
              placeholder="999"
              value={formData.maximumStock}
              onChangeText={(text) => setFormData({ ...formData, maximumStock: text.replace(/[^0-9]/g, '') })}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
              editable={!isLoading}
            />
          </View>

          {/* Tipo de Estoque */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Tipo de Estoque *</Text>
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => setFormData({ ...formData, stockType: StockType.PRODUCT })}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`flex-1 border rounded-lg py-3 items-center ${
                  formData.stockType === StockType.PRODUCT
                    ? 'bg-primary border-primary'
                    : 'bg-surface border-border'
                }`}
              >
                <Text
                  className={`font-semibold ${
                    formData.stockType === StockType.PRODUCT ? 'text-white' : 'text-foreground'
                  }`}
                >
                  📦 Produto
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setFormData({ ...formData, stockType: StockType.RAW_MATERIAL })}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`flex-1 border rounded-lg py-3 items-center ${
                  formData.stockType === StockType.RAW_MATERIAL
                    ? 'bg-primary border-primary'
                    : 'bg-surface border-border'
                }`}
              >
                <Text
                  className={`font-semibold ${
                    formData.stockType === StockType.RAW_MATERIAL ? 'text-white' : 'text-foreground'
                  }`}
                >
                  🧪 Insumo
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Botões */}
          <View className="flex-row gap-3 mt-6 mb-4">
            <Pressable
              onPress={() => router.back()}
              disabled={isLoading}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="flex-1 bg-surface border border-border rounded-lg py-3"
            >
              <Text className="text-foreground font-semibold text-center">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={handleAddProduct}
              disabled={isLoading}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="flex-1 bg-primary rounded-lg py-3"
            >
              <Text className="text-white font-semibold text-center">
                {isLoading ? 'Salvando...' : 'Criar Produto'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
