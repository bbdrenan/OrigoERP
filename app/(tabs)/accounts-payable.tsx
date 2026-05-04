import { ScrollView, View, Text, Pressable, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState, useMemo } from 'react';

interface AccountPayable {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  supplierName?: string;
  paidAmount: number;
}

export default function AccountsPayableScreen() {
  const colors = useColors();
  const [accounts, setAccounts] = useState<AccountPayable[]>([
    {
      id: '1',
      description: 'Compra de estoque',
      amount: 3000,
      dueDate: '2026-05-20',
      status: 'pending',
      supplierName: 'Fornecedor ABC',
      paidAmount: 0,
    },
    {
      id: '2',
      description: 'Aluguel do mês',
      amount: 2000,
      dueDate: '2026-05-05',
      status: 'paid',
      supplierName: 'Imobiliária XYZ',
      paidAmount: 2000,
    },
    {
      id: '3',
      description: 'Serviço de consultoria',
      amount: 1500,
      dueDate: '2026-04-25',
      status: 'overdue',
      supplierName: 'Consultor Silva',
      paidAmount: 0,
    },
  ]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const stats = useMemo(() => {
    const total = accounts.reduce((sum, a) => sum + a.amount, 0);
    const paid = accounts.reduce((sum, a) => sum + a.paidAmount, 0);
    const pending = total - paid;
    const overdue = accounts
      .filter((a) => a.status === 'overdue')
      .reduce((sum, a) => sum + (a.amount - a.paidAmount), 0);

    return { total, paid, pending, overdue };
  }, [accounts]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-50 border-green-300';
      case 'partial':
        return 'bg-yellow-50 border-yellow-300';
      case 'overdue':
        return 'bg-red-50 border-red-300';
      case 'pending':
        return 'bg-blue-50 border-blue-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return '✅ Pago';
      case 'partial':
        return '⚠️ Parcial';
      case 'overdue':
        return '🔴 Vencido';
      case 'pending':
        return '⏳ Pendente';
      default:
        return status;
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/financial" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Contas a Pagar</Text>
            <Text className="text-blue-100 text-sm mt-1">Fornecedores que você deve</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Resumo</Text>

            <View className="grid gap-2">
              <View className="flex-row gap-2">
                <View className="flex-1 bg-blue-50 border border-blue-300 rounded-lg p-3">
                  <Text className="text-xs text-muted">Total</Text>
                  <Text className="text-lg font-bold text-reluiz-primary mt-1">
                    {formatCurrency(stats.total)}
                  </Text>
                </View>
                <View className="flex-1 bg-green-50 border border-green-300 rounded-lg p-3">
                  <Text className="text-xs text-muted">Pago</Text>
                  <Text className="text-lg font-bold text-reluiz-success mt-1">
                    {formatCurrency(stats.paid)}
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-2">
                <View className="flex-1 bg-yellow-50 border border-yellow-300 rounded-lg p-3">
                  <Text className="text-xs text-muted">Pendente</Text>
                  <Text className="text-lg font-bold text-yellow-600 mt-1">
                    {formatCurrency(stats.pending)}
                  </Text>
                </View>
                <View className="flex-1 bg-red-50 border border-red-300 rounded-lg p-3">
                  <Text className="text-xs text-muted">Vencido</Text>
                  <Text className="text-lg font-bold text-red-600 mt-1">
                    {formatCurrency(stats.overdue)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Botão Adicionar */}
          <Pressable
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <View className="bg-reluiz-primary rounded-lg py-3 items-center">
              <Text className="text-white font-bold">+ Adicionar Conta</Text>
            </View>
          </Pressable>

          {/* Lista */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Contas Pendentes</Text>

            {accounts.length > 0 ? (
              <FlatList
                data={accounts}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 ${getStatusColor(item.status)}`}>
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <Text className="text-sm font-bold text-foreground">
                            {item.supplierName}
                          </Text>
                          <Text className="text-xs text-muted mt-1">{item.description}</Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-sm font-bold text-foreground">
                            {formatCurrency(item.amount)}
                          </Text>
                          <Text className="text-xs text-muted mt-1">
                            {getStatusLabel(item.status)}
                          </Text>
                        </View>
                      </View>

                      {/* Progresso de Pagamento */}
                      {item.paidAmount > 0 && (
                        <View className="gap-1 mt-2">
                          <View className="flex-row justify-between">
                            <Text className="text-xs text-muted">
                              Pago: {formatCurrency(item.paidAmount)}
                            </Text>
                            <Text className="text-xs text-muted">
                              {Math.round((item.paidAmount / item.amount) * 100)}%
                            </Text>
                          </View>
                          <View className="bg-gray-200 rounded-full h-2 overflow-hidden">
                            <View
                              className="bg-reluiz-success h-full"
                              style={{ width: `${(item.paidAmount / item.amount) * 100}%` }}
                            />
                          </View>
                        </View>
                      )}

                      {/* Data de Vencimento */}
                      <View className="flex-row justify-between items-center mt-3 pt-3 border-t border-gray-300">
                        <Text className="text-xs text-muted">
                          Vencimento: {new Date(item.dueDate).toLocaleDateString('pt-BR')}
                        </Text>
                        <Pressable
                          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                        >
                          <Text className="text-xs font-bold text-reluiz-primary">
                            Registrar Pagamento
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </Pressable>
                )}
              />
            ) : (
              <View className="items-center justify-center py-12">
                <Text className="text-3xl">📭</Text>
                <Text className="text-lg font-bold text-foreground mt-2">Sem Contas</Text>
                <Text className="text-sm text-muted text-center mt-1">
                  Nenhuma conta a pagar no momento
                </Text>
              </View>
            )}
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
