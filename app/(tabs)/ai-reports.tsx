import { ScrollView, View, Text, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useAIReports } from '@/hooks/use-ai-reports';
import { useState } from 'react';

export default function AIReportsScreen() {
  const colors = useColors();
  const { status, reports, insights, generateReport, getRecommendations } = useAIReports();
  const [selectedTab, setSelectedTab] = useState<'reports' | 'insights' | 'predictions'>('reports');

  const handleGenerateReport = async (type: 'sales' | 'inventory' | 'financial' | 'customer') => {
    try {
      await generateReport(type);
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
    }
  };

  const handleGetRecommendations = async () => {
    try {
      await getRecommendations();
    } catch (error) {
      console.error('Erro ao obter recomendações:', error);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'recommendation':
        return '💡';
      case 'alert':
        return '🚨';
      case 'opportunity':
        return '🎯';
      case 'warning':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'recommendation':
        return 'bg-blue-50 border-blue-300';
      case 'alert':
        return 'bg-red-50 border-red-300';
      case 'opportunity':
        return 'bg-green-50 border-green-300';
      case 'warning':
        return 'bg-yellow-50 border-yellow-300';
      default:
        return 'bg-surface border-border';
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Relatórios com IA</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {status.reportsGenerated} relatórios gerados
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm font-bold text-foreground">Status da IA</Text>
              <Text className="text-sm font-bold text-reluiz-primary">
                {status.isAnalyzing ? '⏳ Analisando...' : '✅ Pronto'}
              </Text>
            </View>
            {status.lastAnalysisTime && (
              <Text className="text-xs text-muted">
                Último relatório: {status.lastAnalysisTime.toLocaleString('pt-BR')}
              </Text>
            )}
          </View>

          {/* Abas */}
          <View className="flex-row gap-2 bg-surface rounded-lg p-1">
            <Pressable
              onPress={() => setSelectedTab('reports')}
              className={`flex-1 ${selectedTab === 'reports' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'reports' ? 'text-white' : 'text-foreground'
                }`}
              >
                📊 Relatórios
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('insights')}
              className={`flex-1 ${selectedTab === 'insights' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'insights' ? 'text-white' : 'text-foreground'
                }`}
              >
                💡 Insights
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('predictions')}
              className={`flex-1 ${selectedTab === 'predictions' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'predictions' ? 'text-white' : 'text-foreground'
                }`}
              >
                🔮 Previsões
              </Text>
            </Pressable>
          </View>

          {/* Conteúdo das Abas */}
          {selectedTab === 'reports' && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">Gerar Relatórios</Text>

              <View className="gap-2">
                <Pressable
                  onPress={() => handleGenerateReport('sales')}
                  disabled={status.isAnalyzing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-blue-700">📈 Relatório de Vendas</Text>
                      <Text className="text-xs text-blue-600 mt-1">Análise de vendas e tendências</Text>
                    </View>
                    {status.isAnalyzing && <ActivityIndicator color="#0a7ea4" size="small" />}
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => handleGenerateReport('inventory')}
                  disabled={status.isAnalyzing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-green-50 border border-green-300 rounded-lg p-4 flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-green-700">📦 Relatório de Estoque</Text>
                      <Text className="text-xs text-green-600 mt-1">Análise de inventário e previsões</Text>
                    </View>
                    {status.isAnalyzing && <ActivityIndicator color="#22c55e" size="small" />}
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => handleGenerateReport('financial')}
                  disabled={status.isAnalyzing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-purple-50 border border-purple-300 rounded-lg p-4 flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-purple-700">💰 Relatório Financeiro</Text>
                      <Text className="text-xs text-purple-600 mt-1">Análise de fluxo e rentabilidade</Text>
                    </View>
                    {status.isAnalyzing && <ActivityIndicator color="#a855f7" size="small" />}
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => handleGenerateReport('customer')}
                  disabled={status.isAnalyzing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-orange-50 border border-orange-300 rounded-lg p-4 flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-orange-700">👥 Relatório de Clientes</Text>
                      <Text className="text-xs text-orange-600 mt-1">Análise de comportamento e segmentação</Text>
                    </View>
                    {status.isAnalyzing && <ActivityIndicator color="#f97316" size="small" />}
                  </View>
                </Pressable>
              </View>

              {/* Relatórios Gerados */}
              {reports.length > 0 && (
                <View className="gap-2 pt-4 border-t border-border">
                  <Text className="text-sm font-bold text-foreground">Relatórios Recentes</Text>
                  <FlatList
                    data={reports.slice(0, 5)}
                    keyExtractor={(item) => item.id}
                    scrollEnabled={false}
                    renderItem={({ item }) => (
                      <View className="bg-surface border border-border rounded-lg p-3 mb-2">
                        <View className="flex-row items-start justify-between mb-1">
                          <Text className="text-sm font-semibold text-foreground flex-1">{item.title}</Text>
                          <Text className="text-xs text-muted">
                            {item.generatedAt.toLocaleString('pt-BR')}
                          </Text>
                        </View>
                        <Text className="text-xs text-muted">{item.insights.length} insights</Text>
                      </View>
                    )}
                  />
                </View>
              )}
            </View>
          )}

          {selectedTab === 'insights' && (
            <View className="gap-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-foreground">Insights da IA</Text>
                <Pressable
                  onPress={handleGetRecommendations}
                  disabled={status.isAnalyzing}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-reluiz-primary rounded-lg px-3 py-1">
                    <Text className="text-white text-xs font-bold">
                      {status.isAnalyzing ? '⏳' : '🔄'} Atualizar
                    </Text>
                  </View>
                </Pressable>
              </View>

              {insights.length > 0 ? (
                <FlatList
                  data={insights}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <View className={`border rounded-lg p-4 mb-3 ${getInsightColor(item.type)}`}>
                      <View className="flex-row items-start gap-3">
                        <Text className="text-2xl">{getInsightIcon(item.type)}</Text>
                        <View className="flex-1">
                          <View className="flex-row items-center justify-between mb-1">
                            <Text className="text-sm font-bold text-foreground flex-1">{item.title}</Text>
                            <View className="bg-reluiz-primary rounded px-2 py-1">
                              <Text className="text-white text-xs font-bold">{item.confidence}%</Text>
                            </View>
                          </View>
                          <Text className="text-xs text-muted mb-2">{item.description}</Text>
                          {item.actionItems.length > 0 && (
                            <View className="gap-1">
                              {item.actionItems.map((action, idx) => (
                                <Text key={idx} className="text-xs text-foreground">
                                  • {action}
                                </Text>
                              ))}
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                  )}
                />
              ) : (
                <View className="items-center justify-center py-12">
                  <Text className="text-3xl">💡</Text>
                  <Text className="text-lg font-bold text-foreground mt-2">Sem Insights</Text>
                  <Text className="text-sm text-muted text-center mt-1">
                    Clique em "Atualizar" para gerar insights
                  </Text>
                </View>
              )}
            </View>
          )}

          {selectedTab === 'predictions' && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">Previsões Preditivas</Text>

              <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-blue-700">📊 Previsão de Vendas (30 dias)</Text>
                <Text className="text-xs text-blue-700">
                  Com base em histórico, a IA prevê um aumento de 15% nas vendas nos próximos 30 dias.
                </Text>
              </View>

              <View className="bg-green-50 border border-green-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-green-700">📦 Previsão de Estoque</Text>
                <Text className="text-xs text-green-700">
                  Produtos com maior demanda: Produto A (+25%), Produto B (+18%), Produto C (+12%)
                </Text>
              </View>

              <View className="bg-purple-50 border border-purple-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-purple-700">💰 Previsão de Lucro</Text>
                <Text className="text-xs text-purple-700">
                  Margem de lucro esperada: 32% (aumento de 5% vs. mês anterior)
                </Text>
              </View>

              <View className="bg-orange-50 border border-orange-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-orange-700">👥 Previsão de Clientes</Text>
                <Text className="text-xs text-orange-700">
                  Taxa de retenção: 88% | Novos clientes esperados: +12 | Churn: 2%
                </Text>
              </View>

              <View className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-yellow-700">🎯 Sazonalidade</Text>
                <Text className="text-xs text-yellow-700">
                  Período de pico esperado em 45 dias. Recomenda-se aumentar estoque em 30%.
                </Text>
              </View>
            </View>
          )}

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre Relatórios com IA</Text>
            <Text className="text-xs text-blue-700">
              A IA analisa seus dados e gera insights automáticos, previsões e recomendações para melhorar seu negócio.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
