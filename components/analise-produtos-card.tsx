import { View, Text, ScrollView } from 'react-native';
import { AnaliseProductosReport } from '@/hooks/use-advanced-reports';

interface AnaliseProdutosCardProps {
  relatorio: AnaliseProductosReport[];
}

export function AnaliseProdutosCard({ relatorio }: AnaliseProdutosCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getMedalha = (posicao: number) => {
    switch (posicao) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `#${posicao}`;
    }
  };

  const getCorRanking = (posicao: number) => {
    switch (posicao) {
      case 1:
        return 'bg-yellow-50';
      case 2:
        return 'bg-gray-50';
      case 3:
        return 'bg-orange-50';
      default:
        return 'bg-white';
    }
  };

  return (
    <ScrollView className="bg-white rounded-lg p-4 mb-4">
      <Text className="text-xl font-bold text-foreground mb-4">📦 Análise de Produtos - Ranking</Text>

      {relatorio.length === 0 ? (
        <View className="p-4 bg-gray-50 rounded-lg">
          <Text className="text-muted text-center">Nenhum produto vendido ainda</Text>
        </View>
      ) : (
        <View className="border border-border rounded-lg overflow-hidden">
          {/* Header */}
          <View className="flex-row bg-primary p-3">
            <Text className="w-10 text-white font-bold text-xs">Pos</Text>
            <Text className="flex-1 text-white font-bold text-xs">Produto</Text>
            <Text className="w-16 text-white font-bold text-xs text-right">Receita</Text>
            <Text className="w-12 text-white font-bold text-xs text-right">%</Text>
          </View>

          {/* Linhas */}
          {relatorio.map((item, index) => (
            <View key={item.produto_id} className={`flex-row p-3 border-b border-border ${getCorRanking(item.posicao_ranking)}`}>
              <Text className="w-10 text-lg font-bold text-center">{getMedalha(item.posicao_ranking)}</Text>
              <View className="flex-1">
                <Text className="text-foreground font-semibold text-sm">{item.nome}</Text>
                <Text className="text-muted text-xs">
                  {item.quantidade_vendida} un. | Lucro: {formatCurrency(item.lucro)}
                </Text>
              </View>
              <Text className="w-16 text-foreground font-bold text-right text-sm">
                {formatCurrency(item.receita_total)}
              </Text>
              <Text className="w-12 text-primary font-bold text-right text-sm">
                {formatPercent(item.participacao_receita)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Insights */}
      {relatorio.length > 0 && (
        <View className="mt-4 p-3 bg-blue-50 rounded-lg">
          <Text className="text-blue-900 font-semibold text-sm mb-2">💡 Insights:</Text>
          <Text className="text-blue-900 text-xs mb-1">
            • Produto mais vendido: <Text className="font-bold">{relatorio[0]?.nome}</Text>
          </Text>
          <Text className="text-blue-900 text-xs mb-1">
            • Margem média: {formatPercent(relatorio.reduce((sum, p) => sum + p.margem_lucro, 0) / relatorio.length)}
          </Text>
          <Text className="text-blue-900 text-xs">
            • Top 3 produtos representam{' '}
            {formatPercent(
              relatorio
                .slice(0, 3)
                .reduce((sum, p) => sum + p.participacao_receita, 0)
            )}{' '}
            da receita
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
