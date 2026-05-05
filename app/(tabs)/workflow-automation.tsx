import { ScrollView, Text, View, Pressable, Switch, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Workflow {
  id: string;
  name: string;
  trigger: string;
  actions: string[];
  enabled: boolean;
  runCount: number;
  lastRun?: string;
}

export default function WorkflowAutomationScreen() {
  const router = useRouter();
  const colors = useColors();

  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: 'wf_1',
      name: 'Enviar Recibo via WhatsApp',
      trigger: 'Nova Venda',
      actions: ['WhatsApp', 'NF-e'],
      enabled: true,
      runCount: 142,
      lastRun: '2026-05-05',
    },
    {
      id: 'wf_2',
      name: 'Alertar Estoque Crítico',
      trigger: 'Estoque Crítico',
      actions: ['Notificação', 'Email'],
      enabled: true,
      runCount: 8,
      lastRun: '2026-05-05',
    },
    {
      id: 'wf_3',
      name: 'Notificar Meta Atingida',
      trigger: 'Meta Atingida',
      actions: ['WhatsApp', 'Notificação'],
      enabled: true,
      runCount: 3,
    },
    {
      id: 'wf_4',
      name: 'Gerar NF-e Automática',
      trigger: 'Pagamento Recebido',
      actions: ['NF-e', 'Email'],
      enabled: false,
      runCount: 0,
    },
  ]);

  const handleToggle = (workflowId: string) => {
    setWorkflows(workflows.map(w => {
      if (w.id === workflowId) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return { ...w, enabled: !w.enabled };
      }
      return w;
    }));
  };

  const handleExecute = (workflowId: string) => {
    Alert.alert('Executando', 'Workflow iniciado com sucesso!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = (workflowId: string) => {
    Alert.alert(
      'Deletar Workflow',
      'Tem certeza que deseja deletar este workflow?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Deletar',
          onPress: () => {
            setWorkflows(workflows.filter(w => w.id !== workflowId));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const enabledCount = workflows.filter(w => w.enabled).length;
  const totalRuns = workflows.reduce((sum, w) => sum + w.runCount, 0);

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Automações</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Ativas</Text>
                <Text className="text-2xl font-bold text-primary">{enabledCount}/{workflows.length}</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Execuções</Text>
                <Text className="text-2xl font-bold text-primary">{totalRuns}</Text>
              </View>
            </View>
          </View>

          {/* Workflows */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-foreground">Workflows</Text>
              <Pressable
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg px-4 py-2"
              >
                <Text className="text-white text-sm font-semibold">+ Novo</Text>
              </Pressable>
            </View>

            {workflows.map(workflow => (
              <View
                key={workflow.id}
                className={`border rounded-lg p-4 ${
                  workflow.enabled
                    ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
                    : 'bg-surface border-border'
                }`}
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <Text className="font-bold text-foreground">{workflow.name}</Text>
                    <Text className="text-xs text-muted mt-1">Gatilho: {workflow.trigger}</Text>
                  </View>
                  <Switch
                    value={workflow.enabled}
                    onValueChange={() => handleToggle(workflow.id)}
                  />
                </View>

                {/* Ações */}
                <View className="flex-row gap-2 mb-3 flex-wrap">
                  {workflow.actions.map((action, idx) => (
                    <View
                      key={idx}
                      className="bg-primary bg-opacity-20 rounded-full px-3 py-1"
                    >
                      <Text className="text-xs font-semibold text-primary">{action}</Text>
                    </View>
                  ))}
                </View>

                {/* Estatísticas */}
                <View className="pt-3 border-t border-current border-opacity-20 flex-row items-center justify-between">
                  <Text className="text-xs text-muted">
                    {workflow.runCount} execuções
                    {workflow.lastRun && ` • Última: ${workflow.lastRun}`}
                  </Text>
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => handleExecute(workflow.id)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="bg-primary rounded px-3 py-1"
                    >
                      <Text className="text-white text-xs font-semibold">Executar</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDelete(workflow.id)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="bg-red-500 rounded px-3 py-1"
                    >
                      <Text className="text-white text-xs font-semibold">Deletar</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Exemplos */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">💡 Exemplos de Automações</Text>
            <View className="gap-2">
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Enviar recibo via WhatsApp após venda</Text>
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Alertar estoque crítico por email</Text>
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Gerar NF-e automaticamente ao receber pagamento</Text>
              <Text className="text-xs text-blue-800 dark:text-blue-200">• Notificar quando meta de vendas é atingida</Text>
            </View>
          </View>

          {/* Informações */}
          <View className="bg-amber-50 dark:bg-amber-900 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
            <Text className="font-bold text-amber-900 dark:text-amber-100 mb-2">⚙️ Como Funciona</Text>
            <Text className="text-sm text-amber-800 dark:text-amber-200">
              Defina um gatilho (evento) e as ações que devem ser executadas automaticamente. O sistema executará as ações sempre que o gatilho ocorrer.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
