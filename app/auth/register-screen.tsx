import { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { signUpWithEmail } from '@/lib/supabase-client';

export default function RegisterScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirmPassword?: string }>({});

  const validateForm = () => {
    const newErrors: { name?: string; email?: string; password?: string; confirmPassword?: string } = {};

    if (!name) {
      newErrors.name = 'Nome é obrigatório';
    } else if (name.length < 3) {
      newErrors.name = 'Nome deve ter pelo menos 3 caracteres';
    }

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

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Senhas não conferem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const { user, session } = await signUpWithEmail(email, password, name);
      if (user && session) {
        Alert.alert('Sucesso', 'Conta criada com sucesso! Você será redirecionado.');
        router.replace('/(tabs)');
      }
    } catch (error) {
      Alert.alert('Erro ao Registrar', error instanceof Error ? error.message : 'Falha ao criar conta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 justify-center px-6 py-8">
          {/* Header */}
          <View className="items-center mb-12">
            <Text className="text-4xl font-bold text-primary mb-2">Origo</Text>
            <Text className="text-sm text-muted">Crie sua conta</Text>
          </View>

          {/* Register Form */}
          <View className="gap-6">
            {/* Name Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Nome Completo</Text>
              <View
                className={`border rounded-lg px-4 py-3 ${
                  errors.name ? 'border-error bg-error/5' : 'border-border bg-surface'
                }`}
              >
                <Text className="text-foreground">
                  {name || 'Seu nome completo'}
                </Text>
              </View>
              {errors.name && <Text className="text-xs text-error">{errors.name}</Text>}
            </View>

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

            {/* Confirm Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Confirmar Senha</Text>
              <View
                className={`border rounded-lg px-4 py-3 flex-row items-center justify-between ${
                  errors.confirmPassword ? 'border-error bg-error/5' : 'border-border bg-surface'
                }`}
              >
                <Text className="flex-1 text-foreground">
                  {showConfirmPassword ? confirmPassword : confirmPassword.replace(/./g, '•')}
                </Text>
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Text className="text-primary text-sm font-medium">
                    {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && <Text className="text-xs text-error">{errors.confirmPassword}</Text>}
            </View>

            {/* Terms & Conditions */}
            <View className="flex-row items-start gap-3">
              <View className="w-5 h-5 border border-border rounded mt-0.5" />
              <Text className="flex-1 text-xs text-muted leading-relaxed">
                Concordo com os <Text className="text-primary font-medium">Termos de Serviço</Text> e{' '}
                <Text className="text-primary font-medium">Política de Privacidade</Text>
              </Text>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              onPress={handleRegister}
              disabled={isLoading}
              className={`py-4 rounded-lg items-center justify-center ${
                isLoading ? 'bg-primary/50' : 'bg-primary'
              }`}
            >
              <Text className="text-white font-semibold text-base">
                {isLoading ? 'Criando conta...' : 'Criar Conta'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View className="flex-row justify-center gap-1 mt-8">
            <Text className="text-sm text-muted">Já tem uma conta?</Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-sm text-primary font-semibold">Entrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
