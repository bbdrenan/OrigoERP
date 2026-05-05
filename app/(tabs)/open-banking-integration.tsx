import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface BankAccount {
  id: string;
  bank: string;
  accountNumber: string;
  balance: number;
  connected: boolean;
  lastSync?: string;
}

interface Bank {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
}

export default function OpenBankingIntegrationScreen() {
  const router = useRouter();
  const colors = useColors();

  const [banks, setBanks] = useState<Bank[]>([
    { id: 'bradesco', name: 'Bradesco', icon: '🏦', connected: false },
    { id: 'itau', name: 'Itaú', icon: '🏦', connected: false },
    { id: 'caixa', name: 'Caixa', icon: '🏦', connected: false },
    { id: 'bb', name: 'Banco do Brasil', icon: '🏦', connected: false },
    { id: 'santander', name: 'Santander', icon: '🏦', connected: false },
    { id: 'nubank', name: 'Nubank', icon: '💜', connected: false },
  ]);

  const [accounts, setAccounts] = useState<BankAccount[]>([
    {
      id: '1',
      bank: 'Bradesco',
      accountNumber: '****1234',
      balance: 5000.00,
      connected: true,
      lastSync: '2026-05-05 10:30',
    },
  ]);

  const [syncing, setSyncing] = useState(false);

  const handleConnectBank = (bankId: string) => {
    Alert.alert(
      'Conectar Banco',
      'Você será redirecionado para autenticar com o banco. Continuar?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Conectar',
          onPress: () => {
            setBanks(banks.map(b => (b.id === bankId ? { ...b, connected: true } : b)));
            Alert.alert('Sucesso', 'Banco conectado com sucesso!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleDisconnectBank = (bankId: string) => {
    Alert.alert(
      'Desconectar Banco',
      'Tem certeza que deseja desconectar este banco?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Desconectar',
          onPress: () => {
            setBanks(banks.map(b => (b.id === bankId ? { ...b, connected: false } : b)));
            setAccounts(accounts.filter(a => a.bank !== banks.find(b => b.id === bankId)?.name));
            Alert.alert('Sucesso', 'Banco desconectado!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleSyncTransactions = async () => {
    setSyncing(true);
    try {
      // Simular sincronização
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setAccounts(accounts.map(a => ({
        ...a,
        lastSync: new Date().toLocaleString('pt-BR'),
      })));
      
      Alert.alert('Sucesso', 'Transações sincronizadas com sucesso!');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao sincronizar transações');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setSyncing(false);
    }
  };

  const connectedCount = banks.filter(b => b.connected).length;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Open Banking</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status */}
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-sm text-muted mb-1">Bancos Conectados</Text>
            <Text className="text-3xl font-bold text-primary">{connectedCount}/{banks.length}</Text>
          </View>

          {/* Botão Sincronizar */}
          <Pressable
            onPress={handleSyncTransactions}
            disabled={syncing || connectedCount === 0}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className={`rounded-lg py-3 ${connectedCount > 0 ? 'bg-primary' : 'bg-gray-400'}`}
          >
            <Text className="text-white font-semibold text-center">
              {syncing ? 'Sincronizando...' : 'Sincronizar Transações'}
            </Text>
          </Pressable>

          {/* Contas Conectadas */}
          {accounts.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Contas Conectadas</Text>
              {accounts.map(account => (
                <View key={account.id} className="bg-surface border border-border rounded-lg p-4 gap-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-bold text-foreground">{account.bank}</Text>
                    <View className="bg-green-100 dark:bg-green-900 rounded-full px-3 py-1">
                      <Text className="text-green-700 dark:text-green-100 text-xs font-semibold">✓ Conectada</Text>
                    </View>
                  </View>
                  <Text className="text-sm text-muted">Conta: {account.accountNumber}</Text>
                  <View className="flex-row items-center justify-between mt-2 pt-2 border-t border-border">
                    <Text className="text-sm text-muted">Saldo:</Text>
                    <Text className="text-lg font-bold text-primary">R$ {account.balance.toFixed(2)}</Text>
                  </View>
                  {account.lastSync && (
                    <Text className="text-xs text-muted mt-2">Última sincronização: {account.lastSync}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Bancos Disponíveis */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Bancos Disponíveis</Text>
            {banks.map(bank => (
              <View
                key={bank.id}
                className={`border rounded-lg p-4 flex-row items-center justify-between ${
                  bank.connected
                    ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-center gap-3 flex-1">
                  <Text className="text-3xl">{bank.icon}</Text>
                  <Text className="font-semibold text-foreground">{bank.name}</Text>
                </View>
                <Pressable
                  onPress={() =>
                    bank.connected
                      ? handleDisconnectBank(bank.id)
                      : handleConnectBank(bank.id)
                  }
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className={`rounded px-4 py-2 ${
                    bank.connected
                      ? 'bg-red-500'
                      : 'bg-primary'
                  }`}
                >
                  <Text className="text-white text-xs font-semibold">
                    {bank.connected ? 'Desconectar' : 'Conectar'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">ℹ️ Sobre Open Banking</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              O Open Banking permite que você conecte suas contas bancárias para sincronizar automaticamente transações e extratos, facilitando a reconciliação contábil.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
