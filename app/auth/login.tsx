import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, Link } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const { signIn, loading, error: supabaseError, isAuthenticated } = useSupabaseAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

    setError('');
    const result = await signIn(email.toLowerCase().trim(), password);
    if (!result.success) {
      setError(result.error || 'Erro ao fazer login');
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
          <Text className="text-lg text-muted">Tudo Conectado. Gestão Inteligente.</Text>
        </View>

        {/* Error Message */}
        {(error || supabaseError) && (
          <View className="bg-error/10 border border-error rounded-lg p-4 mb-6">
            <Text className="text-sm text-error font-semibold">⚠️ {error || supabaseError}</Text>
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
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Senha</Text>
          <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
            <TextInput
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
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
            <Text className="text-white font-bold text-lg">Entrar</Text>
          )}
        </Pressable>

        {/* Info Section */}
        <View className="mt-8 p-4 rounded-lg bg-surface border border-border">
          <Text className="text-xs text-muted text-center">
            Suas credenciais são sincronizadas com Supabase
          </Text>
        </View>

        {/* Register Link */}
        <View className="flex-row items-center justify-center mt-6">
          <Text className="text-muted text-sm">Não tem conta? </Text>
          <Link href="/auth/register" asChild>
            <Pressable disabled={loading} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
              <Text className="text-primary font-bold text-sm">Criar agora</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}
