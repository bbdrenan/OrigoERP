import { ScrollView, Text, View, Pressable, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useLgpdCompliance } from '@/hooks/use-lgpd-compliance';
import { useState, useEffect } from 'react';
import * as Haptics from 'expo-haptics';

export default function LgpdComplianceScreen() {
  const router = useRouter();
  const colors = useColors();
  const {
    consents,
    privacyPolicy,
    loading,
    loadConsents,
    updateConsent,
    acceptPrivacyPolicy,
    getComplianceStats,
  } = useLgpdCompliance();

  const [userId] = useState('user_123'); // Seria obtido do contexto real
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadConsents(userId);
  }, []);

  useEffect(() => {
    setStats(getComplianceStats());
  }, [consents, privacyPolicy]);

  const handleConsentChange = async (type: any, granted: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateConsent(userId, type, granted);
  };

  const handleAcceptPolicy = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await acceptPrivacyPolicy('1.0', 'Política de Privacidade - ReLuiz Business');
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">LGPD Compliance</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Score de Conformidade */}
          {stats && (
            <View className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 gap-3">
              <Text className="text-white text-sm font-bold">Score de Conformidade</Text>
              <View className="flex-row items-end gap-3">
                <Text className="text-white text-5xl font-bold">{Math.round(stats.complianceScore)}%</Text>
                <View className="flex-1 bg-white bg-opacity-30 rounded-full h-2">
                  <View
                    className="bg-white rounded-full h-2"
                    style={{ width: `${stats.complianceScore}%` }}
                  />
                </View>
              </View>
              <Text className="text-white text-xs opacity-80">
                {stats.complianceScore >= 80
                  ? '✅ Totalmente em conformidade'
                  : stats.complianceScore >= 50
                  ? '⚠️ Parcialmente em conformidade'
                  : '❌ Não em conformidade'}
              </Text>
            </View>
          )}

          {/* Consentimentos */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Consentimentos</Text>

            {/* Marketing */}
            <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="font-bold text-foreground">📧 Marketing</Text>
                <Text className="text-xs text-muted mt-1">Receber promoções e novidades</Text>
              </View>
              <Switch
                value={consents.find(c => c.type === 'marketing')?.granted || false}
                onValueChange={(value) => handleConsentChange('marketing', value)}
              />
            </View>

            {/* Analytics */}
            <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="font-bold text-foreground">📊 Analytics</Text>
                <Text className="text-xs text-muted mt-1">Análise de uso do app</Text>
              </View>
              <Switch
                value={consents.find(c => c.type === 'analytics')?.granted || false}
                onValueChange={(value) => handleConsentChange('analytics', value)}
              />
            </View>

            {/* Cookies */}
            <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="font-bold text-foreground">🍪 Cookies</Text>
                <Text className="text-xs text-muted mt-1">Armazenar preferências locais</Text>
              </View>
              <Switch
                value={consents.find(c => c.type === 'cookies')?.granted || false}
                onValueChange={(value) => handleConsentChange('cookies', value)}
              />
            </View>

            {/* Processamento de Dados */}
            <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="font-bold text-foreground">🔒 Processamento de Dados</Text>
                <Text className="text-xs text-muted mt-1">Usar dados para melhorar serviços</Text>
              </View>
              <Switch
                value={consents.find(c => c.type === 'data_processing')?.granted || false}
                onValueChange={(value) => handleConsentChange('data_processing', value)}
              />
            </View>
          </View>

          {/* Política de Privacidade */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Política de Privacidade</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="text-sm text-muted leading-relaxed">
                Lemos e compreendemos a política de privacidade do ReLuiz Business. Seus dados serão processados conforme descrito e você pode revogar consentimentos a qualquer momento.
              </Text>

              {privacyPolicy?.accepted ? (
                <View className="bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-3 flex-row items-center gap-2">
                  <Text className="text-green-700 dark:text-green-200">✅ Aceita em {privacyPolicy.acceptedAt?.toLocaleDateString('pt-BR')}</Text>
                </View>
              ) : (
                <Pressable
                  onPress={handleAcceptPolicy}
                  disabled={loading}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-primary rounded-lg py-2"
                >
                  <Text className="text-white font-semibold text-center">Aceitar Política</Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Direitos do Usuário */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Seus Direitos LGPD</Text>

            <View className="bg-blue-50 dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg p-4 gap-3">
              <View className="gap-2">
                <Text className="font-bold text-blue-900 dark:text-blue-100">📥 Exportar Dados</Text>
                <Text className="text-xs text-blue-800 dark:text-blue-200">
                  Baixe uma cópia de todos seus dados em formato JSON
                </Text>
              </View>

              <View className="gap-2">
                <Text className="font-bold text-blue-900 dark:text-blue-100">🗑️ Direito ao Esquecimento</Text>
                <Text className="text-xs text-blue-800 dark:text-blue-200">
                  Solicite a exclusão permanente de seus dados
                </Text>
              </View>

              <View className="gap-2">
                <Text className="font-bold text-blue-900 dark:text-blue-100">✏️ Retificação</Text>
                <Text className="text-xs text-blue-800 dark:text-blue-200">
                  Corrija ou atualize suas informações pessoais
                </Text>
              </View>

              <View className="gap-2">
                <Text className="font-bold text-blue-900 dark:text-blue-100">📋 Acesso aos Dados</Text>
                <Text className="text-xs text-blue-800 dark:text-blue-200">
                  Veja quais dados temos sobre você
                </Text>
              </View>
            </View>

            <View className="flex-row gap-2">
              <Pressable
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, { flex: 1 }]}
                className="bg-blue-500 rounded-lg py-2"
              >
                <Text className="text-white font-semibold text-center text-sm">Exportar</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }, { flex: 1 }]}
                className="bg-red-500 rounded-lg py-2"
              >
                <Text className="text-white font-semibold text-center text-sm">Deletar</Text>
              </Pressable>
            </View>
          </View>

          {/* Contato */}
          <View className="bg-surface border border-border rounded-lg p-4 gap-2">
            <Text className="font-bold text-foreground text-sm">📧 Dúvidas sobre LGPD?</Text>
            <Text className="text-xs text-muted">
              Entre em contato com nosso time de privacidade: privacy@reluiz.com
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
