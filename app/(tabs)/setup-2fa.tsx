import { ScrollView, Text, View, Pressable, Alert, TextInput } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

export default function Setup2FAScreen() {
  const router = useRouter();
  const colors = useColors();
  const { generateSecret, enable2FA, isVerifying } = useTwoFactorAuth();

  const [step, setStep] = useState<'intro' | 'qrcode' | 'verify' | 'backup'>('intro');
  const [setup, setSetup] = useState<any>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodesVisible, setBackupCodesVisible] = useState(false);

  const handleGenerateSecret = async () => {
    try {
      const newSetup = await generateSecret();
      setSetup(newSetup);
      setStep('qrcode');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao gerar secret 2FA');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleVerifyCode = async () => {
    if (verificationCode.length !== 6) {
      Alert.alert('Erro', 'Código deve ter 6 dígitos');
      return;
    }

    try {
      const success = await enable2FA(setup.secret, setup.backupCodes);
      if (success) {
        setStep('backup');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      Alert.alert('Erro', 'Falha ao verificar código');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleComplete = () => {
    Alert.alert('Sucesso', '2FA ativado com sucesso!');
    router.back();
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Autenticação 2FA</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {step === 'intro' && (
            <>
              <View className="gap-3">
                <Text className="text-2xl font-bold text-foreground">🔐 Ative a Autenticação 2FA</Text>
                <Text className="text-base text-muted leading-relaxed">
                  A autenticação de dois fatores adiciona uma camada extra de segurança à sua conta. Você precisará de um código do seu telefone além da sua senha.
                </Text>
              </View>

              <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                <Text className="font-semibold text-foreground">✓ Benefícios:</Text>
                <Text className="text-sm text-muted">• Proteção contra senhas fracas</Text>
                <Text className="text-sm text-muted">• Segurança adicional em caso de roubo de senha</Text>
                <Text className="text-sm text-muted">• Conformidade com padrões de segurança</Text>
              </View>

              <Pressable
                onPress={handleGenerateSecret}
                disabled={isVerifying}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">
                  {isVerifying ? 'Gerando...' : 'Começar Setup'}
                </Text>
              </Pressable>
            </>
          )}

          {step === 'qrcode' && setup && (
            <>
              <View className="gap-3">
                <Text className="text-2xl font-bold text-foreground">📱 Escaneie o Código QR</Text>
                <Text className="text-base text-muted">
                  Use um app autenticador como Google Authenticator, Microsoft Authenticator ou Authy para escanear este código.
                </Text>
              </View>

              <View className="bg-surface border border-border rounded-lg p-6 items-center">
                <View className="w-48 h-48 bg-white rounded-lg items-center justify-center border-2 border-primary">
                  <Text className="text-center text-sm text-muted p-4">
                    [QR Code: {setup.qrCode}]
                  </Text>
                </View>
              </View>

              <View className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
                <Text className="text-sm font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                  ⚠️ Salve o Secret
                </Text>
                <Text className="text-xs text-yellow-800 dark:text-yellow-200 font-mono bg-yellow-100 dark:bg-yellow-800 p-2 rounded">
                  {setup.secret}
                </Text>
              </View>

              <Pressable
                onPress={() => setStep('verify')}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">Próximo</Text>
              </Pressable>
            </>
          )}

          {step === 'verify' && (
            <>
              <View className="gap-3">
                <Text className="text-2xl font-bold text-foreground">✓ Verifique o Código</Text>
                <Text className="text-base text-muted">
                  Digite o código de 6 dígitos do seu app autenticador.
                </Text>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Código de 6 Dígitos</Text>
                <TextInput
                  placeholder="000000"
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground text-center text-2xl tracking-widest"
                  placeholderTextColor="#999"
                  editable={!isVerifying}
                />
              </View>

              <Pressable
                onPress={handleVerifyCode}
                disabled={isVerifying || verificationCode.length !== 6}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">
                  {isVerifying ? 'Verificando...' : 'Verificar'}
                </Text>
              </Pressable>
            </>
          )}

          {step === 'backup' && setup && (
            <>
              <View className="gap-3">
                <Text className="text-2xl font-bold text-foreground">🔑 Backup Codes</Text>
                <Text className="text-base text-muted">
                  Salve estes códigos em um local seguro. Use-os para recuperar acesso se perder seu telefone.
                </Text>
              </View>

              <View className="bg-surface border border-border rounded-lg p-4 gap-3">
                {setup.backupCodes.map((code: string, idx: number) => (
                  <View key={idx} className="flex-row items-center gap-3 pb-2 border-b border-border last:border-b-0">
                    <Text className="text-sm font-mono text-foreground flex-1">{code}</Text>
                    <Pressable
                      onPress={() => {
                        // Copiar para clipboard
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      }}
                      className="bg-primary rounded px-3 py-1"
                    >
                      <Text className="text-white text-xs font-semibold">Copiar</Text>
                    </Pressable>
                  </View>
                ))}
              </View>

              <View className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4">
                <Text className="text-sm font-semibold text-red-900 dark:text-red-100">
                  ⚠️ Importante
                </Text>
                <Text className="text-xs text-red-800 dark:text-red-200 mt-2">
                  Estes códigos são únicos e não podem ser regenerados. Guarde-os em um local seguro.
                </Text>
              </View>

              <Pressable
                onPress={handleComplete}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">Concluir Setup</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
