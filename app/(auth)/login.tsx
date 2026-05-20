import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, Link } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/hooks/use-auth';
import { useGoogleAuth, useAppleAuth } from '@/hooks/use-oauth';

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const { login } = useAuth();
  const { login: googleLogin, isLoading: googleLoading, error: googleError } = useGoogleAuth();
  const { login: appleLogin, isLoading: appleLoading, error: appleError } = useAppleAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // Limpar erro quando usuário começa a digitar
  useEffect(() => {
    setError('');
  }, [email, password]);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Email e senha são obrigatórios');
      return;
    }

    if (!email.includes('@')) {
      setError('Email inválido');
      return;
    }

    if (password.length < 6) {
      setError('Senha deve ter no mínimo 6 caracteres');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await login({
        email: email.toLowerCase().trim(),
        password,
      });
      // Se chegou aqui, login foi bem-sucedido
      // O AuthContext vai redirecionar automaticamente
    } catch (err: any) {
      setError(err?.message || 'Erro ao fazer login. Verifique suas credenciais.');
    } finally {
      setIsSubmitting(false);
    }
  };



  const displayError = error || authError || googleError || appleError;
  const isLoading_ = isSubmitting || googleLoading || appleLoading;

  const handleGoogleLogin = async () => {
    try {
      await googleLogin();
    } catch (err) {
      // Erro já está em googleError
    }
  };

  const handleAppleLogin = async () => {
    try {
      await appleLogin();
    } catch (err) {
      // Erro já está em appleError
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      className="bg-background"
    >
      <View className="flex-1 px-6 py-8 justify-center">
        {/* Logo/Header */}
        <View className="items-center mb-8">
          <Text className="text-4xl font-bold text-primary mb-2">ReLuiz</Text>
          <Text className="text-lg text-muted">Seu Negócio na Palma da Mão</Text>
        </View>

        {/* Error Message */}
        {displayError && (
          <View className="bg-error/10 border border-error rounded-lg p-4 mb-6">
            <Text className="text-sm text-error font-semibold">⚠️ {displayError}</Text>
          </View>
        )}

        {/* Email Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Email</Text>
          <TextInput
            placeholder="seu@email.com"
            value={email}
            onChangeText={setEmail}
            editable={!isLoading_}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholderTextColor={colors.muted}
          />
        </View>

        {/* Password Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Senha</Text>
          <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
            <TextInput
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              editable={!isLoading_}
              secureTextEntry={!showPassword}
              autoComplete="password"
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

        {/* Login Button */}
        <Pressable
          onPress={handleLogin}
          disabled={isLoading_}
          style={({ pressed }) => [
            { opacity: pressed && !isLoading_ ? 0.8 : 1 },
            isLoading_ && { opacity: 0.6 },
          ]}
          className="bg-primary rounded-lg py-4 flex-row items-center justify-center mb-4"
        >
          {isLoading_ ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text className="text-white font-bold text-lg">Entrar</Text>
          )}
        </Pressable>

        {/* Forgot Password Link */}
        <Link href="/(auth)/forgot-password" asChild>
          <Pressable
            disabled={isLoading_}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            className="items-center mb-8"
          >
            <Text className="text-primary font-semibold text-sm">
              Esqueceu a senha?
            </Text>
          </Pressable>
        </Link>

        {/* Divider */}
        <View className="flex-row items-center mb-6">
          <View className="flex-1 h-px bg-border" />
          <Text className="px-4 text-muted text-sm">ou</Text>
          <View className="flex-1 h-px bg-border" />
        </View>

        {/* Social Login Buttons */}
        <View className="gap-3 mb-8">
          {/* Google Button */}
          <Pressable
            onPress={handleGoogleLogin}
            disabled={isLoading_}
            style={({ pressed }) => [
              { opacity: pressed && !isLoading_ ? 0.8 : 1 },
              isLoading_ && { opacity: 0.6 },
            ]}
            className="border border-border rounded-lg py-3 flex-row items-center justify-center"
          >
            {googleLoading ? (
              <ActivityIndicator color={colors.foreground} size="small" />
            ) : (
              <>
                <Text className="text-2xl mr-3">🔍</Text>
                <Text className="text-foreground font-semibold">Entrar com Google</Text>
              </>
            )}
          </Pressable>

          {/* Apple Button */}
          <Pressable
            onPress={handleAppleLogin}
            disabled={isLoading_}
            style={({ pressed }) => [
              { opacity: pressed && !isLoading_ ? 0.8 : 1 },
              isLoading_ && { opacity: 0.6 },
            ]}
            className="border border-border rounded-lg py-3 flex-row items-center justify-center"
          >
            {appleLoading ? (
              <ActivityIndicator color={colors.foreground} size="small" />
            ) : (
              <>
                <Text className="text-2xl mr-3">🍎</Text>
                <Text className="text-foreground font-semibold">Entrar com Apple</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Register Link */}
        <View className="flex-row items-center justify-center">
          <Text className="text-muted text-sm">Não tem conta? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable disabled={isLoading_} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
              <Text className="text-primary font-bold text-sm">Criar agora</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}
