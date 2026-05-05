import { View, Text, TextInput, Pressable, Modal, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { Product, ProductCategory, StockType } from '@/shared/types';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

interface ProductFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  initialProduct?: Product;
  isEditing?: boolean;
}

export function ProductFormModal({
  visible,
  onClose,
  onSubmit,
  initialProduct,
  isEditing = false,
}: ProductFormModalProps) {
  const colors = useColors();
  const [name, setName] = useState(initialProduct?.name || '');
  const [sku, setSku] = useState(initialProduct?.sku || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [costPrice, setCostPrice] = useState(initialProduct?.costPrice.toString() || '');
  const [salePrice, setSalePrice] = useState(initialProduct?.salePrice.toString() || '');
  const [currentStock, setCurrentStock] = useState(initialProduct?.currentStock.toString() || '');
  const [minimumStock, setMinimumStock] = useState(initialProduct?.minimumStock.toString() || '');
  const [maximumStock, setMaximumStock] = useState(initialProduct?.maximumStock.toString() || '');
  const [stockType, setStockType] = useState<StockType>(
    initialProduct?.stockType || StockType.PRODUCT
  );

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Nome do produto é obrigatório');
      return;
    }
    if (!costPrice || isNaN(Number(costPrice))) {
      Alert.alert('Erro', 'Custo é obrigatório e deve ser um número');
      return;
    }
    if (!salePrice || isNaN(Number(salePrice))) {
      Alert.alert('Erro', 'Preço de venda é obrigatório e deve ser um número');
      return;
    }
    if (!currentStock || isNaN(Number(currentStock))) {
      Alert.alert('Erro', 'Estoque atual é obrigatório e deve ser um número');
      return;
    }
    if (!minimumStock || isNaN(Number(minimumStock))) {
      Alert.alert('Erro', 'Estoque mínimo é obrigatório e deve ser um número');
      return;
    }
    if (!maximumStock || isNaN(Number(maximumStock))) {
      Alert.alert('Erro', 'Estoque máximo é obrigatório e deve ser um número');
      return;
    }

    onSubmit({
      name: name.trim(),
      sku: sku.trim() || `SKU-${Date.now()}`,
      description: description.trim(),
      costPrice: Number(costPrice),
      salePrice: Number(salePrice),
      currentStock: Number(currentStock),
      minimumStock: Number(minimumStock),
      maximumStock: Number(maximumStock),
      category: ProductCategory.PRODUCT,
      stockType,
      isActive: true,
    });

    // Reset form
    setName('');
    setSku('');
    setDescription('');
    setCostPrice('');
    setSalePrice('');
    setCurrentStock('');
    setMinimumStock('');
    setMaximumStock('');
    setStockType(StockType.PRODUCT);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-4 flex-row items-center justify-between">
          <Text className="text-white text-2xl font-bold">
            {isEditing ? 'Editar Produto' : 'Novo Produto'}
          </Text>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <Text className="text-white text-2xl font-bold">✕</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          className="px-4 py-6"
        >
          <View className="gap-6 pb-6">
            {/* Tipo de Estoque */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Tipo de Estoque</Text>
              <View className="flex-row gap-2">
                {[StockType.PRODUCT, StockType.RAW_MATERIAL].map((type) => (
                  <Pressable
                    key={type}
                    onPress={() => setStockType(type)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className={cn(
                      'flex-1 py-3 rounded-lg items-center border-2',
                      stockType === type
                        ? 'bg-reluiz-primary border-reluiz-primary'
                        : 'bg-surface border-border'
                    )}
                  >
                    <Text
                      className={cn(
                        'font-semibold',
                        stockType === type ? 'text-white' : 'text-foreground'
                      )}
                    >
                      {type === StockType.PRODUCT ? '📦 Produto' : '🧪 Insumo'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Nome */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Nome do Produto *</Text>
              <TextInput
                placeholder="Ex: Notebook Dell"
                value={name}
                onChangeText={setName}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* SKU */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">SKU (Código)</Text>
              <TextInput
                placeholder="Ex: NB-DELL-001"
                value={sku}
                onChangeText={setSku}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
              <Text className="text-xs text-muted">Se deixar vazio, será gerado automaticamente</Text>
            </View>

            {/* Descrição */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Descrição</Text>
              <TextInput
                placeholder="Descrição do produto..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            {/* Preços */}
            <View className="gap-3">
              <Text className="text-sm font-semibold text-foreground">Preços</Text>
              <View className="flex-row gap-3">
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted">Custo *</Text>
                  <TextInput
                    placeholder="0.00"
                    value={costPrice}
                    onChangeText={setCostPrice}
                    keyboardType="decimal-pad"
                    className="bg-surface border border-border rounded-lg px-3 py-2 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted">Venda *</Text>
                  <TextInput
                    placeholder="0.00"
                    value={salePrice}
                    onChangeText={setSalePrice}
                    keyboardType="decimal-pad"
                    className="bg-surface border border-border rounded-lg px-3 py-2 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>
            </View>

            {/* Estoque */}
            <View className="gap-3">
              <Text className="text-sm font-semibold text-foreground">Estoque</Text>
              <View className="flex-row gap-3">
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted">Atual *</Text>
                  <TextInput
                    placeholder="0"
                    value={currentStock}
                    onChangeText={setCurrentStock}
                    keyboardType="number-pad"
                    className="bg-surface border border-border rounded-lg px-3 py-2 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted">Mínimo *</Text>
                  <TextInput
                    placeholder="0"
                    value={minimumStock}
                    onChangeText={setMinimumStock}
                    keyboardType="number-pad"
                    className="bg-surface border border-border rounded-lg px-3 py-2 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-xs text-muted">Máximo *</Text>
                  <TextInput
                    placeholder="0"
                    value={maximumStock}
                    onChangeText={setMaximumStock}
                    keyboardType="number-pad"
                    className="bg-surface border border-border rounded-lg px-3 py-2 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>
            </View>

            {/* Botões */}
            <View className="gap-3 mt-6">
              <Pressable
                onPress={handleSubmit}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-reluiz-primary rounded-lg py-4 items-center"
              >
                <Text className="text-white font-bold text-lg">
                  {isEditing ? 'Atualizar Produto' : 'Criar Produto'}
                </Text>
              </Pressable>

              <Pressable
                onPress={onClose}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-surface border border-border rounded-lg py-4 items-center"
              >
                <Text className="text-foreground font-bold text-lg">Cancelar</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
