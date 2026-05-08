import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { CheckoutModal } from '@/components/checkout-modal';
import { useColors } from '@/hooks/use-colors';
import { useStripePayment, PlanType } from '@/hooks/use-stripe-payment';

const PLAN_DETAILS = {
  starter: {
    name: 'Starter',
    price: 2900,
    description: 'Perfeito para pequenos negocios',
    features: ['Dashboard basico', 'Ate 100 produtos', 'Suporte por email'],
  },
  pro: {
    name: 'Pro',
    price: 7900,
    description: 'Ideal para empresas em crescimento',
    features: ['Dashboard completo', 'Produtos ilimitados', 'Relatorios avancados', 'Modo Consultor', 'Suporte prioritario'],
  },
  enterprise: {
    name: 'Enterprise',
    price: 19900,
    description: 'Solucao completa para grandes empresas',
    features: ['Tudo do Pro', 'Suporte 24/7', 'API customizada', 'Integracao NF-e', 'Permissoes avancadas'],
  },
};

export default function PricingScreen() {
  const colors = useColors();
  const { getUserPlan, checkActiveSubscription } = useStripePayment();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('pro');
  const [showCheckout, setShowCheckout] = useState(false);
  const [userPlan, setUserPlan] = useState<PlanType | null>(null);
  const [hasActiveSub, setHasActiveSub] = useState(false);

  useEffect(() => {
    checkUserSubscription();
  }, []);

  async function checkUserSubscription() {
    try {
      const plan = getUserPlan();
      const active = await checkActiveSubscription();
      setUserPlan(plan);
      setHasActiveSub(active);
    } catch (error) {
      console.error('Erro ao verificar assinatura:', error);
    }
  }

  function handleUpgrade(plan: PlanType) {
    setSelectedPlan(plan);
    setShowCheckout(true);
  }

  function handleCheckoutSuccess() {
    checkUserSubscription();
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-white text-2xl font-bold">Planos e Precos</Text>
          <Text className="text-blue-100 text-sm mt-1">Escolha o plano ideal para seu negocio</Text>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          {/* Planos */}
          <View className="gap-4">
            {(Object.entries(PLAN_DETAILS) as Array<[PlanType, typeof PLAN_DETAILS[PlanType]]>).map(([key, details]) => {
              const isCurrentPlan = userPlan === key;

              return (
                <View
                  key={key}
                  className="rounded-2xl p-6 border-2 border-border bg-surface"
                >
                  {/* Badge de plano atual */}
                  {isCurrentPlan && (
                    <View className="mb-3">
                      <Text className="text-xs font-semibold text-primary bg-primary bg-opacity-10 px-3 py-1 rounded-full w-fit">
                        Plano Atual
                      </Text>
                    </View>
                  )}

                  {/* Nome e preco */}
                  <View className="mb-4">
                    <Text className="text-2xl font-bold text-foreground">{details.name}</Text>
                    <View className="flex-row items-baseline mt-2">
                      <Text className="text-4xl font-bold text-primary">
                        R$ {(details.price / 100).toFixed(2)}
                      </Text>
                      <Text className="text-base text-muted ml-2">/mes</Text>
                    </View>
                    <Text className="text-sm text-muted mt-2">{details.description}</Text>
                  </View>

                  {/* Features */}
                  <View className="gap-2 mb-4">
                    {details.features.map((feature, index) => (
                      <View key={index} className="flex-row items-center">
                        <Text className="text-primary mr-2">+</Text>
                        <Text className="text-sm text-foreground">{feature}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Botao de acao */}
                  {isCurrentPlan ? (
                    <View className="bg-primary bg-opacity-10 py-3 rounded-lg">
                      <Text className="text-center text-primary font-semibold">
                        Plano Ativo
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleUpgrade(key)}
                      activeOpacity={0.8}
                      className="py-3 rounded-lg bg-primary"
                    >
                      <Text className="text-center font-semibold text-white">
                        Assinar
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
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

      {/* Checkout Modal */}
      <CheckoutModal
        visible={showCheckout}
        planId={selectedPlan}
        planName={PLAN_DETAILS[selectedPlan].name}
        price={PLAN_DETAILS[selectedPlan].price}
        description={PLAN_DETAILS[selectedPlan].description}
        features={PLAN_DETAILS[selectedPlan].features}
        onClose={() => setShowCheckout(false)}
        onSuccess={handleCheckoutSuccess}
      />
    </ScreenContainer>
  );
}
