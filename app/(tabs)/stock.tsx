import { ScrollView, View, Text, Pressable, ActivityIndicator, FlatList, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { ProductCard } from '@/components/product-card';
import { BackButton } from '@/components/back-button';
import { SearchBar } from '@/components/search-bar';
import { DeleteConfirmationModal } from '@/components/delete-confirmation-modal';
import { ProductFormModal } from '@/components/product-form-modal';
import { QuickRestockModal } from '@/components/quick-restock-modal';
import { useBusiness } from '@/lib/business-context';
import { useExportReports } from '@/hooks/use-export-reports';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';
import { StockType, Product } from '@/shared/types';

export default function StockScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const { exportStockCSV, exportStockPDF } = useExportReports();
  const [filterStatus, setFilterStatus] = useState<'all' | 'critical' | 'low' | 'ok'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [productToDelete, setProductToDelete] = useState<{ id: string; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'products' | 'inputs'>('products');
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [restockModalVisible, setRestockModalVisible] = useState(false);
  const [productToRestock, setProductToRestock] = useState<Product | null>(null);

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const allProducts = state.products.filter((product) => product.stockType === StockType.PRODUCT);
  const allInputs = state.products.filter((product) => product.stockType === StockType.RAW_MATERIAL);

  const filteredProducts = (activeTab === 'products' ? allProducts : allInputs).filter((product) => {
    const matchesStatus = (
      filterStatus === 'all' ||
      (filterStatus === 'critical' && product.currentStock <= 0) ||
      (filterStatus === 'low' && product.currentStock > 0 && product.currentStock <= product.minimumStock) ||
      (filterStatus === 'ok' && product.currentStock > product.minimumStock)
    );
    
    const matchesSearch = searchQuery === '' || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const handleDeleteProduct = (productId: string, productName: string) => {
    setProductToDelete({ id: productId, name: productName });
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (productToDelete) {
      dispatch({ type: 'DELETE_PRODUCT', payload: productToDelete.id });
      setDeleteModalVisible(false);
      setProductToDelete(null);
    }
  };

  const handleEditProduct = (productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    if (product) {
      setEditingProduct(product);
      setFormModalVisible(true);
    }
  };

  const handleViewHistory = (productId: string) => {
    Alert.alert('Histórico', 'Funcionalidade de histórico em desenvolvimento');
  };

  const handleQuickRestock = (productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    if (product) {
      setProductToRestock(product);
      setRestockModalVisible(true);
    }
  };

  const handleRestockSubmit = (quantity: number) => {
    if (productToRestock) {
      dispatch({
        type: 'UPDATE_PRODUCT',
        payload: {
          ...productToRestock,
          currentStock: productToRestock.currentStock + quantity,
          updatedAt: new Date(),
        } as Product,
      });
      Alert.alert('Sucesso', `Adicionado ${quantity} unidades ao estoque de ${productToRestock.name}`);
      setRestockModalVisible(false);
      setProductToRestock(null);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormModalVisible(true);
  };

  const handleSubmitProduct = (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingProduct) {
      dispatch({
        type: 'UPDATE_PRODUCT',
        payload: {
          ...productData,
          id: editingProduct.id,
          createdAt: editingProduct.createdAt,
          updatedAt: new Date(),
        } as Product,
      });
    } else {
      dispatch({
        type: 'ADD_PRODUCT',
        payload: {
          ...productData,
          id: `prod-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as Product,
      });
    }
    setFormModalVisible(false);
    setEditingProduct(null);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-origo-primary px-6 py-6 flex-row items-center justify-between">
          <BackButton fallbackRoute="/(tabs)" />
          <View className="flex-1 ml-4">
            <Text className="text-white text-2xl font-bold">Estoque</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {allProducts.length} produtos • {allInputs.length} insumos
            </Text>
          </View>
          <Pressable
            onPress={handleAddProduct}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className="bg-white rounded-lg px-4 py-2"
          >
            <Text className="text-origo-primary font-semibold">+ Novo</Text>
          </Pressable>
        </View>

        {/* Abas */}
        <View className="px-4 py-4 flex-row gap-2 bg-surface rounded-lg mx-4 my-2">
          <Pressable
            onPress={() => setActiveTab('products')}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className={`flex-1 py-2 rounded-lg items-center ${
              activeTab === 'products' ? 'bg-origo-primary' : ''
            }`}
          >
            <Text className={`font-semibold ${activeTab === 'products' ? 'text-white' : 'text-foreground'}`}>
              📦 Produtos ({allProducts.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('inputs')}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className={`flex-1 py-2 rounded-lg items-center ${
              activeTab === 'inputs' ? 'bg-origo-primary' : ''
            }`}
          >
            <Text className={`font-semibold ${activeTab === 'inputs' ? 'text-white' : 'text-foreground'}`}>
              🧪 Insumos ({allInputs.length})
            </Text>
          </Pressable>
        </View>

        {/* Busca */}
        <View className="px-4 py-4">
          <SearchBar
            placeholder="Buscar por nome ou SKU..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filtros */}
        <View className="px-4 py-4 gap-3">
          <Text className="text-sm font-semibold text-foreground">Filtrar por Status</Text>
          <View className="flex-row gap-2">
            {(['all', 'critical', 'low', 'ok'] as const).map((status) => (
              <Pressable
                key={status}
                onPress={() => setFilterStatus(status)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <View
                  className={`px-4 py-2 rounded-full ${
                    filterStatus === status
                      ? 'bg-origo-primary'
                      : 'bg-surface border border-border'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      filterStatus === status
                        ? 'text-white'
                        : 'text-foreground'
                    }`}
                  >
                    {status === 'all' ? 'Todos' : status === 'critical' ? 'Crítico' : status === 'low' ? 'Baixo' : 'OK'}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Lista de Produtos */}
        <View className="flex-1 px-4 pb-4">
          {filteredProducts.length > 0 ? (
            <FlatList
              data={filteredProducts}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ProductCard
                  product={item}
                  onEdit={() => handleEditProduct(item.id)}
                  onHistory={() => handleViewHistory(item.id)}
                  onDelete={() => handleDeleteProduct(item.id, item.name)}
                  onQuickRestock={() => handleQuickRestock(item.id)}
                />
              )}
              scrollEnabled={false}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-lg font-semibold text-foreground mb-2">
                Nenhum produto encontrado
              </Text>
              <Text className="text-sm text-muted mb-6">
                Crie seu primeiro produto para começar
              </Text>
              <Pressable
                onPress={handleAddProduct}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-origo-primary rounded-lg px-6 py-3"
              >
                <Text className="text-white font-semibold">Criar Produto</Text>
              </Pressable>
            </View>
          )}

          {/* Botões de Exportação */}
          {filteredProducts.length > 0 && (
            <View className="gap-3 mt-6 pb-6">
              <Text className="text-xl font-bold text-foreground">
                Exportar Estoque
              </Text>
              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => exportStockCSV()}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-origo-primary rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">CSV</Text>
                </Pressable>
                <Pressable
                  onPress={() => exportStockPDF()}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-blue-600 rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">PDF</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal de Confirmação */}
      <DeleteConfirmationModal
        visible={deleteModalVisible}
        title="Deletar Produto"
        message={`Tem certeza que deseja deletar "${productToDelete?.name}"?`}
        itemName={productToDelete?.name || ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalVisible(false)}
      />

      {/* Modal de Formulário */}
      <ProductFormModal
        visible={formModalVisible}
        onClose={() => {
          setFormModalVisible(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSubmitProduct}
        initialProduct={editingProduct || undefined}
        isEditing={!!editingProduct}
      />

      {/* Modal de Reposição Rápida */}
      <QuickRestockModal
        visible={restockModalVisible}
        product={productToRestock}
        onClose={() => {
          setRestockModalVisible(false);
          setProductToRestock(null);
        }}
        onSubmit={handleRestockSubmit}
      />
    </ScreenContainer>
  );
}
