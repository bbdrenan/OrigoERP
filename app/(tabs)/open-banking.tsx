import { ScrollView, View, Text, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useOpenBanking } from '@/hooks/use-open-banking';
import { useState } from 'react';

export default function OpenBankingScreen() {
  const colors = useColors();
  const { status, accounts, transactions, connectBank, syncBankTransactions } = useOpenBanking();
  const [selectedBank, setSelectedBank] = useState<string | null>(null);

  const banks = [
    { id: 'bradesco', name: '🏦 Bradesco', color: 'bg-red-50 border-red-300' },
    { id: 'itau', name: '🏦 Itaú', color: 'bg-orange-50 border-orange-300' },
    { id: 'caixa', name: '🏦 Caixa', color: 'bg-blue-50 border-blue-300' },
    { id: 'bb', name: '🏦 Banco do Brasil', color: 'bg-yellow-50 border-yellow-300' },
    { id: 'santander', name: '🏦 Santander', color: 'bg-red-100 border-red-400' },
  ];

  const handleConnectBank = async (bankId: string) => {
    try {
      await connectBank(bankId);
      setSelectedBank(bankId);
    } catch (error) {
      console.error('Erro ao conectar:', error);
    }
  };

  const handleSyncTransactions = async (bankId: string) => {
    try {
      await syncBankTransactions(bankId);
    } catch (error) {
      console.error('Erro ao sincronizar:', error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Open Banking</Text>
            <Text className="text-blue-100 text-sm mt-1">Conecte seus bancos</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status */}
          <View className="bg-surface border border-border rounded-lg p-4 gap-2">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-muted">Bancos Conectados:</Text>
              <Text className="text-lg font-bold text-reluiz-primary">{status.connectedBanks}</Text>
            </View>
            {status.lastSyncTime && (
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Último sync:</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {status.lastSyncTime.toLocaleString('pt-BR')}
                </Text>
              </View>
            )}
          </View>

          {/* Contas Conectadas */}
          {accounts.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Contas Conectadas</Text>

              <FlatList
                data={accounts}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-green-50 border border-green-300 rounded-lg p-4 mb-2 gap-2">
                    <View className="flex-row justify-between items-start">
                      <View>
                        <Text className="text-sm font-bold text-foreground">
                          {item.bank.toUpperCase()}
                        </Text>
                        <Text className="text-xs text-muted mt-1">
                          Conta: {item.accountNumber}
                        </Text>
                      </View>
                      <Text className="text-lg font-bold text-green-700">
                        {formatCurrency(item.balance)}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => handleSyncTransactions(item.id)}
                      disabled={status.isLoading}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    >
                      <View className="bg-green-700 rounded py-2 items-center flex-row justify-center gap-2">
                        {status.isLoading && <ActivityIndicator color="white" size="small" />}
                        <Text className="text-white text-sm font-bold">
                          {status.isLoading ? 'Sincronizando...' : '🔄 Sincronizar'}
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                )}
              />
            </View>
          )}

          {/* Conectar Novos Bancos */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Conectar Banco</Text>

            <FlatList
              data={banks}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => {
                const isConnected = accounts.some((acc) => acc.bank === item.id);

                return (
                  <Pressable
                    onPress={() => handleConnectBank(item.id)}
                    disabled={isConnected || status.isConnecting}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className={`border rounded-lg p-4 mb-2 ${item.color}`}>
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-bold text-foreground">{item.name}</Text>
                        {isConnected ? (
                          <View className="bg-green-500 rounded-full px-2 py-1">
                            <Text className="text-xs font-bold text-white">✓ Conectado</Text>
                          </View>
                        ) : (
                          <View className="bg-gray-300 rounded-full px-2 py-1">
                            <Text className="text-xs font-bold text-white">Conectar</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </Pressable>
                );
              }}
            />
          </View>

          {/* Transações Sincronizadas */}
          {transactions.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Transações Recentes</Text>

              <FlatList
                data={transactions.slice(0, 5)}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-surface border border-border rounded-lg p-3 mb-2 flex-row justify-between items-center">
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        {item.description}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {item.date} • {item.category}
                      </Text>
                    </View>
                    <Text
                      className={`text-sm font-bold ${
                        item.type === 'credit' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.type === 'credit' ? '+' : '-'} {formatCurrency(item.amount)}
                    </Text>
                  </View>
                )}
              />
            </View>
          )}

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre Open Banking</Text>
            <Text className="text-xs text-blue-700">
              Conecte suas contas bancárias para sincronizar transações automaticamente. Seus dados são criptografados e seguros.
            </Text>
          </View>

          <View className="bg-green-50 border border-green-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-green-700">✅ Benefícios</Text>
            <Text className="text-xs text-green-700">
              • Sincronização automática de transações{'\n'}
              • Reconciliação com vendas e despesas{'\n'}
              • Fluxo de caixa em tempo real{'\n'}
              • Detecção de fraudes
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
