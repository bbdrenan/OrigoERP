import { ScrollView, View, Text, TouchableOpacity, TextInput, FlatList, Alert, Pressable } from 'react-native';
import { useState, useMemo } from 'react';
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
  const [showFilters, setShowFilters] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    minQuantity: '',
    maxQuantity: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    cost: '',
    quantity: '',
    category: '',
    sku: '',
  });

  // Filter and search products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Search by name or SKU
      const searchMatch =
        searchQuery === '' ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase());

      // Filter by category
      const categoryMatch = filters.category === '' || product.category === filters.category;

      // Filter by price range
      const minPrice = filters.minPrice === '' ? 0 : parseFloat(filters.minPrice);
      const maxPrice = filters.maxPrice === '' ? Infinity : parseFloat(filters.maxPrice);
      const priceMatch = product.price >= minPrice && product.price <= maxPrice;

      // Filter by quantity range
      const minQty = filters.minQuantity === '' ? 0 : parseInt(filters.minQuantity);
      const maxQty = filters.maxQuantity === '' ? Infinity : parseInt(filters.maxQuantity);
      const quantityMatch = product.quantity >= minQty && product.quantity <= maxQty;

      return searchMatch && categoryMatch && priceMatch && quantityMatch;
    });
  }, [products, searchQuery, filters]);

  // Get unique categories
  const categories = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
  }, [products]);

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

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      minQuantity: '',
      maxQuantity: '',
    });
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

        {/* Search Bar */}
        <View className="mb-4">
          <TextInput
            placeholder="Buscar por nome ou SKU..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="bg-surface border border-border rounded-lg px-3 py-3 text-foreground"
            placeholderTextColor={colors.muted}
          />
        </View>

        {/* Filter Toggle */}
        <View className="flex-row gap-2 mb-4">
          <Pressable
            onPress={() => setShowFilters(!showFilters)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View className="bg-surface border border-border rounded-lg px-4 py-2 flex-row items-center gap-2">
              <Text className="text-foreground font-semibold">🔍 Filtros</Text>
              {(searchQuery || Object.values(filters).some((v) => v !== '')) && (
                <View className="bg-primary rounded-full w-5 h-5 items-center justify-center">
                  <Text className="text-white text-xs font-bold">!</Text>
                </View>
              )}
            </View>
          </Pressable>
          {(searchQuery || Object.values(filters).some((v) => v !== '')) && (
            <Pressable
              onPress={handleClearFilters}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-error rounded-lg px-4 py-2">
                <Text className="text-white font-semibold">Limpar</Text>
              </View>
            </Pressable>
          )}
        </View>

        {/* Advanced Filters */}
        {showFilters && (
          <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">Filtros Avançados</Text>

            {/* Category Filter */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-foreground mb-2">Categoria</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex-row gap-2"
              >
                <Pressable
                  onPress={() => setFilters({ ...filters, category: '' })}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    className={`px-3 py-2 rounded-lg ${
                      filters.category === '' ? 'bg-primary' : 'bg-background border border-border'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        filters.category === '' ? 'text-white' : 'text-foreground'
                      }`}
                    >
                      Todas
                    </Text>
                  </View>
                </Pressable>
                {categories.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setFilters({ ...filters, category: cat })}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View
                      className={`px-3 py-2 rounded-lg ${
                        filters.category === cat ? 'bg-primary' : 'bg-background border border-border'
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold ${
                          filters.category === cat ? 'text-white' : 'text-foreground'
                        }`}
                      >
                        {cat}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Price Range Filter */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-foreground mb-2">Faixa de Preço (R$)</Text>
              <View className="flex-row gap-2">
                <TextInput
                  placeholder="Min"
                  value={filters.minPrice}
                  onChangeText={(text) => setFilters({ ...filters, minPrice: text })}
                  className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor={colors.muted}
                  keyboardType="decimal-pad"
                />
                <TextInput
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChangeText={(text) => setFilters({ ...filters, maxPrice: text })}
                  className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor={colors.muted}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            {/* Quantity Range Filter */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-foreground mb-2">Faixa de Estoque</Text>
              <View className="flex-row gap-2">
                <TextInput
                  placeholder="Min"
                  value={filters.minQuantity}
                  onChangeText={(text) => setFilters({ ...filters, minQuantity: text })}
                  className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                />
                <TextInput
                  placeholder="Max"
                  value={filters.maxQuantity}
                  onChangeText={(text) => setFilters({ ...filters, maxQuantity: text })}
                  className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                />
              </View>
            </View>
          </View>
        )}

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
        ) : filteredProducts.length === 0 ? (
          <View className="flex-1 justify-center items-center py-8">
            <Text className="text-muted text-center">Nenhum produto encontrado com os filtros aplicados</Text>
          </View>
        ) : (
          <View>
            <Text className="text-sm text-muted mb-3">
              {filteredProducts.length} de {products.length} produtos
            </Text>
            <FlatList
              data={filteredProducts}
              renderItem={renderProduct}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
