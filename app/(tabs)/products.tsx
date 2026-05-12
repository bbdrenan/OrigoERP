import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, FlatList, RefreshControl } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAuth } from '@/hooks/use-auth';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';
import * as authClient from '@/lib/auth-client';

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  cost: number;
  quantity: number;
  minQuantity: number;
  category?: string;
  description?: string;
}

export default function ProductsScreen() {
  const { user } = useAuth();
  const colors = useColors();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    cost: '',
    quantity: '',
    minQuantity: '',
    category: '',
    description: '',
  });

  const API_URL = 'http://localhost:3000/api';

  // Obter token ao montar
  useEffect(() => {
    const getToken = async () => {
      const storedToken = await authClient.getAccessToken();
      setToken(storedToken);
    };
    getToken();
  }, []);

  // Carregar produtos
  const loadProducts = async () => {
    try {
      setLoading(true);
      const url = searchQuery
        ? `${API_URL}/products?search=${encodeURIComponent(searchQuery)}`
        : `${API_URL}/products`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Falha ao carregar produtos');

      const data = await response.json();
      setProducts(data.data || []);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadProducts();
    }
  }, [token]);

  // Buscar produtos
  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (token) {
        loadProducts();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, token]);

  // Adicionar novo produto
  const handleAddProduct = async () => {
    try {
      if (!formData.name || !formData.sku || !formData.price) {
        alert('Preencha os campos obrigatórios');
        return;
      }

      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          sku: formData.sku,
          price: parseFloat(formData.price),
          cost: parseFloat(formData.cost) || 0,
          quantity: parseInt(formData.quantity) || 0,
          minQuantity: parseInt(formData.minQuantity) || 0,
          category: formData.category,
          description: formData.description,
        }),
      });

      if (!response.ok) throw new Error('Falha ao adicionar produto');

      alert('Produto adicionado com sucesso!');
      setFormData({
        name: '',
        sku: '',
        price: '',
        cost: '',
        quantity: '',
        minQuantity: '',
        category: '',
        description: '',
      });
      setShowAddForm(false);
      loadProducts();
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      alert('Erro ao adicionar produto');
    }
  };

  // Deletar produto
  const handleDeleteProduct = async (productId: number) => {
    try {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Falha ao deletar produto');

      alert('Produto deletado com sucesso!');
      loadProducts();
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      alert('Erro ao deletar produto');
    }
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-foreground">{item.name}</Text>
          <Text className="text-sm text-muted">SKU: {item.sku}</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleDeleteProduct(item.id)}
          className="bg-error rounded-full p-2"
        >
          <Text className="text-white text-xs font-bold">X</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-between mb-2">
        <View>
          <Text className="text-xs text-muted">Preço</Text>
          <Text className="text-base font-semibold text-foreground">
            R$ {item.price.toFixed(2)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Custo</Text>
          <Text className="text-base font-semibold text-foreground">
            R$ {item.cost.toFixed(2)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-muted">Estoque</Text>
          <Text
            className={cn(
              'text-base font-semibold',
              item.quantity <= item.minQuantity ? 'text-error' : 'text-success'
            )}
          >
            {item.quantity}
          </Text>
        </View>
      </View>

      {item.category && (
        <Text className="text-xs text-muted">Categoria: {item.category}</Text>
      )}
    </View>
  );

  if (!token) {
    return (
      <ScreenContainer className="justify-center items-center">
        <Text className="text-foreground">Faça login para acessar produtos</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => {
            setRefreshing(true);
            loadProducts();
          }} />
        }
      >
        {/* Header */}
        <View className="mb-4">
          <Text className="text-2xl font-bold text-foreground mb-2">Produtos</Text>
          <Text className="text-sm text-muted">Gerencie seu catálogo de produtos</Text>
        </View>

        {/* Search */}
        <TextInput
          placeholder="Buscar por nome ou SKU..."
          value={searchQuery}
          onChangeText={handleSearch}
          className="bg-surface border border-border rounded-lg p-3 mb-4 text-foreground"
          placeholderTextColor={colors.muted}
        />

        {/* Add Product Button */}
        <TouchableOpacity
          onPress={() => setShowAddForm(!showAddForm)}
          className="bg-primary rounded-lg p-4 mb-4"
        >
          <Text className="text-white text-center font-semibold">
            {showAddForm ? 'Cancelar' : '+ Novo Produto'}
          </Text>
        </TouchableOpacity>

        {/* Add Product Form */}
        {showAddForm && (
          <View className="bg-surface border border-border rounded-lg p-4 mb-4">
            <Text className="text-lg font-bold text-foreground mb-3">Novo Produto</Text>

            <TextInput
              placeholder="Nome do Produto *"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="SKU *"
              value={formData.sku}
              onChangeText={(text) => setFormData({ ...formData, sku: text })}
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Preço *"
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              keyboardType="decimal-pad"
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Custo"
              value={formData.cost}
              onChangeText={(text) => setFormData({ ...formData, cost: text })}
              keyboardType="decimal-pad"
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Quantidade"
              value={formData.quantity}
              onChangeText={(text) => setFormData({ ...formData, quantity: text })}
              keyboardType="number-pad"
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Quantidade Mínima"
              value={formData.minQuantity}
              onChangeText={(text) => setFormData({ ...formData, minQuantity: text })}
              keyboardType="number-pad"
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Categoria"
              value={formData.category}
              onChangeText={(text) => setFormData({ ...formData, category: text })}
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TextInput
              placeholder="Descrição"
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline
              numberOfLines={3}
              className="bg-background border border-border rounded-lg p-3 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <TouchableOpacity
              onPress={handleAddProduct}
              className="bg-success rounded-lg p-3"
            >
              <Text className="text-white text-center font-semibold">Adicionar Produto</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Products List */}
        {loading ? (
          <View className="justify-center items-center py-8">
            <Text className="text-muted">Carregando produtos...</Text>
          </View>
        ) : products.length === 0 ? (
          <View className="justify-center items-center py-8">
            <Text className="text-muted">Nenhum produto encontrado</Text>
          </View>
        ) : (
          <FlatList
            data={products}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
          />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
