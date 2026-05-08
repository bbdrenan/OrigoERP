import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';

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
    title: '📊 Gestão Completa',
    description: 'Controle produtos, vendas e estoque em um único lugar',
    icon: '📊',
    color: '#3B82F6',
  },
  {
    id: 2,
    title: '🧠 Modo Consultor',
    description: 'Receba insights automáticos para otimizar seu negócio',
    icon: '🧠',
    color: '#8B5CF6',
  },
  {
    id: 3,
    title: '💾 Backup Automático',
    description: 'Seus dados sincronizados e seguros na nuvem',
    icon: '💾',
    color: '#10B981',
  },
  {
    id: 4,
    title: '📱 Acesso em Qualquer Lugar',
    description: 'Gerencie seu negócio do celular, tablet ou computador',
    icon: '📱',
    color: '#F59E0B',
  },
];

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  const colors = useColors();
  const step = ONBOARDING_STEPS[currentStep];

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      router.replace('/(tabs)');
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer className="bg-white">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 py-12 gap-8">
          {/* Progress Indicator */}
          <View className="gap-2">
            <View className="flex-row gap-2">
              {ONBOARDING_STEPS.map((_, index) => (
                <View
                  key={index}
                  className={`flex-1 h-1 rounded-full ${
                    index <= currentStep ? 'bg-origo-primary' : 'bg-gray-200'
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
              className="w-20 h-20 rounded-full items-center justify-center"
              style={{ backgroundColor: step.color + '20' }}
            >
              <Text className="text-5xl">{step.icon}</Text>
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
              <View className="gap-3 w-full mt-6">
                <Text className="text-sm font-semibold text-foreground">Recursos Inclusos:</Text>
                {[
                  '✓ Dashboard com indicadores em tempo real',
                  '✓ CRUD completo de produtos e vendas',
                  '✓ Sincronização automática com Supabase',
                  '✓ Backup em DigitalOcean Spaces',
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
