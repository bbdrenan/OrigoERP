import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, Link } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';

export default function RegisterScreen() {
  const colors = useColors();
  const router = useRouter();
  const { signUp, loading, error: supabaseError, isAuthenticated } = useSupabaseAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  // Redirecionar se autenticado
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, router]);

  // Limpar erro quando usuário começa a digitar
  useEffect(() => {
    setError('');
  }, [email, password, confirmPassword]);

  const handleRegister = async () => {
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Todos os campos são obrigatórios');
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

    if (password !== confirmPassword) {
      setError('As senhas não correspondem');
      return;
    }

    setError('');
    const result = await signUp(email.toLowerCase().trim(), password);
    if (result.success) {
      // Redirecionar para login após 2 segundos
      setTimeout(() => {
        router.replace('/auth/login');
      }, 2000);
    } else {
      setError(result.error || 'Erro ao criar conta');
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
          <Text className="text-4xl font-bold text-primary mb-2">Origo</Text>
          <Text className="text-lg text-muted">Criar Conta</Text>
        </View>

        {/* Error/Success Message */}
        {(error || supabaseError) && (
          <View className={`rounded-lg p-4 mb-6 border ${
            error?.includes('sucesso') 
              ? 'bg-success/10 border-success' 
              : 'bg-error/10 border-error'
          }`}>
            <Text className={`text-sm font-semibold ${
              error?.includes('sucesso') 
                ? 'text-success' 
                : 'text-error'
            }`}>
              {error || supabaseError}
            </Text>
          </View>
        )}

        {/* Email Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Email</Text>
          <TextInput
            placeholder="seu@email.com"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholderTextColor={colors.muted}
          />
        </View>

        {/* Password Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Senha</Text>
          <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
            <TextInput
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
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

        {/* Confirm Password Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Confirmar Senha</Text>
          <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
            <TextInput
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              editable={!loading}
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

        {/* Register Button */}
        <Pressable
          onPress={handleRegister}
          disabled={loading}
          style={({ pressed }) => [
            { opacity: pressed && !loading ? 0.8 : 1 },
            loading && { opacity: 0.6 },
          ]}
          className="bg-primary rounded-lg py-4 flex-row items-center justify-center mb-4"
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text className="text-white font-bold text-lg">Criar Conta</Text>
          )}
        </Pressable>

        {/* Info Section */}
        <View className="mt-8 p-4 rounded-lg bg-surface border border-border">
          <Text className="text-xs text-muted text-center">
            Sua conta será sincronizada com Supabase
          </Text>
        </View>

        {/* Login Link */}
        <View className="flex-row items-center justify-center mt-6">
          <Text className="text-muted text-sm">Já tem conta? </Text>
          <Link href="/auth/login" asChild>
            <Pressable disabled={loading} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
              <Text className="text-primary font-bold text-sm">Entrar</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}
