import { ScrollView, View, Text, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ReportsScreen() {
  const reports = [
    {
      id: 'sales',
      title: 'Relatório de Vendas',
      description: 'Análise completa de vendas por período',
      icon: 'chart.line.uptrend.xyaxis',
      color: '#3B82F6',
    },
    {
      id: 'inventory',
      title: 'Relatório de Estoque',
      description: 'Movimentação e saldo de produtos',
      icon: 'archivebox.fill',
      color: '#10B981',
    },
    {
      id: 'financial',
      title: 'Relatório Financeiro',
      description: 'Fluxo de caixa, receitas e despesas',
      icon: 'chart.pie.fill',
      color: '#F59E0B',
    },
    {
      id: 'customers',
      title: 'Relatório de Clientes',
      description: 'Análise de clientes e compras',
      icon: 'person.2.fill',
      color: '#EF4444',
    },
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
            <Text className="text-white text-2xl font-bold">Relatórios</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Análise completa do seu negócio
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          {reports.map((report) => (
            <Pressable
              key={report.id}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface border border-border rounded-2xl p-4 flex-row items-center gap-4">
                <View
                  className="w-14 h-14 rounded-lg items-center justify-center"
                  style={{ backgroundColor: report.color + '20' }}
                >
                  <IconSymbol size={28} name={report.icon as any} color={report.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {report.title}
                  </Text>
                  <Text className="text-xs text-muted mt-1">
                    {report.description}
                  </Text>
                </View>
                <Text className="text-2xl text-muted">›</Text>
              </View>
            </Pressable>
          ))}

          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 mt-4">
            <Text className="text-sm font-semibold text-foreground mb-2">
              💡 Dica
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Use os relatórios para acompanhar o desempenho do seu negócio e tomar decisões baseadas em dados.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
