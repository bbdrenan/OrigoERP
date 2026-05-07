import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useEffect, useState } from 'react';
import { confirmPayment, getUserPlan, PLANS, type PlanType } from '@/lib/stripe-service';

export default function CheckoutSuccessScreen() {
  const router = useRouter();
  const colors = useColors();
  const { sessionId } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [userPlan, setUserPlan] = useState<PlanType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    processCheckout();
  }, [sessionId]);

  async function processCheckout() {
    try {
      if (!sessionId) {
        setError('Session ID nao encontrado');
        setLoading(false);
        return;
      }

      const success = await confirmPayment(sessionId as string);

      if (success) {
        const userId = 'user-123';
        const plan = await getUserPlan(userId);
        setUserPlan(plan);
      } else {
        setError('Erro ao confirmar pagamento. Tente novamente.');
      }
    } catch (err) {
      setError('Erro ao processar pagamento');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const planInfo = userPlan ? PLANS[userPlan] : null;

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-lg text-foreground">Processando seu pagamento...</Text>
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <View className="bg-error bg-opacity-10 border border-error rounded-2xl p-6 mb-6">
          <Text className="text-xl font-bold text-error mb-2">Erro no Pagamento</Text>
          <Text className="text-sm text-foreground">{error}</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/more/pricing')}
          className="bg-reluiz-primary px-6 py-3 rounded-lg w-full"
        >
          <Text className="text-white text-center font-semibold">Voltar para Planos</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Success Header */}
        <View className="bg-gradient-to-b from-green-50 to-green-100 px-6 py-12 items-center">
          <Text className="text-6xl mb-4">✓</Text>
          <Text className="text-3xl font-bold text-foreground mb-2">Pagamento Confirmado!</Text>
          <Text className="text-base text-muted text-center">
            Sua assinatura foi ativada com sucesso
          </Text>
        </View>

        <View className="flex-1 px-6 py-8 gap-6">
          {/* Plano Ativado */}
          {planInfo && (
            <View className="bg-surface border-2 border-reluiz-primary rounded-2xl p-6">
              <Text className="text-sm font-semibold text-reluiz-primary mb-2">
                PLANO ATIVADO
              </Text>
              <Text className="text-3xl font-bold text-foreground mb-2">{planInfo.name}</Text>
              <View className="flex-row items-baseline gap-2 mb-4">
                <Text className="text-2xl font-bold text-reluiz-primary">
                  R$ {(planInfo.price / 100).toFixed(2)}
                </Text>
                <Text className="text-sm text-muted">/mes</Text>
              </View>

              {/* Features */}
              <View className="gap-3">
                <Text className="font-semibold text-foreground mb-2">Recursos Inclusos:</Text>
                {planInfo.features.map((feature, index) => (
                  <View key={index} className="flex-row items-center gap-3">
                    <View className="w-5 h-5 rounded-full bg-reluiz-primary items-center justify-center">
                      <Text className="text-white text-xs font-bold">✓</Text>
                    </View>
                    <Text className="text-sm text-foreground flex-1">{feature}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Proximos Passos */}
          <View className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <Text className="text-lg font-bold text-foreground mb-4">Proximos Passos</Text>

            <View className="gap-4">
              <View className="flex-row gap-3">
                <View className="w-8 h-8 rounded-full bg-reluiz-primary items-center justify-center">
                  <Text className="text-white font-bold">1</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Explore os Recursos</Text>
                  <Text className="text-sm text-muted mt-1">
                    Acesse todas as funcionalidades do seu novo plano
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-3">
                <View className="w-8 h-8 rounded-full bg-reluiz-primary items-center justify-center">
                  <Text className="text-white font-bold">2</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Configure Backup</Text>
                  <Text className="text-sm text-muted mt-1">
                    Ative backup automatico para proteger seus dados
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-3">
                <View className="w-8 h-8 rounded-full bg-reluiz-primary items-center justify-center">
                  <Text className="text-white font-bold">3</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Comece a Usar</Text>
                  <Text className="text-sm text-muted mt-1">
                    Maximize o potencial do seu negocio com ReLuiz
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Info Box */}
          <View className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
            <Text className="font-semibold text-foreground mb-2">Informacoes Importantes</Text>
            <Text className="text-sm text-muted mb-3">
              • Sua proxima cobranca sera em 30 dias
            </Text>
            <Text className="text-sm text-muted mb-3">
              • Voce pode cancelar a qualquer momento
            </Text>
            <Text className="text-sm text-muted">
              • Acesse Mais → Configuracoes para gerenciar sua assinatura
            </Text>
          </View>

          {/* Botoes de Acao */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={() => router.replace('/(tabs)')}
              className="bg-reluiz-primary px-6 py-4 rounded-lg"
            >
              <Text className="text-white text-center font-semibold text-lg">
                Ir para Home
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/(tabs)/more/settings')}
              className="bg-surface border border-border px-6 py-4 rounded-lg"
            >
              <Text className="text-foreground text-center font-semibold text-lg">
                Gerenciar Assinatura
              </Text>
            </TouchableOpacity>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
