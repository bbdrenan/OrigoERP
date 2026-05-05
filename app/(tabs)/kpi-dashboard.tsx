import { ScrollView, Text, View, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface KPI {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
  target?: number;
  icon: string;
  color: string;
}

export default function KPIDashboardScreen() {
  const router = useRouter();
  const colors = useColors();

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');

  const kpis: KPI[] = [
    {
      id: 'revenue',
      name: 'Receita Total',
      value: 45000,
      unit: 'R$',
      trend: 'up',
      trendPercent: 12.5,
      target: 50000,
      icon: '💰',
      color: '#10b981',
    },
    {
      id: 'profit',
      name: 'Lucro Líquido',
      value: 12500,
      unit: 'R$',
      trend: 'up',
      trendPercent: 8.3,
      target: 15000,
      icon: '📈',
      color: '#3b82f6',
    },
    {
      id: 'roi',
      name: 'ROI',
      value: 28,
      unit: '%',
      trend: 'stable',
      trendPercent: 0,
      target: 30,
      icon: '🎯',
      color: '#f59e0b',
    },
    {
      id: 'avgTicket',
      name: 'Ticket Médio',
      value: 250,
      unit: 'R$',
      trend: 'up',
      trendPercent: 5.2,
      target: 300,
      icon: '🛒',
      color: '#8b5cf6',
    },
    {
      id: 'churn',
      name: 'Churn de Clientes',
      value: 5,
      unit: '%',
      trend: 'down',
      trendPercent: -2.1,
      target: 3,
      icon: '📉',
      color: '#ef4444',
    },
    {
      id: 'inventory',
      name: 'Giro de Estoque',
      value: 8.5,
      unit: 'x/mês',
      trend: 'up',
      trendPercent: 3.7,
      target: 10,
      icon: '📦',
      color: '#06b6d4',
    },
  ];

  const getProgress = (value: number, target: number): number => {
    return (value / target) * 100;
  };

  const topKPIs = kpis.filter(k => k.trend === 'up').sort((a, b) => b.trendPercent - a.trendPercent).slice(0, 3);
  const totalRevenue = 45000;
  const avgValue = totalRevenue / 7;

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/index" />
          <Text className="text-white text-2xl font-bold flex-1">KPIs em Tempo Real</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Seletor de Período */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Período</Text>
            <View className="flex-row gap-2">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(p => (
                <Pressable
                  key={p}
                  onPress={() => {
                    setPeriod(p);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className={`flex-1 rounded-lg py-2 ${
                    period === p ? 'bg-primary' : 'bg-surface border border-border'
                  }`}
                >
                  <Text className={`text-xs font-semibold text-center ${
                    period === p ? 'text-white' : 'text-foreground'
                  }`}>
                    {p === 'daily' ? 'Diário' : p === 'weekly' ? 'Semanal' : p === 'monthly' ? 'Mensal' : 'Anual'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Resumo Rápido */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Receita Total</Text>
                <Text className="text-2xl font-bold text-primary">R$ {(totalRevenue / 1000).toFixed(1)}k</Text>
              </View>
              <View className="flex-1 bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs text-muted mb-1">Valor Médio</Text>
                <Text className="text-2xl font-bold text-primary">R$ {avgValue.toFixed(0)}</Text>
              </View>
            </View>
          </View>

          {/* Top KPIs */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Top 3 Métricas</Text>
            {topKPIs.map(kpi => (
              <View key={kpi.id} className="bg-surface border border-border rounded-lg p-4">
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Text className="text-3xl">{kpi.icon}</Text>
                    <View className="flex-1">
                      <Text className="font-bold text-foreground">{kpi.name}</Text>
                      <Text className="text-sm text-muted mt-1">
                        {kpi.value} {kpi.unit}
                      </Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className="text-green-500 font-bold">↑ {kpi.trendPercent}%</Text>
                    {kpi.target && (
                      <Text className="text-xs text-muted mt-1">
                        Meta: {kpi.target} {kpi.unit}
                      </Text>
                    )}
                  </View>
                </View>

                {/* Progress Bar */}
                {kpi.target && (
                  <View className="gap-2">
                    <View className="h-2 bg-background rounded-full overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(getProgress(kpi.value, kpi.target), 100)}%`,
                          backgroundColor: kpi.color,
                        }}
                      />
                    </View>
                    <Text className="text-xs text-muted">
                      {Math.round(getProgress(kpi.value, kpi.target))}% da meta
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Todos os KPIs */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Todas as Métricas</Text>
            <View className="gap-2">
              {kpis.map(kpi => (
                <View key={kpi.id} className="flex-row items-center justify-between bg-surface border border-border rounded-lg p-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <Text className="text-2xl">{kpi.icon}</Text>
                    <View className="flex-1">
                      <Text className="font-semibold text-foreground text-sm">{kpi.name}</Text>
                      <Text className="text-xs text-muted">
                        {kpi.value} {kpi.unit}
                      </Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className={`font-bold text-sm ${
                      kpi.trend === 'up' ? 'text-green-500' : kpi.trend === 'down' ? 'text-red-500' : 'text-gray-500'
                    }`}>
                      {kpi.trend === 'up' ? '↑' : kpi.trend === 'down' ? '↓' : '→'} {kpi.trendPercent}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">📊 Sobre KPIs</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              Acompanhe suas métricas-chave em tempo real. Os dados são atualizados a cada 5 minutos.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
