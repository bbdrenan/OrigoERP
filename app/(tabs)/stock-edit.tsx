import { ScrollView, View, Text, TextInput, Pressable, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { SuccessMessage } from '@/components/success-message';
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
  const [showSuccess, setShowSuccess] = useState(false);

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

    // Feedback visual com haptic
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowSuccess(true);
    
    // Voltar após 1.5 segundos
    setTimeout(() => {
      router.back();
    }, 1500);
  };

  const margin = parseFloat(salePrice) > 0 && parseFloat(costPrice) >= 0 
    ? (((parseFloat(salePrice) - parseFloat(costPrice)) / parseFloat(salePrice)) * 100)
    : 0;

  return (
    <ScreenContainer className="p-0">
      <SuccessMessage visible={showSuccess} message="Produto atualizado com sucesso!" />
      
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        <View className="px-4 py-4 gap-4">
          <BackButton fallbackRoute="/(tabs)/business" />
          
          <Text className="text-2xl font-bold text-foreground">Editar Produto</Text>

          {/* Nome */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Nome do Produto *</Text>
            <TextInput
              placeholder="Ex: Camiseta Azul"
              value={name}
              onChangeText={setName}
              maxLength={50}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
            {errors.name && <Text className="text-error text-sm">{errors.name}</Text>}
          </View>

          {/* Preço de Custo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Preço de Custo (R$) *</Text>
            <TextInput
              placeholder="0,00"
              value={costPrice}
              onChangeText={setCostPrice}
              keyboardType="decimal-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
            {errors.costPrice && <Text className="text-error text-sm">{errors.costPrice}</Text>}
          </View>

          {/* Preço de Venda */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Preço de Venda (R$) *</Text>
            <TextInput
              placeholder="0,00"
              value={salePrice}
              onChangeText={setSalePrice}
              keyboardType="decimal-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
            {errors.salePrice && <Text className="text-error text-sm">{errors.salePrice}</Text>}
          </View>

          {/* Margem */}
          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="text-sm text-muted">Margem de Lucro</Text>
            <Text className={`text-2xl font-bold ${margin > 0 ? 'text-success' : 'text-error'}`}>
              {margin.toFixed(1)}%
            </Text>
          </View>

          {/* Estoque Mínimo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Mínimo *</Text>
            <TextInput
              placeholder="0"
              value={minimumStock}
              onChangeText={setMinimumStock}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
            {errors.minimumStock && <Text className="text-error text-sm">{errors.minimumStock}</Text>}
          </View>

          {/* Botões */}
          <View className="flex-row gap-3 mt-6">
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="flex-1 bg-surface border border-border rounded-lg py-3"
            >
              <Text className="text-center font-semibold text-foreground">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
              className="flex-1 bg-primary rounded-lg py-3"
            >
              <Text className="text-center font-semibold text-white">Salvar</Text>
            </Pressable>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
