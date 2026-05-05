import { ScrollView, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useState } from 'react';

export default function SyncScreen() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState('Nunca');

  const handleSync = async () => {
    setIsSyncing(true);
    // Simular sincronização
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setLastSync(new Date().toLocaleString('pt-BR'));
    setIsSyncing(false);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Sincronização</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Sincronize seus dados com a nuvem
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status de Sincronização */}
          <View className="bg-green-50 rounded-lg p-6 border border-green-300 items-center gap-4">
            <Text className="text-4xl">☁️</Text>
            <View className="items-center gap-2">
              <Text className="text-lg font-bold text-foreground">
                Sincronizado
              </Text>
              <Text className="text-sm text-muted">
                Último sincronismo: {lastSync}
              </Text>
            </View>
          </View>

          {/* Botão de Sincronização */}
          <Pressable
            onPress={handleSync}
            disabled={isSyncing}
            style={({ pressed }) => [{ opacity: pressed && !isSyncing ? 0.8 : 1 }]}
            className="bg-reluiz-primary rounded-lg py-4 items-center"
          >
            {isSyncing ? (
              <ActivityIndicator color="#fff" size="large" />
            ) : (
              <Text className="text-white font-bold text-lg">
                Sincronizar Agora
              </Text>
            )}
          </Pressable>

          {/* Informações */}
          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">
              O que é sincronizado
            </Text>

            <View className="gap-3">
              {[
                { title: 'Vendas', desc: 'Todos os registros de vendas' },
                { title: 'Estoque', desc: 'Produtos e movimentações' },
                { title: 'Clientes', desc: 'Dados de clientes' },
                { title: 'Financeiro', desc: 'Contas e despesas' },
              ].map((item) => (
                <View key={item.title} className="flex-row items-center gap-3 bg-surface border border-border rounded-lg p-3">
                  <Text className="text-2xl">✓</Text>
                  <View className="flex-1">
                    <Text className="font-semibold text-foreground">
                      {item.title}
                    </Text>
                    <Text className="text-xs text-muted mt-1">
                      {item.desc}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              💡 Dica
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Sincronize regularmente para garantir que seus dados estejam sempre atualizados em todos os seus dispositivos.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
