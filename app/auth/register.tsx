import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useAuth } from '@/lib/auth-context';

export default function RegisterScreen() {
  const colors = useColors();
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Limpar erro quando usuário começa a digitar
  useEffect(() => {
    setError('');
  }, [name, email, password, confirmPassword]);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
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
      setError('As senhas não conferem');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await register({
        email: email.toLowerCase().trim(),
        password,
        name: name.trim(),
      });
      // Se chegou aqui, registro foi bem-sucedido
      // O AuthContext vai redirecionar automaticamente
    } catch (err: any) {
      setError(err?.message || 'Erro ao registrar. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    router.back();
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
          <Text className="text-lg text-muted">Criar Conta</Text>
        </View>

        {/* Error Message */}
        {error && (
          <View className="bg-error/10 border border-error rounded-lg p-4 mb-6">
            <Text className="text-sm text-error font-semibold">⚠️ {error}</Text>
          </View>
        )}

        {/* Name Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Nome Completo</Text>
          <TextInput
            placeholder="Seu nome"
            value={name}
            onChangeText={setName}
            editable={!isSubmitting}
            autoCapitalize="words"
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholderTextColor={colors.muted}
          />
        </View>

        {/* Email Input */}
        <View className="mb-4">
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

        {/* Password Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Senha</Text>
          <View className="flex-row items-center bg-surface border border-border rounded-lg px-4 py-3">
            <TextInput
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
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

        {/* Confirm Password Input */}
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

        {/* Register Button */}
        <Pressable
          onPress={handleRegister}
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
            <Text className="text-white font-bold text-lg">Criar Conta</Text>
          )}
        </Pressable>

        {/* Back to Login Link */}
        <View className="flex-row items-center justify-center">
          <Text className="text-muted text-sm">Já tem conta? </Text>
          <Pressable onPress={handleBackToLogin} disabled={isSubmitting} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <Text className="text-primary font-bold text-sm">Fazer login</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
