import { ScrollView, Text, View, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

type Language = 'pt' | 'en' | 'es';

interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  description: string;
}

export default function LanguageSettingsScreen() {
  const router = useRouter();
  const colors = useColors();

  const [selectedLanguage, setSelectedLanguage] = useState<Language>('pt');

  const languages: LanguageOption[] = [
    {
      code: 'pt',
      name: 'Portuguese',
      nativeName: 'Português',
      flag: '🇧🇷',
      description: 'Português Brasileiro',
    },
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      flag: '🇺🇸',
      description: 'English (United States)',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      flag: '🇪🇸',
      description: 'Español (España)',
    },
  ];

  const handleSelectLanguage = (lang: Language) => {
    setSelectedLanguage(lang);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Simular salvamento
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 300);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Idioma</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          <Text className="text-base text-muted">
            Selecione o idioma preferido para o aplicativo. As alterações serão aplicadas imediatamente.
          </Text>

          {/* Opções de Idioma */}
          <View className="gap-3">
            {languages.map(language => (
              <Pressable
                key={language.code}
                onPress={() => handleSelectLanguage(language.code)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className={`border-2 rounded-lg p-4 flex-row items-center justify-between ${
                  selectedLanguage === language.code
                    ? 'bg-primary border-primary'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-center gap-4 flex-1">
                  <Text className="text-4xl">{language.flag}</Text>
                  <View className="flex-1">
                    <Text className={`text-lg font-bold ${
                      selectedLanguage === language.code ? 'text-white' : 'text-foreground'
                    }`}>
                      {language.nativeName}
                    </Text>
                    <Text className={`text-sm mt-1 ${
                      selectedLanguage === language.code ? 'text-blue-100' : 'text-muted'
                    }`}>
                      {language.description}
                    </Text>
                  </View>
                </View>

                {selectedLanguage === language.code && (
                  <View className="bg-white rounded-full w-6 h-6 items-center justify-center">
                    <Text className="text-primary font-bold">✓</Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">ℹ️ Sobre Idiomas</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              O ReLuiz Business está disponível em português, inglês e espanhol. Seu idioma preferido será salvo automaticamente.
            </Text>
          </View>

          {/* Idioma Atual */}
          <View className="bg-surface border border-border rounded-lg p-4">
            <Text className="text-sm text-muted mb-2">Idioma Atual</Text>
            <Text className="text-lg font-bold text-foreground">
              {languages.find(l => l.code === selectedLanguage)?.nativeName}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
