import { View, Text, Pressable, Modal, ScrollView, TextInput } from 'react-native';
import { useBreakEvenSimulator } from '@/hooks/use-breakeven-simulator';
import { useColors } from '@/hooks/use-colors';
import { formatCurrency } from '@/lib/validation';
import { useState } from 'react';

interface BreakEvenSimulatorModalProps {
  visible: boolean;
  onClose: () => void;
}

export function BreakEvenSimulatorModal({ visible, onClose }: BreakEvenSimulatorModalProps) {
  const colors = useColors();
  const { simulation, setFixedCostsChange, setMarginChange } = useBreakEvenSimulator();
  const [localFixedCostsChange, setLocalFixedCostsChange] = useState('0');
  const [localMarginChange, setLocalMarginChange] = useState('0');

  const handleFixedCostsChange = (value: string) => {
    setLocalFixedCostsChange(value);
    setFixedCostsChange(parseFloat(value) || 0);
  };

  const handleMarginChange = (value: string) => {
    setLocalMarginChange(value);
    setMarginChange(parseFloat(value) || 0);
  };

  const handleReset = () => {
    setLocalFixedCostsChange('0');
    setLocalMarginChange('0');
    setFixedCostsChange(0);
    setMarginChange(0);
  };

  const getImpactColor = () => {
    if (simulation.percentageChange > 0) return '#EF4444'; // Vermelho - PE aumentou
    if (simulation.percentageChange < 0) return '#22C55E'; // Verde - PE diminuiu
    return '#6B7280'; // Cinza - sem mudança
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black bg-opacity-50 justify-end">
        <View className="bg-background rounded-t-3xl p-6 max-h-[90%]">
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-2xl font-bold text-foreground">Simulador "E se..."</Text>
              <Pressable onPress={onClose}>
                <Text className="text-2xl text-muted">✕</Text>
              </Pressable>
            </View>

            {/* Descrição */}
            <Text className="text-sm text-muted mb-6 leading-relaxed">
              Simule como mudanças nos custos fixos ou margem de lucro afetam seu Ponto de Equilíbrio.
            </Text>

            {/* Seção 1: Custos Fixos */}
            <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
              <Text className="text-sm font-semibold text-foreground mb-3">
                📈 E se os Custos Fixos mudarem?
              </Text>
              <View className="flex-row items-center gap-3 mb-3">
                <TextInput
                  className="flex-1 bg-background border border-border rounded-lg p-3 text-foreground"
                  placeholder="Digite a % de mudança"
                  value={localFixedCostsChange}
                  onChangeText={handleFixedCostsChange}
                  keyboardType="decimal-pad"
                  placeholderTextColor="#9BA1A6"
                />
                <Text className="text-lg font-bold text-foreground">%</Text>
              </View>
              <View className="bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                <Text className="text-xs text-blue-900 dark:text-blue-100">
                  💡 Exemplo: Digite +20 para aumentar custos fixos em 20%, ou -15 para reduzir em 15%
                </Text>
              </View>
            </View>

            {/* Seção 2: Margem de Lucro */}
            <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
              <Text className="text-sm font-semibold text-foreground mb-3">
                📉 E se a Margem de Lucro mudar?
              </Text>
              <View className="flex-row items-center gap-3 mb-3">
                <TextInput
                  className="flex-1 bg-background border border-border rounded-lg p-3 text-foreground"
                  placeholder="Digite a % de mudança"
                  value={localMarginChange}
                  onChangeText={handleMarginChange}
                  keyboardType="decimal-pad"
                  placeholderTextColor="#9BA1A6"
                />
                <Text className="text-lg font-bold text-foreground">%</Text>
              </View>
              <View className="bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                <Text className="text-xs text-blue-900 dark:text-blue-100">
                  💡 Exemplo: Digite -10 para reduzir margem em 10% (preços mais competitivos)
                </Text>
              </View>
            </View>

            {/* Resultado da Simulação */}
            <View className="bg-gradient-to-r from-origo-primary to-blue-900 rounded-lg p-4 mb-6">
              <Text className="text-white text-sm opacity-90 mb-2">Ponto de Equilíbrio Original</Text>
              <Text className="text-white text-3xl font-bold mb-4">
                {formatCurrency(simulation.originalPE)}
              </Text>

              <View className="bg-white bg-opacity-10 rounded-lg p-3 mb-4">
                <Text className="text-blue-100 text-sm mb-2">Com as mudanças simuladas:</Text>
                <Text className="text-white text-2xl font-bold">
                  {formatCurrency(simulation.simulatedPE)}
                </Text>
              </View>

              {/* Impacto */}
              <View className="flex-row items-center gap-2">
                <Text className="text-white text-sm">Impacto:</Text>
                <Text
                  className="text-lg font-bold"
                  style={{ color: getImpactColor() }}
                >
                  {simulation.percentageChange > 0 ? '+' : ''}
                  {simulation.percentageChange.toFixed(1)}%
                </Text>
                <Text className="text-white text-sm">
                  ({formatCurrency(Math.abs(simulation.difference))})
                </Text>
              </View>
            </View>

            {/* Interpretação */}
            <View className="bg-amber-50 dark:bg-amber-900 dark:bg-opacity-20 rounded-lg p-4 mb-6 border border-amber-200 dark:border-amber-800">
              <Text className="text-sm font-semibold text-amber-900 dark:text-amber-100 mb-2">
                📊 O que isso significa?
              </Text>
              <Text className="text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
                {simulation.percentageChange > 0
                  ? `Se essas mudanças ocorrerem, você precisará vender ${formatCurrency(Math.abs(simulation.difference))} a mais para cobrir seus custos fixos.`
                  : simulation.percentageChange < 0
                    ? `Se essas mudanças ocorrerem, você precisará vender ${formatCurrency(Math.abs(simulation.difference))} a menos para cobrir seus custos fixos.`
                    : 'Nenhuma mudança simulada ainda.'}
              </Text>
            </View>

            {/* Botões */}
            <View className="flex-row gap-3">
              <Pressable
                className="flex-1 bg-surface border border-border rounded-lg p-4 items-center"
                onPress={handleReset}
              >
                <Text className="text-foreground font-semibold">Resetar</Text>
              </Pressable>
              <Pressable
                className="flex-1 bg-origo-primary rounded-lg p-4 items-center"
                onPress={onClose}
              >
                <Text className="text-white font-semibold">Fechar</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
