import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useOnboarding } from '@/lib/onboarding-context';

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 1,
    title: '📊 Dashboard Inteligente',
    description: 'Visualize faturamento, lucro e ponto de equilíbrio em tempo real',
    icon: '📊',
    color: '#1E40AF',
  },
  {
    id: 2,
    title: '🧠 Modo Consultor IA',
    description: 'Receba recomendações automáticas para aumentar suas vendas',
    icon: '🧠',
    color: '#7C3AED',
  },
  {
    id: 3,
    title: '🎯 Ponto de Equilíbrio',
    description: 'Simule cenários e veja exatamente quanto precisa vender',
    icon: '🎯',
    color: '#059669',
  },
  {
    id: 4,
    title: '📱 Sincronização Total',
    description: 'Seus dados sincronizados entre celular, tablet e computador',
    icon: '📱',
    color: '#D97706',
  },
];

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  const colors = useColors();
  const { completeOnboarding } = useOnboarding();
  const step = ONBOARDING_STEPS[currentStep];

  const handleNext = async () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      await completeOnboarding();
      router.replace('/(tabs)');
    }
  };

  const handleSkip = async () => {
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 py-12 gap-8">
          {/* Logo */}
          <View className="items-center gap-2">
            <Text className="text-4xl">🎯</Text>
            <Text className="text-2xl font-bold text-foreground">OrigoERP</Text>
          </View>

          {/* Progress Indicator */}
          <View className="gap-2">
            <View className="flex-row gap-2">
              {ONBOARDING_STEPS.map((_, index) => (
                <View
                  key={index}
                  className={`flex-1 h-1 rounded-full ${
                    index <= currentStep ? 'bg-origo-primary' : 'bg-border'
                  }`}
                />
              ))}
            </View>
            <Text className="text-xs text-muted">
              Passo {currentStep + 1} de {ONBOARDING_STEPS.length}
            </Text>
          </View>

          {/* Content */}
          <View className="flex-1 gap-6 items-center justify-center">
            {/* Icon */}
            <View
              className="w-24 h-24 rounded-full items-center justify-center"
              style={{ backgroundColor: step.color + '20' }}
            >
              <Text className="text-6xl">{step.icon}</Text>
            </View>

            {/* Title & Description */}
            <View className="gap-3 items-center">
              <Text className="text-2xl font-bold text-foreground text-center">{step.title}</Text>
              <Text className="text-base text-muted text-center leading-relaxed">
                {step.description}
              </Text>
            </View>

            {/* Feature List (on last step) */}
            {currentStep === ONBOARDING_STEPS.length - 1 && (
              <View className="gap-3 w-full mt-6 bg-surface rounded-lg p-4">
                <Text className="text-sm font-semibold text-foreground">Tudo Incluído no OrigoERP:</Text>
                {[
                  '✓ Gestão de Produtos e Estoque',
                  '✓ Registro de Vendas com Múltiplos Itens',
                  '✓ Indicadores Financeiros Avançados',
                  '✓ Modo Consultor com IA',
                  '✓ Simulador de Cenários (E se...)',
                  '✓ Exportação de Relatórios em PDF',
                  '✓ Sincronização em Nuvem',
                  '✓ Suporte Prioritário',
                ].map((feature, index) => (
                  <Text key={index} className="text-sm text-muted">
                    {feature}
                  </Text>
                ))}
              </View>
            )}
          </View>

          {/* Buttons */}
          <View className="gap-3">
            <Pressable
              onPress={handleNext}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-origo-primary rounded-lg py-4 items-center">
                <Text className="text-white font-semibold text-base">
                  {currentStep === ONBOARDING_STEPS.length - 1 ? 'Começar' : 'Próximo'}
                </Text>
              </View>
            </Pressable>

            {currentStep < ONBOARDING_STEPS.length - 1 && (
              <Pressable
                onPress={handleSkip}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              >
                <View className="py-3 items-center">
                  <Text className="text-muted font-medium">Pular</Text>
                </View>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
