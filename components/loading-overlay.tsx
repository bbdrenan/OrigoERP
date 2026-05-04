import React from 'react';
import { View, Text, ActivityIndicator, Modal } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({ visible, message = 'Processando...' }: LoadingOverlayProps) {
  const colors = useColors();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/50 items-center justify-center">
        <View className="bg-background rounded-2xl p-8 items-center gap-4 shadow-lg">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-foreground font-semibold text-center">{message}</Text>
        </View>
      </View>
    </Modal>
  );
}
