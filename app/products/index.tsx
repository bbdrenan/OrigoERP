import { ScrollView, View, Text, TouchableOpacity, TextInput, FlatList, Alert } from 'react-native';
import { useState } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useProducts, type Product } from '@/hooks/use-products';
import { ErrorBanner } from '@/components/error-banner';
import { LoadingSpinner } from '@/components/loading-spinner';
import { SuccessBanner } from '@/components/success-banner';

export default function ProductsScreen() {
  const colors = useColors();
  const { products, loading, error, addProduct, updateProduct, deleteProduct } = useProducts();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    cost: '',
    quantity: '',
    category: '',
    sku: '',
  });

  const handleAddProduct = async () => {
    if (!formData.name || !formData.price || !formData.cost) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios: Nome, Preço e Custo');
      return;
    }

    try {
      await addProduct({
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        cost: parseFloat(formData.cost),
        quantity: parseInt(formData.quantity) || 0,
        category: formData.category,
        sku: formData.sku,
      });

      setFormData({
        name: '',
        description: '',
        price: '',
        cost: '',
        quantity: '',
        category: '',
        sku: '',
      });
      setShowForm(false);
      setSuccessMessage('Produto adicionado com sucesso!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      Alert.alert('Erro', 'Falha ao adicionar produto');
    }
  };

  const handleDeleteProduct = (id: string) => {
    Alert.alert('Confirmar', 'Deseja deletar este produto?', [
      { text: 'Cancelar', onPress: () => {} },
      {
        text: 'Deletar',
        onPress: async () => {
          await deleteProduct(id);
          setSuccessMessage('Produto deletado com sucesso!');
          setTimeout(() => setSuccessMessage(null), 3000);
        },
      },
    ]);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View
      className="bg-surface rounded-lg p-4 mb-3 border border-border"
      style={{ borderColor: colors.border }}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-foreground">{item.name}</Text>
          <Text className="text-sm text-muted">{item.sku}</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleDeleteProduct(item.id)}
          className="bg-error rounded-lg px-3 py-2"
        >
          <Text className="text-white text-xs font-semibold">Deletar</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-between mb-2">
        <View>
          <Text className="text-xs text-muted">Preço</Text>
          <Text className="text-base font-semibold text-primary">
            R$ {item.price.toFixed(2)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Custo</Text>
          <Text className="text-base font-semibold text-muted">
            R$ {item.cost.toFixed(2)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Estoque</Text>
          <Text className="text-base font-semibold text-foreground">{item.quantity}</Text>
        </View>
      </View>

      {item.description && (
        <Text className="text-xs text-muted italic">{item.description}</Text>
      )}
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {error && <ErrorBanner message={error} />}
        {successMessage && <SuccessBanner message={successMessage} />}

        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-foreground">Produtos</Text>
          <TouchableOpacity
            onPress={() => setShowForm(!showForm)}
            className="bg-primary rounded-lg px-4 py-2"
          >
            <Text className="text-white font-semibold">{showForm ? 'Cancelar' : 'Adicionar'}</Text>
          </TouchableOpacity>
        </View>

        {showForm && (
          <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">Novo Produto</Text>

            <TextInput
              placeholder="Nome do produto"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              className="bg-background border border-border rounded-lg px-3 py-2 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="SKU"
              value={formData.sku}
              onChangeText={(text) => setFormData({ ...formData, sku: text })}
              className="bg-background border border-border rounded-lg px-3 py-2 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Descrição"
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              className="bg-background border border-border rounded-lg px-3 py-2 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
              multiline
            />

            <View className="flex-row gap-2 mb-3">
              <TextInput
                placeholder="Preço (R$)"
                value={formData.price}
                onChangeText={(text) => setFormData({ ...formData, price: text })}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
              />
              <TextInput
                placeholder="Custo (R$)"
                value={formData.cost}
                onChangeText={(text) => setFormData({ ...formData, cost: text })}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
              />
            </View>

            <View className="flex-row gap-2 mb-4">
              <TextInput
                placeholder="Quantidade"
                value={formData.quantity}
                onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
              />
              <TextInput
                placeholder="Categoria"
                value={formData.category}
                onChangeText={(text) => setFormData({ ...formData, category: text })}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                placeholderTextColor={colors.muted}
              />
            </View>

            <TouchableOpacity
              onPress={handleAddProduct}
              disabled={loading}
              className="bg-primary rounded-lg py-3"
            >
              {loading ? (
                <LoadingSpinner />
              ) : (
                <Text className="text-white font-bold text-center">Salvar Produto</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {loading && !showForm ? (
          <LoadingSpinner />
        ) : products.length === 0 ? (
          <View className="flex-1 justify-center items-center py-8">
            <Text className="text-muted text-center">Nenhum produto cadastrado</Text>
          </View>
        ) : (
          <FlatList
            data={products}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
