import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useOnboarding } from '@/lib/onboarding-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useDemoMode } from '@/hooks/use-demo-mode';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useOnboarding();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      id: 1,
      title: 'Bem-vindo ao ReLuiz Business',
      description: 'Seu consultor digital para gerenciar vendas, estoque e financeiro',
      icon: '🎯',
      color: '#3B82F6',
    },
    {
      id: 2,
      title: 'Gerencie Vendas',
      description: 'Registre todas as suas vendas, acompanhe clientes e analise desempenho',
      icon: '📊',
      color: '#10B981',
    },
    {
      id: 3,
      title: 'Controle de Estoque',
      description: 'Gerencie produtos, insumos e receba alertas de estoque baixo',
      icon: '📦',
      color: '#F59E0B',
    },
    {
      id: 4,
      title: 'Simulador de Preço',
      description: 'Calcule preços com margem de lucro e teste o impacto de descontos',
      icon: '💰',
      color: '#EF4444',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = async () => {
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const handleDemoMode = async () => {
    const { loadDemoData } = useDemoMode();
    loadDemoData();
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <ScreenContainer className="p-0 bg-gradient-to-b from-blue-50 to-white">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-6 py-8 items-center justify-center gap-8">
          {/* Barra de Progresso */}
          <View className="w-full gap-2">
            <View className="flex-row gap-2">
              {steps.map((_, idx) => (
                <View
                  key={idx}
                  className="flex-1 h-1 rounded-full"
                  style={{
                    backgroundColor: idx <= currentStep ? '#3B82F6' : '#E5E7EB',
                  }}
                />
              ))}
            </View>
            <Text className="text-xs text-muted text-center">
              Passo {currentStep + 1} de {steps.length}
            </Text>
          </View>

          {/* Conteúdo */}
          <View className="items-center gap-6">
            <View
              className="w-24 h-24 rounded-full items-center justify-center"
              style={{ backgroundColor: step.color + '20' }}
            >
              <Text className="text-5xl">{step.icon}</Text>
            </View>

            <View className="gap-3 items-center">
              <Text className="text-3xl font-bold text-foreground text-center">
                {step.title}
              </Text>
              <Text className="text-base text-muted text-center leading-relaxed">
                {step.description}
              </Text>
            </View>
          </View>

          {/* Botões */}
          <View className="w-full gap-3 mt-8">
            <Pressable
              onPress={handleNext}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-reluiz-primary rounded-lg py-4 items-center"
            >
              <Text className="text-white font-bold text-lg">
                {currentStep === steps.length - 1 ? 'Começar' : 'Próximo'}
              </Text>
            </Pressable>

            {currentStep > 0 && (
              <Pressable
                onPress={handlePrev}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-surface border border-border rounded-lg py-4 items-center"
              >
                <Text className="text-foreground font-bold text-lg">
                  Voltar
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleDemoMode}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-green-50 border border-green-300 rounded-lg py-3 mt-2"
            >
              <Text className="text-green-700 font-semibold text-center">
                Testar com Dados de Exemplo
              </Text>
            </Pressable>

            <Pressable
              onPress={handleFinish}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text className="text-reluiz-primary font-semibold text-center">
                Começar Vazio
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
