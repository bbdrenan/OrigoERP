import { ScrollView, Text, View, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface KPI {
  name: string;
  value: number;
  target: number;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
}

interface Recommendation {
  title: string;
  priority: 'critical' | 'high' | 'medium';
  impact: string;
  roi: number;
}

export default function ConsultantAdvancedScreen() {
  const router = useRouter();
  const colors = useColors();

  const kpis: KPI[] = [
    { name: 'Receita Mensal', value: 45000, target: 50000, trend: 'up', trendPercent: 8.5 },
    { name: 'Margem de Lucro', value: 32, target: 35, trend: 'stable', trendPercent: 0 },
    { name: 'Ticket Médio', value: 185, target: 200, trend: 'down', trendPercent: -5.2 },
    { name: 'Churn', value: 8, target: 5, trend: 'up', trendPercent: 3.2 },
    { name: 'Giro Estoque', value: 4.2, target: 5, trend: 'stable', trendPercent: 0 },
    { name: 'ROI', value: 28, target: 30, trend: 'up', trendPercent: 2.1 },
  ];

  const recommendations: Recommendation[] = [
    { title: 'Aumentar Margem de Lucro', priority: 'critical', impact: '+R$ 1.350/mês', roi: 15 },
    { title: 'Reduzir Churn', priority: 'high', impact: '+R$ 3.700-5.550/mês', roi: 25 },
    { title: 'Aumentar Ticket Médio', priority: 'high', impact: '+R$ 2.775/mês', roi: 18 },
  ];

  const forecasts = [
    { metric: 'Receita', current: 45000, forecast: 52000, confidence: 85 },
    { metric: 'Lucro', current: 14400, forecast: 16640, confidence: 78 },
  ];

  const onTargetKPIs = kpis.filter(k => k.value >= k.target).length;
  const healthStatus = onTargetKPIs >= 4 ? 'Excelente' : onTargetKPIs >= 3 ? 'Bom' : 'Crítico';
  const healthColor = onTargetKPIs >= 4 ? 'text-green-600' : onTargetKPIs >= 3 ? 'text-yellow-600' : 'text-red-600';

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 dark:bg-red-900 border-red-300 dark:border-red-700';
      case 'high':
        return 'bg-orange-100 dark:bg-orange-900 border-orange-300 dark:border-orange-700';
      default:
        return 'bg-yellow-100 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return '📈';
      case 'down':
        return '📉';
      default:
        return '➡️';
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/index" />
          <Text className="text-white text-2xl font-bold flex-1">Modo Consultor</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Resumo Executivo */}
          <View className="bg-gradient-to-r from-primary to-blue-600 rounded-lg p-6 gap-3">
            <Text className="text-white text-lg font-bold">Resumo Executivo</Text>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-white text-sm">Saúde do Negócio</Text>
                <Text className={`text-lg font-bold ${healthColor}`}>{healthStatus}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-white text-sm">KPIs na Meta</Text>
                <Text className="text-white text-lg font-bold">{onTargetKPIs}/6</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-white text-sm">Recomendações</Text>
                <Text className="text-white text-lg font-bold">{recommendations.length}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-white text-sm">Previsão Acurácia</Text>
                <Text className="text-white text-lg font-bold">82%</Text>
              </View>
            </View>
          </View>

          {/* KPIs */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">KPIs Principais</Text>
            {kpis.map((kpi, idx) => {
              const variance = ((kpi.value - kpi.target) / kpi.target) * 100;
              const isOnTarget = kpi.value >= kpi.target;
              return (
                <View
                  key={idx}
                  className={`border rounded-lg p-4 ${
                    isOnTarget
                      ? 'bg-green-50 dark:bg-green-900 border-green-300 dark:border-green-700'
                      : 'bg-surface border-border'
                  }`}
                >
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-1">
                      <Text className="font-bold text-foreground text-sm">{kpi.name}</Text>
                      <Text className="text-xs text-muted mt-1">
                        Meta: {kpi.target} | Atual: {kpi.value}
                      </Text>
                    </View>
                    <Text className="text-2xl">{getTrendIcon(kpi.trend)}</Text>
                  </View>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1 bg-gray-300 dark:bg-gray-600 rounded-full h-2 mr-3">
                      <View
                        className="bg-primary rounded-full h-2"
                        style={{ width: `${Math.min((kpi.value / kpi.target) * 100, 100)}%` }}
                      />
                    </View>
                    <Text className={`text-xs font-bold ${isOnTarget ? 'text-green-600' : 'text-red-600'}`}>
                      {variance > 0 ? '+' : ''}{Math.round(variance)}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Recomendações */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Recomendações de IA</Text>
            {recommendations.map((rec, idx) => (
              <View key={idx} className={`border rounded-lg p-4 ${getPriorityColor(rec.priority)}`}>
                <View className="flex-row items-start justify-between mb-2">
                  <Text className="font-bold text-foreground text-sm flex-1">{rec.title}</Text>
                  <Text className="text-xs font-bold bg-white dark:bg-gray-800 px-2 py-1 rounded">
                    ROI: {rec.roi}%
                  </Text>
                </View>
                <Text className="text-xs text-foreground">{rec.impact}</Text>
              </View>
            ))}
          </View>

          {/* Previsões */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Previsões (Próximo Mês)</Text>
            {forecasts.map((forecast, idx) => (
              <View key={idx} className="bg-surface border border-border rounded-lg p-4">
                <Text className="font-bold text-foreground text-sm mb-2">{forecast.metric}</Text>
                <View className="flex-row justify-between mb-2">
                  <View>
                    <Text className="text-xs text-muted">Atual</Text>
                    <Text className="font-bold text-foreground">R$ {forecast.current.toLocaleString()}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-xs text-muted">Previsto</Text>
                    <Text className="font-bold text-green-600">R$ {forecast.forecast.toLocaleString()}</Text>
                  </View>
                </View>
                <View className="bg-gray-300 dark:bg-gray-600 rounded-full h-2">
                  <View
                    className="bg-primary rounded-full h-2"
                    style={{ width: `${forecast.confidence}%` }}
                  />
                </View>
                <Text className="text-xs text-muted mt-1">Confiança: {forecast.confidence}%</Text>
              </View>
            ))}
          </View>

          {/* Ações Rápidas */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Ações Rápidas</Text>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-primary rounded-lg py-3"
            >
              <Text className="text-white font-semibold text-center">Gerar Relatório Completo</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-blue-500 rounded-lg py-3"
            >
              <Text className="text-white font-semibold text-center">Exportar para PDF</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="bg-green-500 rounded-lg py-3"
            >
              <Text className="text-white font-semibold text-center">Compartilhar com Sócios</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
