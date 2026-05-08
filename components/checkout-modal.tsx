import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useStripePayment, PlanType } from '@/hooks/use-stripe-payment';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export interface CheckoutModalProps {
  visible: boolean;
  planId: PlanType;
  planName: string;
  price: number;
  description: string;
  features: string[];
  onClose: () => void;
  onSuccess?: () => void;
}

export function CheckoutModal({
  visible,
  planId,
  planName,
  price,
  description,
  features,
  onClose,
  onSuccess,
}: CheckoutModalProps) {
  const colors = useColors();
  const { createCheckout, confirmPayment, isLoading, error } = useStripePayment();
  const [step, setStep] = useState<'review' | 'processing' | 'success'>('review');

  const handleStartCheckout = async () => {
    try {
      setStep('processing');
      const result = await createCheckout(planId);

      if (result.url) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        await confirmPayment(result.sessionId);
        setStep('success');
      }
    } catch (err) {
      Alert.alert('Erro', error || 'Falha ao processar pagamento');
      setStep('review');
    }
  };

  const handleClose = () => {
    setStep('review');
    onClose();
  };

  const handleSuccess = () => {
    setStep('review');
    onSuccess?.();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50">
        <View
          className="flex-1 mt-auto rounded-t-3xl bg-background"
          style={{ maxHeight: '90%' }}
        >
          <View className="flex-row items-center justify-between p-4 border-b border-border">
            <Text className="text-lg font-semibold text-foreground">Upgrade para {planName}</Text>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isLoading}
              className="p-2"
            >
              <Text className="text-2xl text-muted">x</Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 p-4" contentContainerStyle={{ paddingBottom: 20 }}>
            {step === 'review' && (
              <View className="gap-6">
                <View className="bg-surface rounded-xl p-4 gap-2">
                  <Text className="text-2xl font-bold text-foreground">
                    R$ {(price / 100).toFixed(2)}
                  </Text>
                  <Text className="text-sm text-muted">/mes</Text>
                  <Text className="text-base text-foreground mt-2">{description}</Text>
                </View>

                <View className="gap-3">
                  <Text className="text-base font-semibold text-foreground">Incluido neste plano:</Text>
                  {features.map((feature, idx) => (
                    <View key={idx} className="flex-row items-center gap-3">
                      <View
                        className="w-5 h-5 rounded-full bg-primary items-center justify-center"
                      >
                        <Text className="text-white text-xs font-bold">+</Text>
                      </View>
                      <Text className="flex-1 text-sm text-foreground">{feature}</Text>
                    </View>
                  ))}
                </View>

                <View className="bg-surface rounded-lg p-3">
                  <Text className="text-xs text-muted leading-relaxed">
                    Ao continuar, voce concorda com nossos Termos de Servico e Politica de Privacidade.
                    Seu cartao sera cobrado automaticamente a cada mes.
                  </Text>
                </View>
              </View>
            )}

            {step === 'processing' && (
              <View className="flex-1 items-center justify-center gap-4 py-12">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="text-base text-foreground text-center">
                  Processando seu pagamento...
                </Text>
                <Text className="text-sm text-muted text-center">
                  Nao feche este modal
                </Text>
              </View>
            )}

            {step === 'success' && (
              <View className="flex-1 items-center justify-center gap-4 py-12">
                <View
                  className="w-16 h-16 rounded-full bg-success/20 items-center justify-center"
                >
                  <Text className="text-3xl">+</Text>
                </View>
                <Text className="text-xl font-bold text-foreground text-center">
                  Parabens!
                </Text>
                <Text className="text-base text-muted text-center">
                  Seu upgrade para {planName} foi confirmado.
                </Text>
                <Text className="text-sm text-muted text-center">
                  Voce agora tem acesso a todos os recursos premium.
                </Text>
              </View>
            )}
          </ScrollView>

          <View className="flex-row gap-3 p-4 border-t border-border">
            <TouchableOpacity
              onPress={handleClose}
              disabled={isLoading}
              className={cn(
                'flex-1 py-3 rounded-lg border border-border items-center justify-center',
                isLoading && 'opacity-50'
              )}
            >
              <Text className="text-base font-semibold text-foreground">
                {step === 'success' ? 'Fechar' : 'Cancelar'}
              </Text>
            </TouchableOpacity>

            {step === 'review' && (
              <TouchableOpacity
                onPress={handleStartCheckout}
                disabled={isLoading}
                className={cn(
                  'flex-1 py-3 rounded-lg bg-primary items-center justify-center',
                  isLoading && 'opacity-50'
                )}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-base font-semibold text-background">
                    Continuar
                  </Text>
                )}
              </TouchableOpacity>
            )}

            {step === 'success' && (
              <TouchableOpacity
                onPress={handleSuccess}
                className="flex-1 py-3 rounded-lg bg-primary items-center justify-center"
              >
                <Text className="text-base font-semibold text-background">
                  Comecar
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
