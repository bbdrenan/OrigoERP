import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface OnboardingConfig {
  businessName: string;
  businessSize: 'mei' | 'me' | 'epp';
  businessType: string;
  setupCompleted: boolean;
  createdAt: string;
}

interface OnboardingContextType {
  hasCompletedOnboarding: boolean;
  config: OnboardingConfig | null;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  saveConfig: (config: OnboardingConfig) => Promise<void>;
  loadConfig: () => Promise<OnboardingConfig | null>;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [config, setConfig] = useState<OnboardingConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOnboardingStatus();
  }, []);

  const loadOnboardingStatus = async () => {
    try {
      const status = await AsyncStorage.getItem('onboarding_completed');
      const configData = await AsyncStorage.getItem('onboarding_config');
      setHasCompletedOnboarding(status === 'true');
      if (configData) {
        setConfig(JSON.parse(configData));
      }
    } catch (error) {
      console.error('Erro ao carregar status de onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem('onboarding_completed', 'true');
      setHasCompletedOnboarding(true);
    } catch (error) {
      console.error('Erro ao salvar status de onboarding:', error);
    }
  };

  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem('onboarding_completed');
      await AsyncStorage.removeItem('onboarding_config');
      setHasCompletedOnboarding(false);
      setConfig(null);
    } catch (error) {
      console.error('Erro ao resetar onboarding:', error);
    }
  };

  const saveConfig = async (newConfig: OnboardingConfig) => {
    try {
      await AsyncStorage.setItem('onboarding_config', JSON.stringify(newConfig));
      setConfig(newConfig);
    } catch (error) {
      console.error('Erro ao salvar configuração:', error);
      throw error;
    }
  };

  const loadConfig = async (): Promise<OnboardingConfig | null> => {
    try {
      const data = await AsyncStorage.getItem('onboarding_config');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
      return null;
    }
  };

  if (isLoading) {
    return null;
  }

  return (
    <OnboardingContext.Provider
      value={{
        hasCompletedOnboarding,
        config,
        completeOnboarding,
        resetOnboarding,
        saveConfig,
        loadConfig,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding deve ser usado dentro de OnboardingProvider');
  }
  return context;
}
