import { ScrollView, View, Text, Pressable, ActivityIndicator, FlatList, TextInput } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { SearchBar } from '@/components/search-bar';
import { CustomerFormModal } from '@/components/customer-form-modal';
import { useBusiness } from '@/lib/business-context';
import { useColors } from '@/hooks/use-colors';
import { formatCurrency } from '@/lib/validation';
import { useState, useMemo } from 'react';
import { Link } from 'expo-router';
import { Customer } from '@/shared/types';

export default function CustomersScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'spent' | 'frequency' | 'recent'>('spent');
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  if (state.isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }



  // Calcular dados dos clientes a partir das vendas
  const customerStats = useMemo(() => {
    const stats: Record<string, {
      name: string;
      totalSpent: number;
      purchaseCount: number;
      averageTicket: number;
      lastPurchaseAt: Date;
      sales: typeof state.sales;
    }> = {};

    state.sales.forEach((sale) => {
      const customerId = sale.customerId || 'unknown';
      const customerName = sale.customerId ? `Cliente ${customerId.slice(0, 8)}` : 'Sem Cliente';

      if (!stats[customerId]) {
        stats[customerId] = {
          name: customerName,
          totalSpent: 0,
          purchaseCount: 0,
          averageTicket: 0,
          lastPurchaseAt: new Date(sale.createdAt),
          sales: [],
        };
      }

      stats[customerId].totalSpent += sale.total;
      stats[customerId].purchaseCount += 1;
      stats[customerId].averageTicket = stats[customerId].totalSpent / stats[customerId].purchaseCount;
      stats[customerId].lastPurchaseAt = new Date(sale.createdAt) > stats[customerId].lastPurchaseAt
        ? new Date(sale.createdAt)
        : stats[customerId].lastPurchaseAt;
      stats[customerId].sales.push(sale);
    });

    return Object.entries(stats).map(([id, data]) => ({
      id,
      ...data,
    }));
  }, [state.sales]);

  // Filtrar e ordenar clientes
  const filteredCustomers = useMemo(() => {
    let filtered = customerStats.filter((customer) =>
      customer.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === 'spent') {
      filtered.sort((a, b) => b.totalSpent - a.totalSpent);
    } else if (sortBy === 'frequency') {
      filtered.sort((a, b) => b.purchaseCount - a.purchaseCount);
    } else if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.lastPurchaseAt).getTime() - new Date(a.lastPurchaseAt).getTime());
    }

    return filtered;
  }, [customerStats, searchQuery, sortBy]);

  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setFormModalVisible(true);
  };

  const handleSubmitCustomer = (customerData: Omit<Customer, 'id' | 'createdAt' | 'totalSpent' | 'totalPurchases' | 'averageTicket'>) => {
    dispatch({
      type: 'ADD_CUSTOMER',
      payload: {
        ...customerData,
        id: `cust-${Date.now()}`,
        createdAt: new Date(),
        totalSpent: 0,
        totalPurchases: 0,
        averageTicket: 0,
      } as Customer,
    });
    setFormModalVisible(false);
    setEditingCustomer(null);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center justify-between">
          <View className="flex-row items-center gap-4 flex-1">
            <BackButton fallbackRoute="/(tabs)" />
            <View className="flex-1">
              <Text className="text-white text-2xl font-bold">Clientes</Text>
              <Text className="text-blue-100 text-sm mt-1">
                Análise de clientes e histórico de compras
              </Text>
            </View>
          </View>
          <Pressable
            onPress={handleAddCustomer}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className="bg-white rounded-lg px-4 py-2"
          >
            <Text className="text-reluiz-primary font-semibold">+ Novo</Text>
          </Pressable>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo de Clientes */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo</Text>
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Total de Clientes</Text>
                <Text className="text-2xl font-bold text-foreground">
                  {filteredCustomers.length}
                </Text>
              </View>
              <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                <Text className="text-xs text-muted mb-1">Faturamento</Text>
                <Text className="text-xl font-bold text-reluiz-success">
                  {formatCurrency(filteredCustomers.reduce((sum, c) => sum + c.totalSpent, 0))}
                </Text>
              </View>
            </View>
          </View>

          {/* Busca e Filtros */}
          <View className="gap-3">
            <SearchBar
              placeholder="Buscar cliente..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <View className="flex-row gap-2">
              {(['spent', 'frequency', 'recent'] as const).map((sort) => (
                <Pressable
                  key={sort}
                  onPress={() => setSortBy(sort)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View
                    className={`px-3 py-2 rounded-full ${
                      sortBy === sort
                        ? 'bg-reluiz-primary'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        sortBy === sort
                          ? 'text-white'
                          : 'text-foreground'
                      }`}
                    >
                      {sort === 'spent' ? 'Maior Gasto' : sort === 'frequency' ? 'Mais Frequente' : 'Recente'}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Lista de Clientes */}
          {filteredCustomers.length > 0 ? (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">
                Ranking de Clientes
              </Text>
              <FlatList
                data={filteredCustomers}
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => (
                  <Pressable
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center gap-4 mb-2">
                        {/* Posição */}
                        <View className="w-10 h-10 bg-reluiz-primary rounded-full items-center justify-center">
                          <Text className="text-white font-bold text-sm">
                            {index + 1}
                          </Text>
                        </View>

                        {/* Informações */}
                        <View className="flex-1">
                          <Text className="font-semibold text-foreground text-base">
                            {item.name}
                          </Text>
                          <View className="flex-row gap-2 mt-1">
                            <Text className="text-xs text-muted">
                              {item.purchaseCount} compra{item.purchaseCount !== 1 ? 's' : ''}
                            </Text>
                            <Text className="text-xs text-muted">•</Text>
                            <Text className="text-xs text-muted">
                              Ticket: {formatCurrency(item.averageTicket)}
                            </Text>
                          </View>
                        </View>

                        {/* Total Gasto */}
                        <View className="items-end">
                          <Text className="text-lg font-bold text-reluiz-success">
                            {formatCurrency(item.totalSpent)}
                          </Text>
                          <Text className="text-xs text-muted mt-1">
                            total gasto
                          </Text>
                        </View>
                    </View>
                  </Pressable>
                )}
                scrollEnabled={false}
              />
            </View>
          ) : (
            <View className="bg-surface border border-border rounded-lg p-6 items-center gap-3">
              <Text className="text-lg font-semibold text-foreground">
                Nenhum cliente encontrado
              </Text>
              <Text className="text-sm text-muted text-center">
                Registre vendas para que os clientes apareçam aqui.
              </Text>
            </View>
          )}

          {/* Insights sobre Clientes */}
          {filteredCustomers.length > 0 && (
            <View className="gap-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
              <Text className="font-semibold text-foreground">💡 Insights sobre Clientes</Text>
              <View className="gap-2">
                {filteredCustomers[0] && (
                  <Text className="text-sm text-foreground">
                    • Seu melhor cliente é {filteredCustomers[0].name} com {formatCurrency(filteredCustomers[0].totalSpent)} em compras.
                  </Text>
                )}
                {filteredCustomers.length > 1 && (
                  <Text className="text-sm text-foreground">
                    • Você tem {filteredCustomers.length} cliente(s) registrado(s). Quanto mais clientes, menor o risco.
                  </Text>
                )}
                {filteredCustomers.filter((c) => c.purchaseCount >= 3).length > 0 && (
                  <Text className="text-sm text-foreground">
                    • {filteredCustomers.filter((c) => c.purchaseCount >= 3).length} cliente(s) é/são recorrente(s). Invista em retenção!
                  </Text>
                )}
              </View>
            </View>
          )}

          <View className="h-6" />
        </View>
      </ScrollView>

      {/* Modal de Formulário */}
      <CustomerFormModal
        visible={formModalVisible}
        onClose={() => {
          setFormModalVisible(false);
          setEditingCustomer(null);
        }}
        onSubmit={handleSubmitCustomer}
        initialCustomer={editingCustomer || undefined}
        isEditing={!!editingCustomer}
      />
    </ScreenContainer>
  );
}
