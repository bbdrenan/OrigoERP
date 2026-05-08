import { ScrollView, View, Text, TouchableOpacity, TextInput, FlatList, Alert } from 'react-native';
import { useState, useMemo } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { ErrorBanner } from '@/components/error-banner';
import { LoadingSpinner } from '@/components/loading-spinner';
import { SuccessBanner } from '@/components/success-banner';

interface Sale {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  profit: number;
  date: string;
}

export default function SalesScreen() {
  const colors = useColors();
  const [sales, setSales] = useState<Sale[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    productName: '',
    quantity: '',
    unitPrice: '',
    cost: '',
  });

  const handleAddSale = () => {
    if (!formData.productName || !formData.quantity || !formData.unitPrice || !formData.cost) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    const quantity = parseInt(formData.quantity);
    const unitPrice = parseFloat(formData.unitPrice);
    const cost = parseFloat(formData.cost);
    const total = quantity * unitPrice;
    const profit = (unitPrice - cost) * quantity;

    const newSale: Sale = {
      id: Date.now().toString(),
      productName: formData.productName,
      quantity,
      unitPrice,
      total,
      profit,
      date: new Date().toLocaleDateString('pt-BR'),
    };

    setSales([newSale, ...sales]);
    setFormData({
      productName: '',
      quantity: '',
      unitPrice: '',
      cost: '',
    });
    setShowForm(false);
    setSuccessMessage('Venda registrada com sucesso!');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalProfit = sales.reduce((sum, sale) => sum + sale.profit, 0);
    const totalQuantity = sales.reduce((sum, sale) => sum + sale.quantity, 0);
    const avgProfit = sales.length > 0 ? totalProfit / sales.length : 0;

    return {
      totalRevenue,
      totalProfit,
      totalQuantity,
      avgProfit,
      profitMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0,
    };
  }, [sales]);

  const renderSale = ({ item }: { item: Sale }) => (
    <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-base font-bold text-foreground">{item.productName}</Text>
          <Text className="text-xs text-muted">{item.date}</Text>
        </View>
        <View className="items-end">
          <Text className="text-sm font-semibold text-primary">
            R$ {item.total.toFixed(2)}
          </Text>
          <Text className={`text-xs font-semibold ${item.profit > 0 ? 'text-success' : 'text-error'}`}>
            Lucro: R$ {item.profit.toFixed(2)}
          </Text>
        </View>
      </View>

      <View className="flex-row justify-between">
        <Text className="text-xs text-muted">Qtd: {item.quantity}</Text>
        <Text className="text-xs text-muted">Unit: R$ {item.unitPrice.toFixed(2)}</Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {successMessage && <SuccessBanner message={successMessage} />}

        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold text-foreground">Vendas</Text>
          <TouchableOpacity
            onPress={() => setShowForm(!showForm)}
            className="bg-primary rounded-lg px-4 py-2"
          >
            <Text className="text-white font-semibold">{showForm ? 'Cancelar' : 'Registrar'}</Text>
          </TouchableOpacity>
        </View>

        {/* Estatísticas */}
        <View className="grid grid-cols-2 gap-3 mb-6">
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Faturamento Total</Text>
            <Text className="text-lg font-bold text-foreground">
              R$ {stats.totalRevenue.toFixed(2)}
            </Text>
          </View>

          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Lucro Total</Text>
            <Text className="text-lg font-bold text-success">
              R$ {stats.totalProfit.toFixed(2)}
            </Text>
          </View>

          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Quantidade Vendida</Text>
            <Text className="text-lg font-bold text-foreground">{stats.totalQuantity}</Text>
          </View>

          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Margem de Lucro</Text>
            <Text className="text-lg font-bold text-primary">{stats.profitMargin.toFixed(1)}%</Text>
          </View>
        </View>

        {showForm && (
          <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
            <Text className="text-lg font-bold text-foreground mb-4">Registrar Venda</Text>

            <TextInput
              placeholder="Nome do produto"
              value={formData.productName}
              onChangeText={(text) => setFormData({ ...formData, productName: text })}
              className="bg-background border border-border rounded-lg px-3 py-2 mb-3 text-foreground"
              placeholderTextColor={colors.muted}
            />

            <View className="flex-row gap-2 mb-3">
              <TextInput
                placeholder="Quantidade"
                value={formData.quantity}
                onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
              />
              <TextInput
                placeholder="Preço Unit. (R$)"
                value={formData.unitPrice}
                onChangeText={(text) => setFormData({ ...formData, unitPrice: text })}
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-foreground"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
              />
            </View>

            <TextInput
              placeholder="Custo Unit. (R$)"
              value={formData.cost}
              onChangeText={(text) => setFormData({ ...formData, cost: text })}
              className="w-full bg-background border border-border rounded-lg px-3 py-2 mb-4 text-foreground"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />

            <TouchableOpacity onPress={handleAddSale} className="bg-primary rounded-lg py-3">
              <Text className="text-white font-bold text-center">Registrar Venda</Text>
            </TouchableOpacity>
          </View>
        )}

        {sales.length === 0 ? (
          <View className="flex-1 justify-center items-center py-8">
            <Text className="text-muted text-center">Nenhuma venda registrada</Text>
          </View>
        ) : (
          <>
            <Text className="text-lg font-bold text-foreground mb-3">Histórico de Vendas</Text>
            <FlatList
              data={sales}
              renderItem={renderSale}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
