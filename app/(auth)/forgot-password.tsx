import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';

export default function ForgotPasswordScreen() {
  const colors = useColors();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'code' | 'password'>('email');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setError('');
    setSuccess('');
  }, [email, resetCode, newPassword, confirmPassword]);

  const handleRequestReset = async () => {
    if (!email.trim()) {
      setError('Email é obrigatório');
      return;
    }

    if (!email.includes('@')) {
      setError('Email inválido');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // TODO: Chamar endpoint de recuperação de senha
      // await authService.requestPasswordReset(email);
      
      setSuccess('Código de recuperação enviado para seu email');
      setStep('code');
    } catch (err: any) {
      setError(err?.message || 'Erro ao solicitar recuperação de senha');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!resetCode.trim()) {
      setError('Código é obrigatório');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // TODO: Verificar código
      // await authService.verifyResetCode(email, resetCode);
      
      setSuccess('Código verificado. Digite sua nova senha');
      setStep('password');
    } catch (err: any) {
      setError(err?.message || 'Código inválido');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      setError('Todos os campos são obrigatórios');
      return;
    }

    if (newPassword.length < 6) {
      setError('Senha deve ter no mínimo 6 caracteres');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('As senhas não conferem');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // TODO: Fazer reset de senha
      // await authService.resetPassword(email, resetCode, newPassword);
      
      setSuccess('Senha alterada com sucesso!');
      setTimeout(() => {
        router.back();
      }, 2000);
    } catch (err: any) {
      setError(err?.message || 'Erro ao alterar senha');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      className="bg-background"
    >
      <View className="flex-1 px-6 py-8 justify-center">
        {/* Header */}
        <View className="items-center mb-8">
          <Text className="text-4xl font-bold text-primary mb-2">ReLuiz</Text>
          <Text className="text-lg text-muted">Recuperar Senha</Text>
        </View>

        {/* Error Message */}
        {error && (
          <View className="bg-error/10 border border-error rounded-lg p-4 mb-6">
            <Text className="text-sm text-error font-semibold">⚠️ {error}</Text>
          </View>
        )}

        {/* Success Message */}
        {success && (
          <View className="bg-success/10 border border-success rounded-lg p-4 mb-6">
            <Text className="text-sm text-success font-semibold">✓ {success}</Text>
          </View>
        )}

        {/* Step 1: Email */}
        {step === 'email' && (
          <>
            <Text className="text-muted text-sm mb-4">
              Digite seu email para receber um código de recuperação
            </Text>

            <View className="mb-6">
              <Text className="text-sm font-semibold text-foreground mb-2">Email</Text>
              <TextInput
                placeholder="seu@email.com"
                value={email}
                onChangeText={setEmail}
                editable={!isSubmitting}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor={colors.muted}
              />
            </View>

            <Pressable
              onPress={handleRequestReset}
              disabled={isSubmitting}
              style={({ pressed }) => [
                { opacity: pressed && !isSubmitting ? 0.8 : 1 },
                isSubmitting && { opacity: 0.6 },
              ]}
              className="bg-primary rounded-lg py-4 flex-row items-center justify-center mb-4"
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white font-bold text-lg">Enviar Código</Text>
              )}
            </Pressable>
          </>
        )}

        {/* Step 2: Verify Code */}
        {step === 'code' && (
          <>
            <Text className="text-muted text-sm mb-4">
              Digite o código enviado para {email}
            </Text>

            <View className="mb-6">
              <Text className="text-sm font-semibold text-foreground mb-2">Código de Recuperação</Text>
              <TextInput
                placeholder="000000"
                value={resetCode}
                onChangeText={setResetCode}
                editable={!isSubmitting}
                keyboardType="numeric"
                maxLength={6}
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground text-center text-2xl tracking-widest"
                placeholderTextColor={colors.muted}
              />
            </View>

            <Pressable
              onPress={handleVerifyCode}
              disabled={isSubmitting}
              style={({ pressed }) => [
                { opacity: pressed && !isSubmitting ? 0.8 : 1 },
                isSubmitting && { opacity: 0.6 },
              ]}
              className="bg-primary rounded-lg py-4 flex-row items-center justify-center mb-4"
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white font-bold text-lg">Verificar Código</Text>
              )}
            </Pressable>
          </>
        )}

        {/* Step 3: New Password */}
        {step === 'password' && (
          <>
            <Text className="text-muted text-sm mb-4">
              Digite sua nova senha
            </Text>

            <View className="mb-4">
              <Text className="text-sm font-semibold text-foreground mb-2">Nova Senha</Text>
              <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
                <TextInput
                  placeholder="••••••••"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  editable={!isSubmitting}
                  secureTextEntry={!showPassword}
                  autoComplete="password-new"
                  className="flex-1 text-foreground"
                  placeholderTextColor={colors.muted}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text className="text-primary font-semibold text-sm">
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-sm font-semibold text-foreground mb-2">Confirmar Senha</Text>
              <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
                <TextInput
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!isSubmitting}
                  secureTextEntry={!showConfirmPassword}
                  autoComplete="password-new"
                  className="flex-1 text-foreground"
                  placeholderTextColor={colors.muted}
                />
                <Pressable
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text className="text-primary font-semibold text-sm">
                    {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleResetPassword}
              disabled={isSubmitting}
              style={({ pressed }) => [
                { opacity: pressed && !isSubmitting ? 0.8 : 1 },
                isSubmitting && { opacity: 0.6 },
              ]}
              className="bg-primary rounded-lg py-4 flex-row items-center justify-center mb-4"
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white font-bold text-lg">Alterar Senha</Text>
              )}
            </Pressable>
          </>
        )}

        {/* Back to Login Link */}
        <View className="flex-row items-center justify-center">
          <Text className="text-muted text-sm">Lembrou a senha? </Text>
          <Pressable onPress={() => router.back()} disabled={isSubmitting} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <Text className="text-primary font-bold text-sm">Fazer login</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
