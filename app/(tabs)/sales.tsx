import { ScrollView, View, Text, TextInput, Pressable, FlatList, Alert, ActivityIndicator, Modal } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { formatCurrency } from '@/lib/validation';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Sale, SaleItem } from '@/shared/types';

const PAYMENT_METHODS = ['Dinheiro', 'Cartão Débito', 'Cartão Crédito', 'PIX', 'Boleto', 'Cheque'];

export default function SalesScreen() {
  const router = useRouter();
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [searchText, setSearchText] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [discount, setDiscount] = useState('0');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('Dinheiro');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [notes, setNotes] = useState('');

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

    if (product.currentStock <= 0) {
      Alert.alert('Erro', 'Produto sem estoque');
      return;
    }

    const existingItem = cart.find((item) => item.productId === productId);
    const unitCost = product.costPrice;
    const unitPrice = product.salePrice;

    if (existingItem) {
      if (existingItem.quantity >= product.currentStock) {
        Alert.alert('Erro', 'Quantidade excede estoque disponível');
        return;
      }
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
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    if (quantity > product.currentStock) {
      Alert.alert('Erro', `Estoque máximo: ${product.currentStock}`);
      return;
    }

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

  const cartSubtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const discountAmount = (cartSubtotal * parseFloat(discount || '0')) / 100;
  const cartTotal = Math.max(0, cartSubtotal - discountAmount);
  const cartCost = cart.reduce((sum, item) => sum + item.unitCost * item.quantity, 0);
  const cartProfit = cartTotal - cartCost;
  const profitMargin = cartTotal > 0 ? (cartProfit / cartTotal) * 100 : 0;

  const selectedCustomer = selectedCustomerId ? state.customers?.find((c) => c.id === selectedCustomerId) : null;

  const handleCompleteSale = () => {
    if (cart.length === 0) {
      Alert.alert('Erro', 'Adicione produtos ao carrinho');
      return;
    }

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      customerId: selectedCustomerId,
      items: cart,
      subtotal: cartSubtotal,
      discount: discountAmount > 0 ? discountAmount : undefined,
      total: cartTotal,
      totalCost: cartCost,
      totalProfit: cartProfit,
      profitMargin,
      paymentMethod: selectedPaymentMethod,
      notes: notes.trim() || undefined,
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

    Alert.alert(
      'Sucesso',
      `Venda registrada!\n\nTotal: ${formatCurrency(cartTotal)}\nLucro: ${formatCurrency(cartProfit)}\nMargem: ${profitMargin.toFixed(1)}%`
    );
    
    setCart([]);
    setSearchText('');
    setDiscount('0');
    setSelectedCustomerId(undefined);
    setSelectedPaymentMethod('Dinheiro');
    setNotes('');
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-origo-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Venda Rápida</Text>
          </View>
          <Pressable
            onPress={() => router.push('/sales/history')}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View className="bg-white rounded-lg px-3 py-2">
              <Text className="text-origo-primary font-bold text-sm">Histórico</Text>
            </View>
          </Pressable>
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
                    disabled={item.currentStock <= 0}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : item.currentStock <= 0 ? 0.5 : 1 }]}
                  >
                    <View className="bg-surface border border-border rounded-lg p-3 mb-2 flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">{item.name}</Text>
                        <Text className="text-xs text-muted">
                          {formatCurrency(item.salePrice)} • Estoque: {item.currentStock}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleAddToCart(item.id)}
                        disabled={item.currentStock <= 0}
                        className={`rounded-lg px-3 py-2 ${
                          item.currentStock > 0 ? 'bg-origo-primary' : 'bg-gray-400'
                        }`}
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
                        <Text className="text-origo-error font-bold">✕</Text>
                      </Pressable>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <Text className="text-xs text-muted">
                        {formatCurrency(item.unitPrice)} × {item.quantity}
                      </Text>
                      <View className="flex-row items-center gap-2 bg-background rounded px-2 py-1">
                        <Pressable onPress={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>
                          <Text className="text-origo-primary font-bold">−</Text>
                        </Pressable>
                        <Text className="text-foreground font-semibold w-6 text-center">
                          {item.quantity}
                        </Text>
                        <Pressable onPress={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>
                          <Text className="text-origo-primary font-bold">+</Text>
                        </Pressable>
                      </View>
                    </View>
                    <Text className="text-sm font-semibold text-origo-success mt-2">
                      {formatCurrency(item.subtotal)}
                    </Text>
                  </View>
                )}
                scrollEnabled={false}
              />

              {/* Cliente */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Cliente (Opcional)</Text>
                <Pressable
                  onPress={() => setShowCustomerModal(true)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-surface border border-border rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <Text className={selectedCustomer ? 'text-foreground font-semibold' : 'text-muted'}>
                    {selectedCustomer ? selectedCustomer.name : 'Selecione um cliente'}
                  </Text>
                  <Text className="text-muted">›</Text>
                </Pressable>
              </View>

              {/* Desconto */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Desconto (%)</Text>
                <View className="flex-row gap-2">
                  <TextInput
                    placeholder="0"
                    value={discount}
                    onChangeText={setDiscount}
                    keyboardType="decimal-pad"
                    className="flex-1 bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                    placeholderTextColor="#999"
                  />
                  <View className="bg-surface border border-border rounded-lg px-4 py-3 justify-center">
                    <Text className="text-foreground font-semibold">
                      -{formatCurrency(discountAmount)}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Forma de Pagamento */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Forma de Pagamento</Text>
                <Pressable
                  onPress={() => setShowPaymentModal(true)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-surface border border-border rounded-lg px-4 py-3 flex-row items-center justify-between"
                >
                  <Text className="text-foreground font-semibold">{selectedPaymentMethod}</Text>
                  <Text className="text-muted">›</Text>
                </Pressable>
              </View>

              {/* Observações */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Observações (Opcional)</Text>
                <TextInput
                  placeholder="Ex: Entrega em 2 dias"
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={2}
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Resumo */}
              <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                <View className="flex-row justify-between">
                  <Text className="text-foreground">Subtotal:</Text>
                  <Text className="font-bold text-foreground">{formatCurrency(cartSubtotal)}</Text>
                </View>
                {discountAmount > 0 && (
                  <View className="flex-row justify-between">
                    <Text className="text-foreground">Desconto:</Text>
                    <Text className="font-bold text-origo-error">-{formatCurrency(discountAmount)}</Text>
                  </View>
                )}
                <View className="flex-row justify-between">
                  <Text className="text-foreground">Custo:</Text>
                  <Text className="font-bold text-foreground">{formatCurrency(cartCost)}</Text>
                </View>
                <View className="border-t border-border pt-2 flex-row justify-between">
                  <Text className="text-foreground font-semibold">Total:</Text>
                  <Text className="font-bold text-lg text-origo-primary">{formatCurrency(cartTotal)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-foreground font-semibold">Lucro:</Text>
                  <Text className="font-bold text-origo-success">{formatCurrency(cartProfit)}</Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-foreground text-xs">Margem:</Text>
                  <Text className="font-bold text-origo-success text-xs">{profitMargin.toFixed(1)}%</Text>
                </View>
              </View>

              {/* Botão Finalizar */}
              <Pressable
                onPress={handleCompleteSale}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-origo-success rounded-lg py-4"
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

      {/* Modal de Cliente */}
      <Modal
        visible={showCustomerModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowCustomerModal(false)}
      >
        <View className="flex-1 bg-background">
          <View className="bg-origo-primary px-6 py-4 flex-row items-center justify-between">
            <Text className="text-white text-xl font-bold">Selecione Cliente</Text>
            <Pressable onPress={() => setShowCustomerModal(false)}>
              <Text className="text-white text-2xl font-bold">✕</Text>
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-4 py-4">
            <Pressable
              onPress={() => {
                setSelectedCustomerId(undefined);
                setShowCustomerModal(false);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className={`rounded-lg px-4 py-3 mb-2 ${
                !selectedCustomerId ? 'bg-origo-primary' : 'bg-surface border border-border'
              }`}
            >
              <Text className={!selectedCustomerId ? 'text-white font-semibold' : 'text-foreground'}>
                Sem Cliente
              </Text>
            </Pressable>

            {state.customers?.map((customer) => (
              <Pressable
                key={customer.id}
                onPress={() => {
                  setSelectedCustomerId(customer.id);
                  setShowCustomerModal(false);
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`rounded-lg px-4 py-3 mb-2 ${
                  selectedCustomerId === customer.id
                    ? 'bg-origo-primary'
                    : 'bg-surface border border-border'
                }`}
              >
                <Text
                  className={
                    selectedCustomerId === customer.id
                      ? 'text-white font-semibold'
                      : 'text-foreground font-semibold'
                  }
                >
                  {customer.name}
                </Text>
                <Text
                  className={
                    selectedCustomerId === customer.id
                      ? 'text-blue-100 text-xs mt-1'
                      : 'text-muted text-xs mt-1'
                  }
                >
                  {customer.totalPurchases} compra(s) • {formatCurrency(customer.totalSpent)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>

      {/* Modal de Forma de Pagamento */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View className="flex-1 bg-background">
          <View className="bg-origo-primary px-6 py-4 flex-row items-center justify-between">
            <Text className="text-white text-xl font-bold">Forma de Pagamento</Text>
            <Pressable onPress={() => setShowPaymentModal(false)}>
              <Text className="text-white text-2xl font-bold">✕</Text>
            </Pressable>
          </View>

          <ScrollView className="flex-1 px-4 py-4">
            {PAYMENT_METHODS.map((method) => (
              <Pressable
                key={method}
                onPress={() => {
                  setSelectedPaymentMethod(method);
                  setShowPaymentModal(false);
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`rounded-lg px-4 py-3 mb-2 ${
                  selectedPaymentMethod === method
                    ? 'bg-origo-primary'
                    : 'bg-surface border border-border'
                }`}
              >
                <Text
                  className={
                    selectedPaymentMethod === method
                      ? 'text-white font-semibold'
                      : 'text-foreground font-semibold'
                  }
                >
                  {method}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
