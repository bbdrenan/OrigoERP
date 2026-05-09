import { View, Text, FlatList, Pressable, Alert, ScrollView, ActivityIndicator, TextInput } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { DeleteConfirmationModal } from '@/components/delete-confirmation-modal';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { formatCurrency } from '@/lib/validation';
import { useState } from 'react';
import { Sale } from '@/shared/types';

export default function SalesHistoryScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null);
  const [searchText, setSearchText] = useState('');

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const filteredSales = (state.sales || []).filter((sale) => {
    const customer = state.customers?.find((c) => c.id === sale.customerId);
    const customerName = customer?.name || 'Cliente Desconhecido';
    return (
      customerName.toLowerCase().includes(searchText.toLowerCase()) ||
      sale.id.toLowerCase().includes(searchText.toLowerCase())
    );
  });

  const handleDeleteSale = (sale: Sale) => {
    setSaleToDelete(sale);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (!saleToDelete) return;

    // Devolver produtos ao estoque
    saleToDelete.items.forEach((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (product) {
        dispatch({
          type: 'UPDATE_PRODUCT',
          payload: {
            ...product,
            currentStock: product.currentStock + item.quantity,
            updatedAt: new Date(),
          },
        });
      }
    });

    // Deletar venda
    dispatch({ type: 'DELETE_SALE', payload: saleToDelete.id });

    Alert.alert('Sucesso', `Venda deletada e estoque restaurado!`);
    setDeleteModalVisible(false);
    setSaleToDelete(null);
  };

  const renderSaleCard = ({ item: sale }: { item: Sale }) => {
    const customer = state.customers?.find((c) => c.id === sale.customerId);
    const customerName = customer?.name || 'Cliente Desconhecido';
    const saleDate = new Date(sale.createdAt).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View className="bg-surface rounded-lg p-4 border border-border mb-3">
        {/* Header */}
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-base font-bold text-foreground">{customerName}</Text>
            <Text className="text-xs text-muted">{saleDate}</Text>
          </View>
          <View className="bg-origo-primary rounded-full px-3 py-1">
            <Text className="text-white text-xs font-bold">{sale.items.length} itens</Text>
          </View>
        </View>

        {/* Produtos */}
        <View className="bg-background rounded-lg p-3 mb-3">
          {sale.items.map((item, index) => (
            <View key={index} className="flex-row justify-between items-center py-2 border-b border-border last:border-b-0">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">{item.productName}</Text>
                <Text className="text-xs text-muted">{item.quantity}x R$ {item.unitPrice.toFixed(2)}</Text>
              </View>
              <Text className="text-sm font-bold text-origo-primary">R$ {item.subtotal.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Resumo */}
        <View className="gap-2 mb-3 pb-3 border-b border-border">
          <View className="flex-row justify-between items-center">
            <Text className="text-sm text-muted">Subtotal</Text>
            <Text className="text-sm font-semibold text-foreground">R$ {sale.subtotal.toFixed(2)}</Text>
          </View>
          {sale.discount && (
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-muted">Desconto</Text>
              <Text className="text-sm font-semibold text-origo-warning">-R$ {sale.discount.toFixed(2)}</Text>
            </View>
          )}
          <View className="flex-row justify-between items-center">
            <Text className="text-sm font-bold text-foreground">Total</Text>
            <Text className="text-lg font-bold text-origo-primary">R$ {sale.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Detalhes */}
        <View className="gap-2 mb-4">
          <View className="flex-row justify-between items-center">
            <Text className="text-xs text-muted">Modo de Pagamento</Text>
            <Text className="text-xs font-semibold text-foreground">{sale.paymentMethod}</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-xs text-muted">Lucro</Text>
            <Text className="text-xs font-semibold text-origo-success">R$ {sale.totalProfit.toFixed(2)} ({sale.profitMargin.toFixed(1)}%)</Text>
          </View>
          {sale.notes && (
            <View className="flex-row justify-between items-start">
              <Text className="text-xs text-muted">Observações</Text>
              <Text className="text-xs text-foreground flex-1 text-right ml-2">{sale.notes}</Text>
            </View>
          )}
        </View>

        {/* Botão Deletar */}
        <Pressable
          onPress={() => handleDeleteSale(sale)}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        >
          <View className="bg-origo-error rounded-lg py-2">
            <Text className="text-white text-center text-sm font-semibold">🗑️ Deletar Venda</Text>
          </View>
        </Pressable>
      </View>
    );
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
            <Text className="text-white text-2xl font-bold">Histórico de Vendas</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {(state.sales || []).length} vendas registradas
            </Text>
          </View>
        </View>

        {/* Busca */}
        <View className="px-4 py-4">
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Buscar Venda</Text>
            <View className="bg-surface border border-border rounded-lg px-4 py-3 flex-row items-center">
              <Text className="text-xl mr-2">🔍</Text>
              <TextInput
                placeholder="Cliente ou ID da venda"
                value={searchText}
                onChangeText={setSearchText}
                className="flex-1 text-foreground"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>
        </View>

        {/* Lista de Vendas */}
        <View className="flex-1 px-4 pb-4">
          {filteredSales.length === 0 ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-lg font-semibold text-foreground mb-2">
                {(state.sales || []).length === 0 ? 'Nenhuma venda registrada' : 'Nenhuma venda encontrada'}
              </Text>
              <Text className="text-sm text-muted">
                {(state.sales || []).length === 0 ? 'Comece a vender!' : 'Tente outro termo de busca'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredSales}
              renderItem={renderSaleCard}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* Modal de Confirmação */}
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title="Deletar Venda"
        message={`Tem certeza que deseja deletar esta venda? O estoque será restaurado automaticamente.`}
        itemName={saleToDelete?.id || ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalVisible(false)}
      />
    </ScreenContainer>
  );
}
