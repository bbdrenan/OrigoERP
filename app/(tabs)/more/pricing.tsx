import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useRouter } from 'expo-router';
import { PLANS, type PlanType, hasActivePlan, getUserPlan } from '@/lib/stripe-service';

export default function PricingScreen() {
  const colors = useColors();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('pro');
  const [loading, setLoading] = useState(false);
  const [userPlan, setUserPlan] = useState<PlanType | null>(null);
  const [hasActive, setHasActive] = useState(false);

  useEffect(() => {
    checkUserSubscription();
  }, []);

  async function checkUserSubscription() {
    try {
      const userId = 'user-123';
      const plan = await getUserPlan(userId);
      const active = await hasActivePlan(userId);
      setUserPlan(plan);
      setHasActive(active);
    } catch (error) {
      console.error('Erro ao verificar assinatura:', error);
    }
  }

  async function handleCheckout() {
    setLoading(true);
    try {
      console.log(`Iniciando checkout para plano: ${selectedPlan}`);
    } catch (error) {
      console.error('Erro ao iniciar checkout:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Planos e Precos</Text>
          <Text className="text-blue-100 text-sm mt-1">Escolha o plano ideal para seu negocio</Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          {/* Planos */}
          <View className="gap-4">
            {Object.entries(PLANS).map(([key, plan]) => {
              const isSelected = selectedPlan === key;
              const isCurrentPlan = userPlan === key;

              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => setSelectedPlan(key as PlanType)}
                  activeOpacity={0.7}
                  className={`rounded-2xl p-6 border-2 ${
                    isSelected
                      ? `border-reluiz-primary bg-reluiz-primary bg-opacity-5`
                      : `border-border bg-surface`
                  }`}
                >
                  {/* Badge de plano atual */}
                  {isCurrentPlan && (
                    <View className="mb-3">
                      <Text className="text-xs font-semibold text-reluiz-primary bg-reluiz-primary bg-opacity-10 px-3 py-1 rounded-full w-fit">
                        Plano Atual
                      </Text>
                    </View>
                  )}

                  {/* Nome e preco */}
                  <View className="mb-4">
                    <Text className="text-2xl font-bold text-foreground">{plan.name}</Text>
                    <View className="flex-row items-baseline mt-2">
                      <Text className="text-4xl font-bold text-reluiz-primary">
                        R$ {(plan.price / 100).toFixed(2)}
                      </Text>
                      <Text className="text-base text-muted ml-2">/mes</Text>
                    </View>
                  </View>

                  {/* Features */}
                  <View className="gap-2 mb-4">
                    {plan.features.map((feature, index) => (
                      <View key={index} className="flex-row items-center">
                        <Text className="text-reluiz-primary mr-2">✓</Text>
                        <Text className="text-sm text-foreground">{feature}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Botao de acao */}
                  {isCurrentPlan ? (
                    <View className="bg-reluiz-primary bg-opacity-10 py-3 rounded-lg">
                      <Text className="text-center text-reluiz-primary font-semibold">
                        Plano Ativo
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={handleCheckout}
                      disabled={loading}
                      activeOpacity={0.8}
                      className={`py-3 rounded-lg ${
                        isSelected ? 'bg-reluiz-primary' : 'bg-border'
                      }`}
                    >
                      {loading ? (
                        <ActivityIndicator
                          color={isSelected ? colors.background : colors.foreground}
                        />
                      ) : (
                        <Text
                          className={`text-center font-semibold ${
                            isSelected ? 'text-white' : 'text-foreground'
                          }`}
                        >
                          Assinar
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* FAQ */}
          <View className="bg-surface rounded-2xl p-6 mt-4">
            <Text className="text-xl font-bold text-foreground mb-4">Duvidas Frequentes</Text>

            <View className="gap-4">
              <View>
                <Text className="font-semibold text-foreground mb-2">Posso trocar de plano?</Text>
                <Text className="text-sm text-muted">
                  Sim, voce pode fazer upgrade ou downgrade a qualquer momento. A mudanca sera
                  refletida na proxima cobranca.
                </Text>
              </View>

              <View>
                <Text className="font-semibold text-foreground mb-2">Existe periodo de teste?</Text>
                <Text className="text-sm text-muted">
                  Oferecemos 7 dias de teste gratuito para todos os planos. Nenhum cartao de
                  credito necessario.
                </Text>
              </View>

              <View>
                <Text className="font-semibold text-foreground mb-2">Como cancelar?</Text>
                <Text className="text-sm text-muted">
                  Voce pode cancelar sua assinatura a qualquer momento. Seu acesso continuara ate
                  o final do periodo de cobranca.
                </Text>
              </View>
            </View>
          </View>

          {/* Nota sobre pagamento */}
          <View className="bg-warning bg-opacity-10 border border-warning rounded-lg p-4">
            <Text className="text-sm text-warning font-semibold mb-1">Informacao de Pagamento</Text>
            <Text className="text-xs text-muted">
              Pagamentos processados de forma segura via Stripe. Seu cartao nao sera armazenado em
              nossos servidores.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
