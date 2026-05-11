import { View, Text, ScrollView } from 'react-native';
import { DREReport } from '@/hooks/use-advanced-reports';

interface DREReportCardProps {
  report: DREReport;
}

export function DREReportCard({ report }: DREReportCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <ScrollView className="bg-white rounded-lg p-4 mb-4">
      <Text className="text-xl font-bold text-foreground mb-4">📊 DRE - Demonstração de Resultado</Text>

      {/* Receita */}
      <View className="border-b border-border pb-3 mb-3">
        <View className="flex-row justify-between mb-2">
          <Text className="text-foreground">Receita Bruta</Text>
          <Text className="font-semibold text-foreground">{formatCurrency(report.receita_bruta)}</Text>
        </View>
        <View className="flex-row justify-between mb-2">
          <Text className="text-muted text-sm">(-) Deduções</Text>
          <Text className="text-muted text-sm">{formatCurrency(report.deducoes)}</Text>
        </View>
        <View className="flex-row justify-between bg-blue-50 p-2 rounded">
          <Text className="font-semibold text-blue-900">Receita Líquida</Text>
          <Text className="font-semibold text-blue-900">{formatCurrency(report.receita_liquida)}</Text>
        </View>
      </View>

      {/* Custo e Lucro Bruto */}
      <View className="border-b border-border pb-3 mb-3">
        <View className="flex-row justify-between mb-2">
          <Text className="text-foreground">(-) Custo de Vendas</Text>
          <Text className="font-semibold text-red-600">{formatCurrency(report.custo_vendas)}</Text>
        </View>
        <View className="flex-row justify-between bg-green-50 p-2 rounded">
          <Text className="font-semibold text-green-900">Lucro Bruto</Text>
          <Text className="font-semibold text-green-900">{formatCurrency(report.lucro_bruto)}</Text>
        </View>
      </View>

      {/* Despesas Operacionais */}
      <View className="border-b border-border pb-3 mb-3">
        <View className="flex-row justify-between mb-2">
          <Text className="text-foreground">(-) Despesas Operacionais</Text>
          <Text className="font-semibold text-red-600">{formatCurrency(report.despesas_operacionais)}</Text>
        </View>
        <View className="flex-row justify-between bg-yellow-50 p-2 rounded">
          <Text className="font-semibold text-yellow-900">Lucro Operacional</Text>
          <Text className="font-semibold text-yellow-900">{formatCurrency(report.lucro_operacional)}</Text>
        </View>
      </View>

      {/* Outras Receitas/Despesas */}
      {(report.outras_receitas > 0 || report.outras_despesas > 0) && (
        <View className="border-b border-border pb-3 mb-3">
          {report.outras_receitas > 0 && (
            <View className="flex-row justify-between mb-2">
              <Text className="text-foreground">(+) Outras Receitas</Text>
              <Text className="text-green-600">{formatCurrency(report.outras_receitas)}</Text>
            </View>
          )}
          {report.outras_despesas > 0 && (
            <View className="flex-row justify-between mb-2">
              <Text className="text-foreground">(-) Outras Despesas</Text>
              <Text className="text-red-600">{formatCurrency(report.outras_despesas)}</Text>
            </View>
          )}
        </View>
      )}

      {/* Lucro Líquido */}
      <View className="bg-gradient-to-r from-primary to-blue-600 p-4 rounded-lg">
        <View className="flex-row justify-between mb-2">
          <Text className="text-white font-bold text-lg">Lucro Líquido</Text>
          <Text className="text-white font-bold text-lg">{formatCurrency(report.lucro_liquido)}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-blue-100">Margem Líquida</Text>
          <Text className="text-blue-100 font-semibold">{formatPercent(report.margem_liquida)}</Text>
        </View>
      </View>
    </ScrollView>
  );
}
