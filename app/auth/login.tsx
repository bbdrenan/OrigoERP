import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useEmailAuth } from '@/hooks/use-email-auth';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';
import { Link } from 'expo-router';

export default function LoginScreen() {
  const colors = useColors();
  const { login, loading, error } = useEmailAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const handleLogin = async () => {
    try {
      setFormError('');

      if (!email || !password) {
        setFormError('Preencha email e senha');
        return;
      }

      await login(email, password);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao fazer login');
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-12 items-center">
          <Text className="text-4xl font-bold text-white">ReLuiz</Text>
          <Text className="text-blue-100 text-sm mt-2">Business ERP</Text>
        </View>

        {/* Form */}
        <View className="flex-1 px-6 py-8 gap-6">
          <View className="gap-2">
            <Text className="text-lg font-bold text-foreground">Login</Text>
            <Text className="text-sm text-muted">Acesse sua conta para continuar</Text>
          </View>

          {/* Email */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Email</Text>
            <TextInput
              placeholder="seu@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Senha */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Senha</Text>
            <TextInput
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              editable={!loading}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Erros */}
          {(formError || error) && (
            <View className="bg-red-50 border border-red-300 rounded-lg p-3">
              <Text className="text-sm text-red-700">{formError || error}</Text>
            </View>
          )}

          {/* Botão Login */}
          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View className="bg-reluiz-primary rounded-lg py-4 items-center flex-row justify-center gap-2">
              {loading && <ActivityIndicator color="white" size="small" />}
              <Text className="text-white font-bold text-base">
                {loading ? 'Entrando...' : 'Entrar'}
              </Text>
            </View>
          </Pressable>

          {/* Recuperar Senha */}
          <Pressable>
            <Text className="text-center text-sm text-reluiz-primary font-semibold">
              Esqueceu a senha?
            </Text>
          </Pressable>

          {/* Divisor */}
          <View className="flex-row items-center gap-3 my-4">
            <View className="flex-1 h-px bg-border" />
            <Text className="text-xs text-muted">OU</Text>
            <View className="flex-1 h-px bg-border" />
          </View>

          {/* Registrar */}
          <View className="gap-2">
            <Text className="text-center text-sm text-muted">Não tem conta?</Text>
            <Link href="/(tabs)" asChild>
              <Pressable
                style={({ pressed }) => [
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View className="border border-reluiz-primary rounded-lg py-4 items-center">
                  <Text className="text-reluiz-primary font-bold text-base">
                    Criar Conta
                  </Text>
                </View>
              </Pressable>
            </Link>
          </View>

          {/* Info */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2 mt-4">
            <Text className="text-xs font-bold text-blue-700">💡 Dica</Text>
            <Text className="text-xs text-blue-700">
              Use as credenciais de teste:{'\n'}
              Email: teste@reluiz.com{'\n'}
              Senha: 123456
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
