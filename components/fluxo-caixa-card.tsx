import { View, Text, ScrollView } from 'react-native';
import { FluxoCaixaReport } from '@/hooks/use-advanced-reports';

interface FluxoCaixaCardProps {
  relatorio: FluxoCaixaReport[];
}

export function FluxoCaixaCard({ relatorio }: FluxoCaixaCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const totalEntradas = relatorio.reduce((sum, item) => sum + item.entradas, 0);
  const totalSaidas = relatorio.reduce((sum, item) => sum + item.saidas, 0);
  const saldoFinal = relatorio[relatorio.length - 1]?.saldo_acumulado || 0;

  return (
    <ScrollView className="bg-white rounded-lg p-4 mb-4">
      <Text className="text-xl font-bold text-foreground mb-4">💰 Fluxo de Caixa - Últimos 7 Dias</Text>

      {/* Resumo */}
      <View className="flex-row justify-between mb-4 gap-2">
        <View className="flex-1 bg-green-50 p-3 rounded-lg">
          <Text className="text-green-900 text-xs font-semibold">Entradas</Text>
          <Text className="text-green-900 font-bold">{formatCurrency(totalEntradas)}</Text>
        </View>
        <View className="flex-1 bg-red-50 p-3 rounded-lg">
          <Text className="text-red-900 text-xs font-semibold">Saídas</Text>
          <Text className="text-red-900 font-bold">{formatCurrency(totalSaidas)}</Text>
        </View>
        <View className="flex-1 bg-blue-50 p-3 rounded-lg">
          <Text className="text-blue-900 text-xs font-semibold">Saldo Final</Text>
          <Text className={`font-bold ${saldoFinal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(saldoFinal)}
          </Text>
        </View>
      </View>

      {/* Tabela de Dias */}
      <View className="border border-border rounded-lg overflow-hidden">
        {/* Header */}
        <View className="flex-row bg-primary p-3">
          <Text className="flex-1 text-white font-bold text-xs">Período</Text>
          <Text className="flex-1 text-white font-bold text-xs text-right">Entradas</Text>
          <Text className="flex-1 text-white font-bold text-xs text-right">Saídas</Text>
          <Text className="flex-1 text-white font-bold text-xs text-right">Saldo</Text>
        </View>

        {/* Linhas */}
        {relatorio.map((item, index) => (
          <View
            key={index}
            className={`flex-row p-3 border-b border-border ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}
          >
            <Text className="flex-1 text-foreground text-xs font-medium">{item.periodo}</Text>
            <Text className="flex-1 text-green-600 text-xs text-right font-semibold">
              {formatCurrency(item.entradas)}
            </Text>
            <Text className="flex-1 text-red-600 text-xs text-right font-semibold">
              {formatCurrency(item.saidas)}
            </Text>
            <Text
              className={`flex-1 text-xs text-right font-bold ${
                item.saldo_acumulado >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(item.saldo_acumulado)}
            </Text>
          </View>
        ))}
      </View>

      {/* Observação */}
      <Text className="text-muted text-xs mt-3">
        💡 Saldo acumulado mostra o fluxo de caixa cumulativo ao longo dos dias.
      </Text>
    </ScrollView>
  );
}
