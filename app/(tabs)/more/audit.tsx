import { ScrollView, View, Text } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';

export default function AuditScreen() {
  const auditLogs = [
    { id: 1, action: 'Login', user: 'Você', time: '10:30', date: '05/05/2026' },
    { id: 2, action: 'Criou venda', user: 'Você', time: '10:15', date: '05/05/2026' },
    { id: 3, action: 'Editou cliente', user: 'Você', time: '09:45', date: '05/05/2026' },
    { id: 4, action: 'Backup criado', user: 'Sistema', time: '08:00', date: '05/05/2026' },
    { id: 5, action: 'Login', user: 'Você', time: '07:30', date: '04/05/2026' },
  ];

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Auditoria</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Histórico de alterações e ações
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-2">
            <Text className="text-sm font-semibold text-foreground">
              📋 Registro de Auditoria
            </Text>
            <Text className="text-xs text-foreground">
              Todas as ações são registradas para garantir segurança e rastreabilidade.
            </Text>
          </View>

          <Text className="text-lg font-bold text-foreground mt-2">
            Ações Recentes
          </Text>

          {auditLogs.map((log) => (
            <View
              key={log.id}
              className="bg-surface border border-border rounded-lg p-4 flex-row items-start gap-3"
            >
              <View className="w-10 h-10 rounded-full bg-reluiz-primary items-center justify-center">
                <Text className="text-white font-bold text-sm">
                  {log.action[0]}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  {log.action}
                </Text>
                <Text className="text-xs text-muted mt-1">
                  Por: {log.user} • {log.time} em {log.date}
                </Text>
              </View>
            </View>
          ))}

          <View className="bg-green-50 rounded-lg p-4 border border-green-200 mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              ✓ Segurança
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Todos os dados são criptografados e protegidos. O histórico de auditoria é mantido por 90 dias.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
