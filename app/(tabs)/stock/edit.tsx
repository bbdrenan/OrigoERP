import { ScrollView, View, Text, TextInput, Pressable, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Product } from '@/shared/types';

export default function EditProductScreen() {
  const colors = useColors();
  const router = useRouter();
  const { state, dispatch } = useBusiness();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [name, setName] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [minimumStock, setMinimumStock] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (id) {
      const product = state.products.find((p) => p.id === id);
      if (product) {
        setName(product.name);
        setSalePrice(product.salePrice.toString());
        setCostPrice(product.costPrice.toString());
        setMinimumStock(product.minimumStock.toString());
      }
    }
  }, [id, state.products]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    const salePriceNum = parseFloat(salePrice);
    if (!salePrice || isNaN(salePriceNum) || salePriceNum <= 0) {
      newErrors.salePrice = 'Preço de venda deve ser maior que 0';
    }

    const costPriceNum = parseFloat(costPrice);
    if (!costPrice || isNaN(costPriceNum) || costPriceNum < 0) {
      newErrors.costPrice = 'Custo deve ser maior ou igual a 0';
    }

    if (salePriceNum < costPriceNum) {
      newErrors.salePrice = 'Preço de venda deve ser maior que o custo';
    }

    const minStockNum = parseInt(minimumStock);
    if (!minimumStock || isNaN(minStockNum) || minStockNum < 0) {
      newErrors.minimumStock = 'Estoque mínimo deve ser maior ou igual a 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    if (!id) {
      Alert.alert('Erro', 'Produto não encontrado');
      return;
    }

    const product = state.products.find((p) => p.id === id);
    if (!product) {
      Alert.alert('Erro', 'Produto não encontrado');
      return;
    }

    const updatedProduct: Product = {
      ...product,
      name: name.trim(),
      salePrice: parseFloat(salePrice),
      costPrice: parseFloat(costPrice),
      minimumStock: parseInt(minimumStock),
    };

    dispatch({ type: 'UPDATE_PRODUCT', payload: updatedProduct });

    // Registrar alterações no histórico
    if (product.name !== name.trim()) {
      dispatch({
        type: 'ADD_PRODUCT_CHANGE_LOG',
        payload: {
          id: `log_${Date.now()}_name`,
          productId: id,
          field: 'name',
          oldValue: product.name,
          newValue: name.trim(),
          changedAt: new Date(),
        },
      });
    }

    if (product.salePrice !== parseFloat(salePrice)) {
      dispatch({
        type: 'ADD_PRODUCT_CHANGE_LOG',
        payload: {
          id: `log_${Date.now()}_salePrice`,
          productId: id,
          field: 'salePrice',
          oldValue: product.salePrice,
          newValue: parseFloat(salePrice),
          changedAt: new Date(),
        },
      });
    }

    if (product.costPrice !== parseFloat(costPrice)) {
      dispatch({
        type: 'ADD_PRODUCT_CHANGE_LOG',
        payload: {
          id: `log_${Date.now()}_costPrice`,
          productId: id,
          field: 'costPrice',
          oldValue: product.costPrice,
          newValue: parseFloat(costPrice),
          changedAt: new Date(),
        },
      });
    }

    if (product.minimumStock !== parseInt(minimumStock)) {
      dispatch({
        type: 'ADD_PRODUCT_CHANGE_LOG',
        payload: {
          id: `log_${Date.now()}_minimumStock`,
          productId: id,
          field: 'minimumStock',
          oldValue: product.minimumStock,
          newValue: parseInt(minimumStock),
          changedAt: new Date(),
        },
      });
    }

    Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
    router.back();
  };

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
            <Text className="text-white text-2xl font-bold">Editar Produto</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Atualize as informações do produto
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Nome do Produto */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Nome do Produto *</Text>
            <TextInput
              placeholder="Ex: Camiseta Azul"
              value={name}
              onChangeText={setName}
              className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                errors.name ? 'border-reluiz-error' : 'border-border'
              }`}
              placeholderTextColor="#999"
            />
            {errors.name && (
              <Text className="text-xs text-reluiz-error">{errors.name}</Text>
            )}
          </View>

          {/* Preço de Venda */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Preço de Venda (R$) *</Text>
            <TextInput
              placeholder="0.00"
              value={salePrice}
              onChangeText={setSalePrice}
              keyboardType="decimal-pad"
              className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                errors.salePrice ? 'border-reluiz-error' : 'border-border'
              }`}
              placeholderTextColor="#999"
            />
            {errors.salePrice && (
              <Text className="text-xs text-reluiz-error">{errors.salePrice}</Text>
            )}
          </View>

          {/* Custo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Custo (R$) *</Text>
            <TextInput
              placeholder="0.00"
              value={costPrice}
              onChangeText={setCostPrice}
              keyboardType="decimal-pad"
              className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                errors.costPrice ? 'border-reluiz-error' : 'border-border'
              }`}
              placeholderTextColor="#999"
            />
            {errors.costPrice && (
              <Text className="text-xs text-reluiz-error">{errors.costPrice}</Text>
            )}
            {salePrice && costPrice && (
              <View className="mt-2 bg-green-50 rounded-lg p-3 border border-green-200">
                <Text className="text-xs text-green-900">
                  Margem: {(((parseFloat(salePrice) - parseFloat(costPrice)) / parseFloat(salePrice)) * 100).toFixed(1)}%
                </Text>
              </View>
            )}
          </View>

          {/* Estoque Mínimo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Mínimo (unidades) *</Text>
            <TextInput
              placeholder="0"
              value={minimumStock}
              onChangeText={setMinimumStock}
              keyboardType="number-pad"
              className={`bg-surface border rounded-lg px-4 py-3 text-foreground ${
                errors.minimumStock ? 'border-reluiz-error' : 'border-border'
              }`}
              placeholderTextColor="#999"
            />
            {errors.minimumStock && (
              <Text className="text-xs text-reluiz-error">{errors.minimumStock}</Text>
            )}
          </View>

          {/* Botões */}
          <View className="gap-3 mt-6">
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-reluiz-success rounded-lg py-4"
            >
              <Text className="text-white font-bold text-center text-lg">
                Salvar Alterações
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-surface border border-border rounded-lg py-4"
            >
              <Text className="text-foreground font-semibold text-center text-lg">
                Cancelar
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
