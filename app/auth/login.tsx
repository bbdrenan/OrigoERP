import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Email e senha são obrigatórios');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // TODO: Integrar com API de autenticação
      // Por enquanto, permite acesso direto
      router.replace('/(tabs)');
    } catch (err) {
      setError('Erro ao fazer login');
    } finally {
      setIsLoading(false);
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
          <Text className="text-4xl font-bold text-reluiz-primary mb-2">ReLuiz</Text>
          <Text className="text-lg text-muted">Seu Negócio na Palma da Mão</Text>
        </View>

        {/* Error Message */}
        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <Text className="text-sm text-red-700 font-semibold">⚠️ {error}</Text>
          </View>
        )}

        {/* Email Input */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-foreground mb-2">Email</Text>
          <TextInput
            placeholder="seu@email.com"
            value={email}
            onChangeText={setEmail}
            editable={!isLoading}
            keyboardType="email-address"
            autoCapitalize="none"
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholderTextColor="#999"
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
              editable={!isLoading}
              secureTextEntry={!showPassword}
              className="flex-1 text-foreground"
              placeholderTextColor="#999"
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <Text className="text-reluiz-primary font-semibold text-sm">
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Login Button */}
        <Pressable
          onPress={handleLogin}
          disabled={isLoading}
          style={({ pressed }) => [
            { opacity: pressed ? 0.8 : 1 },
            isLoading && { opacity: 0.6 },
          ]}
          className="bg-reluiz-primary rounded-lg py-4 flex-row items-center justify-center mb-4"
        >
          {isLoading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text className="text-white font-bold text-lg">Entrar</Text>
          )}
        </Pressable>

        {/* Forgot Password Link */}
        <Pressable
          disabled={isLoading}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          className="items-center mb-8"
        >
          <Text className="text-reluiz-primary font-semibold text-sm">
            Esqueceu a senha?
          </Text>
        </Pressable>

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
            disabled={isLoading}
            style={({ pressed }) => [
              { opacity: pressed ? 0.8 : 1 },
              isLoading && { opacity: 0.6 },
            ]}
            className="border border-border rounded-lg py-3 flex-row items-center justify-center"
          >
            <Text className="text-2xl mr-3">🔍</Text>
            <Text className="text-foreground font-semibold">Entrar com Google</Text>
          </Pressable>

          {/* Apple Button */}
          <Pressable
            disabled={isLoading}
            style={({ pressed }) => [
              { opacity: pressed ? 0.8 : 1 },
              isLoading && { opacity: 0.6 },
            ]}
            className="border border-border rounded-lg py-3 flex-row items-center justify-center"
          >
            <Text className="text-2xl mr-3">🍎</Text>
            <Text className="text-foreground font-semibold">Entrar com Apple</Text>
          </Pressable>
        </View>

        {/* Register Link */}
        <View className="flex-row items-center justify-center">
          <Text className="text-muted text-sm">Não tem conta? </Text>
          <Pressable disabled={isLoading} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <Text className="text-reluiz-primary font-bold text-sm">Criar agora</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
