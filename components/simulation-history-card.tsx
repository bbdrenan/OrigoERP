import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Simulation } from '@/hooks/use-simulation-history';

interface SimulationHistoryCardProps {
  simulations: Simulation[];
  onDelete: (id: string) => void;
  onCompare: (sim1: Simulation, sim2: Simulation) => void;
}

export function SimulationHistoryCard({
  simulations,
  onDelete,
  onCompare,
}: SimulationHistoryCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEmojiResultado = (resultado: string) => {
    switch (resultado) {
      case 'otimista':
        return '📈';
      case 'realista':
        return '📊';
      case 'pessimista':
        return '📉';
      default:
        return '❓';
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Deletar Simulação', 'Tem certeza que deseja deletar esta simulação?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Deletar',
        style: 'destructive',
        onPress: () => onDelete(id),
      },
    ]);
  };

  if (simulations.length === 0) {
    return (
      <View className="bg-white rounded-lg p-4 mb-4">
        <Text className="text-xl font-bold text-foreground mb-4">📝 Histórico de Simulações</Text>
        <View className="p-4 bg-gray-50 rounded-lg">
          <Text className="text-muted text-center">Nenhuma simulação realizada ainda</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView className="bg-white rounded-lg p-4 mb-4">
      <Text className="text-xl font-bold text-foreground mb-4">📝 Histórico de Simulações</Text>

      {simulations.map((sim, index) => (
        <View key={sim.id} className="mb-3 border border-border rounded-lg p-3 bg-gray-50">
          {/* Header */}
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1">
              <View className="flex-row items-center gap-2 mb-1">
                <Text className="text-lg font-bold text-foreground">{sim.nome}</Text>
                <Text className="text-lg">{getEmojiResultado(sim.resultado_esperado)}</Text>
              </View>
              <Text className="text-muted text-xs">{formatDate(sim.timestamp)}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(sim.id)}>
              <Text className="text-red-600 text-lg">🗑️</Text>
            </TouchableOpacity>
          </View>

          {/* Dados */}
          <View className="bg-white rounded p-2 mb-2">
            <View className="flex-row justify-between mb-1">
              <Text className="text-muted text-sm">Custos Fixos:</Text>
              <Text className="text-foreground font-semibold text-sm">
                {formatCurrency(sim.custos_fixos)}
              </Text>
            </View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-muted text-sm">Margem:</Text>
              <Text className="text-foreground font-semibold text-sm">{sim.margem_contribuicao_percent.toFixed(1)}%</Text>
            </View>
            <View className="flex-row justify-between bg-blue-50 p-2 rounded">
              <Text className="text-blue-900 font-semibold text-sm">PE:</Text>
              <Text className="text-blue-900 font-bold text-sm">{formatCurrency(sim.pe_calculado)}</Text>
            </View>
          </View>

          {/* Notas */}
          {sim.notas && (
            <View className="mb-2">
              <Text className="text-muted text-xs mb-1">Notas:</Text>
              <Text className="text-foreground text-xs italic">{sim.notas}</Text>
            </View>
          )}

          {/* Botão de Comparação */}
          {index > 0 && (
            <TouchableOpacity
              className="bg-primary p-2 rounded"
              onPress={() => onCompare(sim, simulations[index - 1])}
            >
              <Text className="text-white font-semibold text-xs text-center">
                Comparar com anterior
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {/* Resumo */}
      <View className="mt-4 p-3 bg-blue-50 rounded-lg">
        <Text className="text-blue-900 font-semibold text-sm mb-2">💡 Resumo:</Text>
        <Text className="text-blue-900 text-xs">
          • Total de simulações: {simulations.length}
        </Text>
        <Text className="text-blue-900 text-xs">
          • PE mínimo: {formatCurrency(Math.min(...simulations.map(s => s.pe_calculado)))}
        </Text>
        <Text className="text-blue-900 text-xs">
          • PE máximo: {formatCurrency(Math.max(...simulations.map(s => s.pe_calculado)))}
        </Text>
      </View>
    </ScrollView>
  );
}
