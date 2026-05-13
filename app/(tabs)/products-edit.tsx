import React, { useState, useEffect } from 'react';
import { ScrollView, Text, TextInput, View, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useProducts } from '@/lib/products-context';
import { useOfflineSync } from '@/lib/offline-sync-context';
import * as Haptics from 'expo-haptics';

export default function ProductsEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { products, updateProduct, deleteProduct } = useProducts();
  const { addPendingSync, isOnline } = useOfflineSync();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  // Carregar dados do produto se estiver editando
  useEffect(() => {
    if (id && typeof id === 'string') {
      const product = products.find((p) => p.id === id);
      if (product) {
        setName(product.name);
        setSku(product.sku);
        setPrice(product.price.toString());
        setCost(product.cost?.toString() || '');
        setQuantity(product.quantity.toString());
        setCategory(product.category || '');
        setDescription(product.description || '');
      }
    }
  }, [id, products]);

  const handleSave = async () => {
    if (!name.trim() || !sku.trim() || !price.trim() || !quantity.trim()) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      const productData = {
        name: name.trim(),
        sku: sku.trim(),
        price: parseFloat(price),
        cost: cost ? parseFloat(cost) : 0,
        quantity: parseInt(quantity),
        category: category.trim(),
        description: description.trim(),
      };

      await updateProduct(id as string, productData);

      // Adicionar à fila de sincronização se offline
      if (!isOnline) {
        await addPendingSync({
          entity: 'product',
          operation: 'update',
          data: productData,
        });
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      Alert.alert('Erro', 'Falha ao salvar o produto');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Confirmar', 'Tem certeza que deseja deletar este produto?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Deletar',
        style: 'destructive',
        onPress: async () => {
          try {
            if (id && typeof id === 'string') {
              await deleteProduct(id);

              // Adicionar à fila de sincronização se offline
              if (!isOnline) {
                await addPendingSync({
                  entity: 'product',
                  operation: 'delete',
                  data: { id },
                });
              }

              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            }
          } catch (error) {
            console.error('Erro ao deletar produto:', error);
            Alert.alert('Erro', 'Falha ao deletar o produto');
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        <View className="gap-4">
          {/* Header */}
          <View className="mb-4">
            <Text className="text-2xl font-bold text-foreground">
              {id ? 'Editar Produto' : 'Novo Produto'}
            </Text>
            {!isOnline && (
              <Text className="text-sm text-warning mt-2">📡 Modo offline - será sincronizado</Text>
            )}
          </View>

          {/* Nome */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Nome *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Nome do produto"
              className="border border-border rounded-lg p-3 bg-surface text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* SKU */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">SKU *</Text>
            <TextInput
              value={sku}
              onChangeText={setSku}
              placeholder="Código do produto"
              className="border border-border rounded-lg p-3 bg-surface text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Preço */}
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground mb-2">Preço *</Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="0.00"
                keyboardType="decimal-pad"
                className="border border-border rounded-lg p-3 bg-surface text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            <View className="flex-1">
              <Text className="text-sm font-semibold text-foreground mb-2">Custo</Text>
              <TextInput
                value={cost}
                onChangeText={setCost}
                placeholder="0.00"
                keyboardType="decimal-pad"
                className="border border-border rounded-lg p-3 bg-surface text-foreground"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Quantidade */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Quantidade *</Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              placeholder="0"
              keyboardType="number-pad"
              className="border border-border rounded-lg p-3 bg-surface text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Categoria */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Categoria</Text>
            <TextInput
              value={category}
              onChangeText={setCategory}
              placeholder="Ex: Eletrônicos"
              className="border border-border rounded-lg p-3 bg-surface text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Descrição */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Descrição</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Descrição do produto"
              multiline
              numberOfLines={4}
              className="border border-border rounded-lg p-3 bg-surface text-foreground"
              placeholderTextColor="#999"
              textAlignVertical="top"
            />
          </View>

          {/* Botões */}
          <View className="gap-3 mt-6">
            <TouchableOpacity
              onPress={handleSave}
              disabled={loading}
              className="rounded-lg p-4 bg-primary"
            >
              <Text className="text-center text-white font-semibold">
                {loading ? 'Salvando...' : 'Salvar Produto'}
              </Text>
            </TouchableOpacity>

            {id && (
              <TouchableOpacity
                onPress={handleDelete}
                className="rounded-lg p-4 bg-error"
              >
                <Text className="text-center text-white font-semibold">Deletar Produto</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => router.back()}
              className="rounded-lg p-4 bg-border"
            >
              <Text className="text-center text-foreground font-semibold">Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
