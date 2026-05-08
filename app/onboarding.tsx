import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useOnboarding } from '@/lib/onboarding-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useDemoMode } from '@/hooks/use-demo-mode';
import { AnimatedSlide, AnimatedFadeIn, AnimatedScale, AnimatedProgressBar } from '@/components/animated-slide';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSwipeGesture } from '@/hooks/use-swipe-gesture';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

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
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = async () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const handleDemoMode = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const { loadDemoData } = useDemoMode();
    loadDemoData();
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const step = steps[currentStep];
  const progress = (currentStep + 1) / steps.length;

  const swipeGesture = useSwipeGesture({
    onSwipeRight: handlePrev,
    onSwipeLeft: handleNext,
    threshold: 50,
  });

  return (
    <ScreenContainer className="p-0 bg-gradient-to-b from-blue-50 to-white" {...swipeGesture}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      >
        <View className="flex-1 px-6 py-8 items-center justify-center gap-8">
          {/* Barra de Progresso Animada */}
          <AnimatedFadeIn duration={300}>
            <View className="w-full gap-2">
              <AnimatedProgressBar progress={progress} duration={400} />
              <Text className="text-xs text-muted text-center">
                Passo {currentStep + 1} de {steps.length}
              </Text>
            </View>
          </AnimatedFadeIn>

          {/* Conteúdo com Animação de Slide */}
          <AnimatedSlide
            isActive={true}
            direction={currentStep > 0 ? 'left' : 'right'}
            duration={400}
            className="items-center gap-6"
          >
            {/* Ícone com Animação de Escala */}
            <AnimatedScale isActive={true} duration={500}>
              <View
                className="w-24 h-24 rounded-full items-center justify-center"
                style={{ backgroundColor: step.color + '20' }}
              >
                <Text className="text-5xl">{step.icon}</Text>
              </View>
            </AnimatedScale>

            {/* Título com Fade-in */}
            <AnimatedFadeIn delay={100} duration={400}>
              <View className="gap-3 items-center">
                <Text className="text-3xl font-bold text-foreground text-center">
                  {step.title}
                </Text>
              </View>
            </AnimatedFadeIn>

            {/* Descrição com Fade-in */}
            <AnimatedFadeIn delay={200} duration={400}>
              <Text className="text-base text-muted text-center leading-relaxed">
                {step.description}
              </Text>
            </AnimatedFadeIn>
          </AnimatedSlide>

          {/* Botões com Animação de Fade-in */}
          <AnimatedFadeIn delay={300} duration={400} className="w-full gap-3 mt-8">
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
              <Animated.View
                entering={FadeIn.duration(300)}
                exiting={FadeOut.duration(300)}
              >
                <Pressable
                  onPress={handlePrev}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-surface border border-border rounded-lg py-4 items-center"
                >
                  <Text className="text-foreground font-bold text-lg">
                    Voltar
                  </Text>
                </Pressable>
              </Animated.View>
            )}

            <Pressable
              onPress={handleDemoMode}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-green-50 border border-green-300 rounded-lg py-3 mt-2"
            >
                <Text className="text-green-700 font-semibold text-center">
                Testar com Dados de Exemplo (ou deslize)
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
          </AnimatedFadeIn>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
