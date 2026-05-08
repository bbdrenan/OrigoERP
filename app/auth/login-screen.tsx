import { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { signInWithEmail } from '@/lib/supabase-client';

export default function LoginScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const { user, session } = await signInWithEmail(email, password);
      if (user && session) {
        router.replace('/(tabs)');
      }
    } catch (error) {
      Alert.alert('Erro de Login', error instanceof Error ? error.message : 'Falha ao fazer login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 justify-center px-6 py-8">
          {/* Logo Section */}
          <View className="items-center mb-12">
            <Text className="text-4xl font-bold text-primary mb-2">Origo</Text>
            <Text className="text-sm text-muted">Gestão Inteligente para seu Negócio</Text>
          </View>

          {/* Login Form */}
          <View className="gap-6">
            {/* Email Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Email</Text>
              <View
                className={`border rounded-lg px-4 py-3 ${
                  errors.email ? 'border-error bg-error/5' : 'border-border bg-surface'
                }`}
              >
              <Text className="text-foreground">
                {email || 'seu@email.com'}
              </Text>
              </View>
              {errors.email && <Text className="text-xs text-error">{errors.email}</Text>}
            </View>

            {/* Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Senha</Text>
              <View
                className={`border rounded-lg px-4 py-3 flex-row items-center justify-between ${
                  errors.password ? 'border-error bg-error/5' : 'border-border bg-surface'
                }`}
              >
                <Text className="flex-1 text-foreground">
                  {showPassword ? password : password.replace(/./g, '•')}
                </Text>
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Text className="text-primary text-sm font-medium">
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.password && <Text className="text-xs text-error">{errors.password}</Text>}
            </View>

            {/* Remember Me & Forgot Password */}
            <View className="flex-row justify-between items-center">
              <TouchableOpacity className="flex-row items-center gap-2">
                <View className="w-5 h-5 border border-border rounded" />
                <Text className="text-sm text-muted">Lembrar-me</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/auth/forgot-password')}>
                <Text className="text-sm text-primary font-medium">Esqueceu a senha?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              className={`py-4 rounded-lg items-center justify-center ${
                isLoading ? 'bg-primary/50' : 'bg-primary'
              }`}
            >
              <Text className="text-white font-semibold text-base">
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View className="flex-row items-center gap-4">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-xs text-muted">OU</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            {/* Social Login Buttons */}
            <View className="gap-3">
              <TouchableOpacity className="py-3 rounded-lg border border-border bg-surface items-center">
                <Text className="text-foreground font-medium">Entrar com Google</Text>
              </TouchableOpacity>
              <TouchableOpacity className="py-3 rounded-lg border border-border bg-surface items-center">
                <Text className="text-foreground font-medium">Entrar com Apple</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sign Up Link */}
          <View className="flex-row justify-center gap-1 mt-8">
            <Text className="text-sm text-muted">Não tem uma conta?</Text>
            <TouchableOpacity onPress={() => router.push('/auth/register')}>
              <Text className="text-sm text-primary font-semibold">Criar conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
