import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Report {
  id: string;
  name: string;
  type: string;
  generatedAt: string;
  fileSize: number;
}

export default function PdfReportsScreen() {
  const router = useRouter();
  const colors = useColors();

  const [reports, setReports] = useState<Report[]>([
    {
      id: 'report_1',
      name: 'DRE - Maio 2026',
      type: 'dre',
      generatedAt: '2026-05-05',
      fileSize: 245,
    },
    {
      id: 'report_2',
      name: 'Fluxo de Caixa - Maio 2026',
      type: 'cashflow',
      generatedAt: '2026-05-04',
      fileSize: 312,
    },
    {
      id: 'report_3',
      name: 'Rentabilidade - Maio 2026',
      type: 'profitability',
      generatedAt: '2026-05-03',
      fileSize: 189,
    },
  ]);

  const [selectedPeriod, setSelectedPeriod] = useState('maio-2026');

  const handleGenerateReport = (type: string) => {
    Alert.alert('Gerando', `Gerando relatório de ${type}...`);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDownload = (reportId: string) => {
    Alert.alert('Download', 'Relatório baixado com sucesso!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleShare = (reportId: string) => {
    Alert.alert(
      'Compartilhar',
      'Escolha o método de compartilhamento',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Email',
          onPress: () => {
            Alert.alert('Sucesso', 'Relatório compartilhado via email!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
        {
          text: 'WhatsApp',
          onPress: () => {
            Alert.alert('Sucesso', 'Relatório compartilhado via WhatsApp!');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleDelete = (reportId: string) => {
    Alert.alert(
      'Deletar',
      'Tem certeza que deseja deletar este relatório?',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Deletar',
          onPress: () => {
            setReports(reports.filter(r => r.id !== reportId));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/financial" />
          <Text className="text-white text-2xl font-bold flex-1">Relatórios PDF</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seletor de Período */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Período</Text>
            <View className="flex-row gap-2">
              {['abril-2026', 'maio-2026', 'junho-2026'].map(period => (
                <Pressable
                  key={period}
                  onPress={() => setSelectedPeriod(period)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className={`flex-1 rounded-lg py-2 ${
                    selectedPeriod === period ? 'bg-primary' : 'bg-surface border border-border'
                  }`}
                >
                  <Text className={`text-xs font-semibold text-center ${
                    selectedPeriod === period ? 'text-white' : 'text-foreground'
                  }`}>
                    {period === 'abril-2026' ? 'Abr' : period === 'maio-2026' ? 'Mai' : 'Jun'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Gerar Relatórios */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Gerar Novo Relatório</Text>
            <View className="gap-2">
              {[
                { name: 'DRE', icon: '📊', type: 'dre' },
                { name: 'Fluxo de Caixa', icon: '💰', type: 'cashflow' },
                { name: 'Rentabilidade', icon: '📈', type: 'profitability' },
                { name: 'Vendas', icon: '🛒', type: 'sales' },
                { name: 'Estoque', icon: '📦', type: 'inventory' },
              ].map(report => (
                <Pressable
                  key={report.type}
                  onPress={() => handleGenerateReport(report.name)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-row items-center justify-between bg-surface border border-border rounded-lg p-4"
                >
                  <View className="flex-row items-center gap-3">
                    <Text className="text-2xl">{report.icon}</Text>
                    <Text className="font-semibold text-foreground">{report.name}</Text>
                  </View>
                  <Text className="text-primary font-bold">+</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Relatórios Gerados */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Relatórios Gerados ({reports.length})</Text>
            {reports.length === 0 ? (
              <View className="bg-surface border border-border rounded-lg p-6 items-center">
                <Text className="text-muted text-center">Nenhum relatório gerado ainda</Text>
              </View>
            ) : (
              reports.map(report => (
                <View
                  key={report.id}
                  className="bg-surface border border-border rounded-lg p-4"
                >
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <Text className="font-bold text-foreground">{report.name}</Text>
                      <Text className="text-xs text-muted mt-1">
                        {report.generatedAt} • {report.fileSize} KB
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => handleDownload(report.id)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="flex-1 bg-primary rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold text-center">Baixar</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleShare(report.id)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="flex-1 bg-blue-500 rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold text-center">Compartilhar</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDelete(report.id)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="flex-1 bg-red-500 rounded px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold text-center">Deletar</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">📄 Sobre Relatórios</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Gere relatórios profissionais em PDF para compartilhar com seu contador, sócios ou clientes. Todos os relatórios incluem gráficos e análises detalhadas.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
