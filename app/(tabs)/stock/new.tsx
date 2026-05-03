import { ScrollView, View, Text, TextInput, Pressable, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useBusiness } from '@/lib/business-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Product, ProductCategory } from '@/shared/types';

export default function NewProductScreen() {
  const router = useRouter();
  const { dispatch } = useBusiness();

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    costPrice: '',
    salePrice: '',
    minimumStock: '',
    maximumStock: '',
    currentStock: '',
  });

  const handleAddProduct = () => {
    if (!formData.name || !formData.sku || !formData.costPrice || !formData.salePrice) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios');
      return;
    }

    const newProduct: Product = {
      id: Date.now().toString(),
      name: formData.name,
      sku: formData.sku,
      costPrice: parseFloat(formData.costPrice),
      salePrice: parseFloat(formData.salePrice),
      minimumStock: parseInt(formData.minimumStock) || 0,
      maximumStock: parseInt(formData.maximumStock) || 999,
      currentStock: parseInt(formData.currentStock) || 0,
      category: ProductCategory.PRODUCT,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
    Alert.alert('Sucesso', 'Produto criado com sucesso!');
    router.back();
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Novo Produto</Text>
        </View>

        {/* Formulário */}
        <View className="flex-1 px-4 py-6 gap-4">
          {/* Nome */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Nome do Produto *</Text>
            <TextInput
              placeholder="Ex: Camiseta Branca"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* SKU */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">SKU *</Text>
            <TextInput
              placeholder="Ex: SKU-001"
              value={formData.sku}
              onChangeText={(text) => setFormData({ ...formData, sku: text })}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Preços */}
          <View className="flex-row gap-4">
            <View className="flex-1 gap-2">
              <Text className="text-sm font-semibold text-foreground">Custo (R$) *</Text>
              <TextInput
                placeholder="0.00"
                value={formData.costPrice}
                onChangeText={(text) => setFormData({ ...formData, costPrice: text })}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>
            <View className="flex-1 gap-2">
              <Text className="text-sm font-semibold text-foreground">Venda (R$) *</Text>
              <TextInput
                placeholder="0.00"
                value={formData.salePrice}
                onChangeText={(text) => setFormData({ ...formData, salePrice: text })}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Estoque */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Atual</Text>
            <TextInput
              placeholder="0"
              value={formData.currentStock}
              onChangeText={(text) => setFormData({ ...formData, currentStock: text })}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Estoque Mínimo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Mínimo</Text>
            <TextInput
              placeholder="0"
              value={formData.minimumStock}
              onChangeText={(text) => setFormData({ ...formData, minimumStock: text })}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Estoque Máximo */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Estoque Máximo</Text>
            <TextInput
              placeholder="999"
              value={formData.maximumStock}
              onChangeText={(text) => setFormData({ ...formData, maximumStock: text })}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Botões */}
          <View className="flex-row gap-3 mt-6">
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="flex-1 bg-surface border border-border rounded-lg py-3"
            >
              <Text className="text-foreground font-semibold text-center">Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={handleAddProduct}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="flex-1 bg-reluiz-primary rounded-lg py-3"
            >
              <Text className="text-white font-semibold text-center">Criar Produto</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
