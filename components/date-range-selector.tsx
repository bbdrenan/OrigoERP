import React, { useState } from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface DateRangeSelectorProps {
  onDateRangeChange: (startDate: Date, endDate: Date) => void;
  label?: string;
}

export function DateRangeSelector({ onDateRangeChange, label = 'Período' }: DateRangeSelectorProps) {
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);
  const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)));
  const [endDate, setEndDate] = useState(new Date());

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR');
  };

  const handleApply = () => {
    onDateRangeChange(startDate, endDate);
    setShowModal(false);
  };

  const handlePreset = (days: number) => {
    const end = new Date();
    const start = new Date(end);
    start.setDate(start.getDate() - days);
    setStartDate(start);
    setEndDate(end);
  };

  const handleDateChange = (type: 'start' | 'end', days: number) => {
    if (type === 'start') {
      const newDate = new Date(startDate);
      newDate.setDate(newDate.getDate() + days);
      setStartDate(newDate);
    } else {
      const newDate = new Date(endDate);
      newDate.setDate(newDate.getDate() + days);
      setEndDate(newDate);
    }
  };

  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-foreground">{label}</Text>
      
      <Pressable
        onPress={() => setShowModal(true)}
        style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        className="bg-surface border border-border rounded-lg px-4 py-3 flex-row justify-between items-center"
      >
        <Text className="text-foreground font-medium">
          {formatDate(startDate)} → {formatDate(endDate)}
        </Text>
        <Text className="text-muted">📅</Text>
      </Pressable>

      <Modal visible={showModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50">
          <View className="flex-1 bg-background rounded-t-3xl mt-auto p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-foreground">Selecionar Período</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Text className="text-2xl text-foreground">✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Presets */}
              <View className="gap-2 mb-6">
                <Text className="text-sm font-semibold text-foreground mb-2">Períodos Rápidos</Text>
                <View className="flex-row gap-2 flex-wrap">
                  {[
                    { label: 'Últimos 7 dias', days: 7 },
                    { label: 'Últimos 30 dias', days: 30 },
                    { label: 'Últimos 90 dias', days: 90 },
                    { label: 'Este ano', days: 365 },
                  ].map((preset) => (
                    <Pressable
                      key={preset.days}
                      onPress={() => handlePreset(preset.days)}
                      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                      className="bg-reluiz-primary rounded-lg px-3 py-2"
                    >
                      <Text className="text-white text-xs font-semibold">{preset.label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Data Inicial */}
              <View className="gap-3 mb-6">
                <Text className="text-sm font-semibold text-foreground">Data Inicial</Text>
                <View className="bg-surface border border-border rounded-lg p-4">
                  <Text className="text-lg font-bold text-foreground mb-3">
                    {formatDate(startDate)}
                  </Text>
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => handleDateChange('start', -7)}
                      className="flex-1 bg-reluiz-error rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">-7 dias</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDateChange('start', -1)}
                      className="flex-1 bg-reluiz-warning rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">-1 dia</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDateChange('start', 1)}
                      className="flex-1 bg-reluiz-success rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">+1 dia</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDateChange('start', 7)}
                      className="flex-1 bg-reluiz-primary rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">+7 dias</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* Data Final */}
              <View className="gap-3 mb-6">
                <Text className="text-sm font-semibold text-foreground">Data Final</Text>
                <View className="bg-surface border border-border rounded-lg p-4">
                  <Text className="text-lg font-bold text-foreground mb-3">
                    {formatDate(endDate)}
                  </Text>
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => handleDateChange('end', -7)}
                      className="flex-1 bg-reluiz-error rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">-7 dias</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDateChange('end', -1)}
                      className="flex-1 bg-reluiz-warning rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">-1 dia</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDateChange('end', 1)}
                      className="flex-1 bg-reluiz-success rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">+1 dia</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleDateChange('end', 7)}
                      className="flex-1 bg-reluiz-primary rounded py-2"
                    >
                      <Text className="text-white text-center text-sm font-semibold">+7 dias</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {/* Botões */}
              <View className="flex-row gap-3 mb-6">
                <Pressable
                  onPress={() => setShowModal(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-surface border border-border rounded-lg py-3"
                >
                  <Text className="text-foreground font-semibold text-center">Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={handleApply}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-reluiz-success rounded-lg py-3"
                >
                  <Text className="text-white font-semibold text-center">Aplicar</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
