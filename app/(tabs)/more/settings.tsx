import { ScrollView, View, Text, Pressable, Switch, TextInput, Alert, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useBusiness } from '@/lib/business-context';
import { useThemeContext } from '@/lib/theme-provider';
import { useColors } from '@/hooks/use-colors';
import { useCloudBackup } from '@/hooks/use-cloud-backup';
import { useState, useEffect } from 'react';
import { BusinessSize } from '@/shared/types';
import { getUserPlan, cancelSubscription, hasActivePlan, PLANS } from '@/lib/stripe-service';
import { SyncDashboardEnhanced } from '@/components/sync-dashboard-enhanced';

export default function SettingsScreen() {
  const colors = useColors();
  const { state, dispatch } = useBusiness();
  const { colorScheme, setColorScheme } = useThemeContext();
  const { createBackup, getLastBackupTime } = useCloudBackup();
  
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');
  const [lastBackupTime, setLastBackupTime] = useState<string>('Nunca');
  const [isBackingUp, setIsBackingUp] = useState(false);
  
  // Dados da empresa
  const [companyName, setCompanyName] = useState(state.config?.name || '');
  const [businessSize, setBusinessSize] = useState<BusinessSize>(state.config?.size || BusinessSize.MEI);
  const [currency, setCurrency] = useState(state.config?.currency || 'BRL');
  const [isEditing, setIsEditing] = useState(false);

  // Assinatura Stripe
  const [userPlan, setUserPlan] = useState<string | null>(null);
  const [hasActive, setHasActive] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);

  useEffect(() => {
    loadLastBackupTime();
    loadUserSubscription();
  }, []);

  const loadUserSubscription = async () => {
    try {
      const userId = 'user-123';
      const plan = await getUserPlan(userId);
      const active = await hasActivePlan(userId);
      setUserPlan(plan);
      setHasActive(active);
    } catch (error) {
      console.error('Erro ao carregar assinatura:', error);
    }
  };

  const loadLastBackupTime = async () => {
    const lastBackup = await getLastBackupTime();
    if (lastBackup) {
      const formattedTime = lastBackup.toLocaleString('pt-BR');
      setLastBackupTime(formattedTime);
    }
  };

  const handleThemeToggle = (value: boolean) => {
    setIsDarkMode(value);
    setColorScheme(value ? 'dark' : 'light');
  };

  const handleSaveCompanyInfo = () => {
    if (!companyName.trim()) {
      Alert.alert('Erro', 'Nome da empresa é obrigatório');
      return;
    }

    dispatch({
      type: 'SET_CONFIG',
      payload: {
        id: state.config?.id || `config-${Date.now()}`,
        name: companyName.trim(),
        businessType: state.config?.businessType || 'retail',
        size: businessSize,
        currency,
        fiscalYear: state.config?.fiscalYear || 'calendar',
        createdAt: state.config?.createdAt || new Date(),
        updatedAt: new Date(),
      },
    });

    setIsEditing(false);
    Alert.alert('Sucesso', 'Dados da empresa atualizados com sucesso!');
  };

  const handleBackupNow = async () => {
    setIsBackingUp(true);
    const success = await createBackup(state);
    setIsBackingUp(false);
    
    if (success) {
      await loadLastBackupTime();
      Alert.alert('Sucesso', 'Backup criado com sucesso!');
    } else {
      Alert.alert('Erro', 'Falha ao criar backup');
    }
  };

  const handleResetData = () => {
    Alert.alert(
      'Resetar Dados',
      'Tem certeza que deseja resetar todos os dados? Esta acao nao pode ser desfeita.',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Resetar',
          onPress: () => {
            dispatch({ type: 'RESET' });
            Alert.alert('Sucesso', 'Todos os dados foram resetados');
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Cancelar Assinatura',
      'Tem certeza que deseja cancelar sua assinatura? Voce perdera acesso aos recursos premium.',
      [
        { text: 'Manter', onPress: () => {} },
        {
          text: 'Cancelar Assinatura',
          onPress: async () => {
            setIsCanceling(true);
            try {
              const userId = 'user-123';
              const success = await cancelSubscription(userId);
              if (success) {
                Alert.alert('Sucesso', 'Sua assinatura foi cancelada');
                await loadUserSubscription();
              } else {
                Alert.alert('Erro', 'Falha ao cancelar assinatura');
              }
            } catch (error) {
              Alert.alert('Erro', 'Erro ao cancelar assinatura');
            } finally {
              setIsCanceling(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Configurações</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Personalize seu ReLuiz Business
            </Text>
          </View>
        </View>

        {/* Dashboard de Sincronização */}
        <View className="border-b border-border">
          <SyncDashboardEnhanced />
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seção: Dados da Empresa */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-foreground">Dados da Empresa</Text>
              <Pressable
                onPress={() => setIsEditing(!isEditing)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              >
                <Text className="text-reluiz-primary font-semibold">
                  {isEditing ? 'Cancelar' : 'Editar'}
                </Text>
              </Pressable>
            </View>

            {isEditing ? (
              <View className="gap-4 bg-surface border border-border rounded-lg p-4">
                {/* Nome da Empresa */}
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Nome da Empresa</Text>
                  <TextInput
                    placeholder="Ex: Meu Negócio"
                    value={companyName}
                    onChangeText={setCompanyName}
                    className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                    placeholderTextColor="#999"
                  />
                </View>

                {/* Tamanho da Empresa */}
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Tamanho da Empresa</Text>
                  <View className="flex-row gap-2">
                    {Object.values(BusinessSize).map((size) => (
                      <Pressable
                        key={size}
                        onPress={() => setBusinessSize(size)}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                        className={`flex-1 rounded-lg py-2 ${
                          businessSize === size
                            ? 'bg-reluiz-primary'
                            : 'bg-background border border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold text-center ${
                            businessSize === size
                              ? 'text-white'
                              : 'text-foreground'
                          }`}
                        >
                          {size.toUpperCase()}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Moeda */}
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-foreground">Moeda</Text>
                  <View className="flex-row gap-2">
                    {['BRL', 'USD', 'EUR'].map((curr) => (
                      <Pressable
                        key={curr}
                        onPress={() => setCurrency(curr)}
                        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                        className={`flex-1 rounded-lg py-2 ${
                          currency === curr
                            ? 'bg-reluiz-primary'
                            : 'bg-background border border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold text-center ${
                            currency === curr
                              ? 'text-white'
                              : 'text-foreground'
                          }`}
                        >
                          {curr}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Botão Salvar */}
                <Pressable
                  onPress={handleSaveCompanyInfo}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="bg-reluiz-primary rounded-lg py-3 mt-2"
                >
                  <Text className="text-white font-bold text-center">Salvar Alterações</Text>
                </Pressable>
              </View>
            ) : (
              <View className="gap-3 bg-surface border border-border rounded-lg p-4">
                <View>
                  <Text className="text-xs text-muted mb-1">Nome</Text>
                  <Text className="text-base font-semibold text-foreground">
                    {companyName || 'Não configurado'}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted mb-1">Tamanho</Text>
                  <Text className="text-base font-semibold text-foreground">
                    {businessSize.toUpperCase()}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted mb-1">Moeda</Text>
                  <Text className="text-base font-semibold text-foreground">
                    {currency}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Seção: Preferências */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Preferências</Text>

            {/* Dark Mode */}
            <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">Modo Escuro</Text>
                <Text className="text-sm text-muted mt-1">Alternar entre tema claro e escuro</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={handleThemeToggle}
                trackColor={{ false: '#ccc', true: colors.primary }}
                thumbColor={isDarkMode ? colors.primary : '#f4f3f4'}
              />
            </View>
          </View>

          {/* Seção: Assinatura */}
          {hasActive && userPlan && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Sua Assinatura</Text>

              <View className="bg-gradient-to-r from-reluiz-primary to-blue-600 rounded-2xl p-6 gap-4">
                <View>
                  <Text className="text-sm font-semibold text-white opacity-90">Plano Ativo</Text>
                  <Text className="text-3xl font-bold text-white mt-1">
                    {userPlan ? ((PLANS as any)[userPlan]?.name || userPlan) : 'Sem Plano'}
                  </Text>
                </View>

                <View className="border-t border-white border-opacity-20 pt-4">
                  <View className="flex-row justify-between mb-3">
                    <Text className="text-white opacity-90">Proxima Renovacao</Text>
                    <Text className="text-white font-semibold">
                      {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-white opacity-90">Valor Mensal</Text>
                    <Text className="text-white font-semibold">
                      R$ {userPlan ? (((PLANS as any)[userPlan]?.price || 0) / 100).toFixed(2) : '0.00'}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={handleCancelSubscription}
                  disabled={isCanceling}
                  style={({ pressed }) => [{ opacity: pressed && !isCanceling ? 0.8 : 1 }]}
                  className="bg-white bg-opacity-20 rounded-lg py-3 mt-2"
                >
                  <Text className="text-white text-center font-semibold">
                    {isCanceling ? 'Cancelando...' : 'Cancelar Assinatura'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Seção: Backup & Sincronização */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Backup & Sincronização</Text>

            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <View>
                <Text className="text-sm font-semibold text-foreground">Último Backup</Text>
                <Text className="text-xs text-muted mt-1">{lastBackupTime}</Text>
              </View>

              <Pressable
                onPress={handleBackupNow}
                disabled={isBackingUp}
                style={({ pressed }) => [{ opacity: pressed && !isBackingUp ? 0.8 : 1 }]}
                className="bg-reluiz-primary rounded-lg py-3 mt-2"
              >
                {isBackingUp ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold text-center">Fazer Backup Agora</Text>
                )}
              </Pressable>
            </View>
          </View>

          {/* Seção: Sobre */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Sobre</Text>

            <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-3">
              <View className="flex-row items-start gap-3">
                <Text className="text-2xl">✨</Text>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">ReLuiz Business v1.0.0</Text>
                  <Text className="text-sm text-foreground mt-1">
                    Seu consultor digital para transformar dados em decisões estratégicas.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Seção: Perigo */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-red-600">Zona de Perigo</Text>

            <Pressable
              onPress={handleResetData}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-red-50 border border-red-300 rounded-lg py-3"
            >
              <Text className="text-red-600 font-bold text-center">Resetar Todos os Dados</Text>
            </Pressable>

            <View className="bg-red-50 rounded-lg p-4 border border-red-200">
              <Text className="text-xs text-red-600 leading-relaxed">
                ⚠️ Esta ação apagará todos os seus dados (vendas, clientes, estoque, etc). Faça um backup antes de resetar.
              </Text>
            </View>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
