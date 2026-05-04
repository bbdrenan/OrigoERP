import { ScrollView, View, Text, TextInput, Pressable, FlatList, Alert, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';
import { Sale, SaleItem } from '@/shared/types';

export default function SalesScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [searchText, setSearchText] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const filteredProducts = state.products.filter((p) =>
    p.name.toLowerCase().includes(searchText.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleAddToCart = (productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.productId === productId);
    const unitCost = product.costPrice;
    const unitPrice = product.salePrice;

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: unitPrice * (item.quantity + 1),
                profit: (unitPrice - unitCost) * (item.quantity + 1),
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId,
          productName: product.name,
          quantity: 1,
          unitPrice,
          unitCost,
          subtotal: unitPrice,
          profit: unitPrice - unitCost,
        },
      ]);
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart(
      cart.map((item) => {
        if (item.productId === productId) {
          return {
            ...item,
            quantity,
            subtotal: item.unitPrice * quantity,
            profit: (item.unitPrice - item.unitCost) * quantity,
          };
        }
        return item;
      })
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const cartCost = cart.reduce((sum, item) => sum + item.unitCost * item.quantity, 0);
  const cartProfit = cart.reduce((sum, item) => sum + item.profit, 0);
  const profitMargin = cartTotal > 0 ? (cartProfit / cartTotal) * 100 : 0;

  const handleCompleteSale = () => {
    if (cart.length === 0) {
      Alert.alert('Erro', 'Adicione produtos ao carrinho');
      return;
    }

    const newSale: Sale = {
      id: Date.now().toString(),
      items: cart,
      subtotal: cartTotal,
      total: cartTotal,
      totalCost: cartCost,
      totalProfit: cartProfit,
      profitMargin,
      createdAt: new Date(),
    };

    dispatch({ type: 'ADD_SALE', payload: newSale });

    // Atualizar estoque dos produtos
    cart.forEach((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (product) {
        dispatch({
          type: 'UPDATE_PRODUCT',
          payload: {
            ...product,
            currentStock: product.currentStock - item.quantity,
          },
        });
      }
    });

    Alert.alert('Sucesso', `Venda registrada! Lucro: R$ ${cartProfit.toFixed(2)}`);
    setCart([]);
    setSearchText('');
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/business" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Venda Rápida</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-4 gap-4">
          {/* Busca de Produtos */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Buscar Produto</Text>
            <TextInput
              placeholder="Nome ou SKU"
              value={searchText}
              onChangeText={setSearchText}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Lista de Produtos Disponíveis */}
          {searchText.length > 0 && (
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Produtos ({filteredProducts.length})
              </Text>
              <FlatList
                data={filteredProducts}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => handleAddToCart(item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-surface border border-border rounded-lg p-3 mb-2 flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">{item.name}</Text>
                        <Text className="text-xs text-muted">
                          R$ {item.salePrice.toFixed(2)} • Estoque: {item.currentStock}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleAddToCart(item.id)}
                        className="bg-reluiz-primary rounded-lg px-3 py-2"
                      >
                        <Text className="text-white font-semibold text-sm">+</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                )}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Carrinho */}
          {cart.length > 0 && (
            <View className="gap-3 mt-4 border-t border-border pt-4">
              <Text className="text-sm font-semibold text-foreground">Carrinho ({cart.length})</Text>
              <FlatList
                data={cart}
                keyExtractor={(item) => item.productId}
                renderItem={({ item }) => (
                  <View className="bg-surface border border-border rounded-lg p-3 mb-2">
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="font-semibold text-foreground flex-1">{item.productName}</Text>
                      <Pressable onPress={() => handleRemoveFromCart(item.productId)}>
                        <Text className="text-reluiz-error font-bold">✕</Text>
                      </Pressable>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <Text className="text-xs text-muted">
                        R$ {item.unitPrice.toFixed(2)} × {item.quantity}
                      </Text>
                      <View className="flex-row items-center gap-2 bg-background rounded px-2 py-1">
                        <Pressable onPress={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>
                          <Text className="text-reluiz-primary font-bold">−</Text>
                        </Pressable>
                        <Text className="text-foreground font-semibold w-6 text-center">
                          {item.quantity}
                        </Text>
                        <Pressable onPress={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>
                          <Text className="text-reluiz-primary font-bold">+</Text>
                        </Pressable>
                      </View>
                    </View>
                    <Text className="text-sm font-semibold text-reluiz-success mt-2">
                      Subtotal: R$ {item.subtotal.toFixed(2)}
                    </Text>
                  </View>
                )}
                scrollEnabled={false}
              />

              {/* Resumo */}
              <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                <View className="flex-row justify-between">
                  <Text className="text-foreground">Total:</Text>
                  <Text className="font-bold text-foreground">R$ {cartTotal.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-foreground">Custo:</Text>
                  <Text className="font-bold text-foreground">R$ {cartCost.toFixed(2)}</Text>
                </View>
                <View className="border-t border-border pt-2 flex-row justify-between">
                  <Text className="text-foreground font-semibold">Lucro:</Text>
                  <Text className="font-bold text-reluiz-success">R$ {cartProfit.toFixed(2)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-foreground text-xs">Margem:</Text>
                  <Text className="font-bold text-reluiz-success text-xs">{profitMargin.toFixed(1)}%</Text>
                </View>
              </View>

              {/* Botão Finalizar */}
              <Pressable
                onPress={handleCompleteSale}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-reluiz-success rounded-lg py-4"
              >
                <Text className="text-white font-bold text-center text-lg">
                  Finalizar Venda
                </Text>
              </Pressable>
            </View>
          )}

          {state.products.length === 0 && (
            <View className="flex-1 items-center justify-center mt-8">
              <Text className="text-lg font-semibold text-foreground mb-2">
                Nenhum produto disponível
              </Text>
              <Text className="text-sm text-muted">
                Crie produtos no módulo de Estoque
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
