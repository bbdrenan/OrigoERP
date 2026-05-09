import { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, Alert } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { Product } from '@/shared/types';

interface QuickRestockModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSubmit: (quantity: number) => void;
}

export function QuickRestockModal({ visible, product, onClose, onSubmit }: QuickRestockModalProps) {
  const colors = useColors();
  const [quantity, setQuantity] = useState('');

  const handleSubmit = () => {
    if (!quantity || isNaN(parseInt(quantity))) {
      Alert.alert('Erro', 'Digite uma quantidade válida');
      return;
    }

    const qty = parseInt(quantity);
    if (qty <= 0) {
      Alert.alert('Erro', 'A quantidade deve ser maior que 0');
      return;
    }

    onSubmit(qty);
    setQuantity('');
    onClose();
  };

  const handleClose = () => {
    setQuantity('');
    onClose();
  };

  if (!product) return null;

  const newStock = product.currentStock + parseInt(quantity || '0');

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-gradient-to-r from-origo-primary to-origo-primary/80 px-6 py-6 pt-12">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-bold text-white">Reposição Rápida</Text>
            <Pressable onPress={handleClose}>
              <Text className="text-2xl text-white">✕</Text>
            </Pressable>
          </View>
          <Text className="text-white/80 text-base">{product.name}</Text>
        </View>

        {/* Content */}
        <View className="flex-1 px-6 py-8 justify-start">
          {/* Current Stock Info */}
          <View className="bg-surface rounded-lg p-4 mb-6 border border-border">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-sm text-muted">Estoque Atual</Text>
              <Text className="text-2xl font-bold text-foreground">{product.currentStock}</Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-muted">Estoque Mínimo</Text>
              <Text className="text-lg font-semibold text-warning">{product.minimumStock}</Text>
            </View>
          </View>

          {/* Input */}
          <View className="gap-2 mb-6">
            <Text className="text-sm font-bold text-foreground">Quantidade a Adicionar *</Text>
            <TextInput
              className="bg-surface border-2 border-primary rounded-lg px-4 py-3 text-foreground text-lg"
              placeholder="Ex: 50"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              value={quantity}
              onChangeText={setQuantity}
              autoFocus
            />
            <Text className="text-xs text-muted">Digite a quantidade que deseja adicionar ao estoque</Text>
          </View>

          {/* Preview */}
          {quantity && !isNaN(parseInt(quantity)) && (
            <View className="bg-success/10 rounded-lg p-4 mb-6 border border-success">
              <Text className="text-sm text-muted mb-2">Novo Estoque</Text>
              <View className="flex-row items-baseline gap-2">
                <Text className="text-3xl font-bold text-success">{newStock}</Text>
                <Text className="text-sm text-muted">
                  ({product.currentStock} + {quantity})
                </Text>
              </View>
              {newStock >= product.minimumStock && (
                <Text className="text-xs text-success mt-2">✓ Acima do estoque mínimo</Text>
              )}
            </View>
          )}

          {/* Buttons */}
          <View className="flex-row gap-3 mt-auto">
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="flex-1"
            >
              <View className="bg-surface border border-border rounded-lg py-3 items-center">
                <Text className="text-foreground font-bold">Cancelar</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleSubmit}
              disabled={!quantity}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="flex-1"
            >
              <View className={`rounded-lg py-3 items-center ${quantity ? 'bg-success' : 'bg-muted/30'}`}>
                <Text className={`font-bold ${quantity ? 'text-white' : 'text-muted'}`}>
                  Confirmar Reposição
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
