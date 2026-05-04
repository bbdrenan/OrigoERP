import React, { useEffect, useState } from 'react';
import { View, Text, Animated, Easing } from 'react-native';

interface SuccessMessageProps {
  visible: boolean;
  message?: string;
  duration?: number;
  onHide?: () => void;
}

export function SuccessMessage({ 
  visible, 
  message = 'Sucesso!', 
  duration = 2000,
  onHide 
}: SuccessMessageProps) {
  const [opacity] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.delay(duration),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onHide?.();
      });
    }
  }, [visible, duration, opacity, onHide]);

  if (!visible) return null;

  return (
    <Animated.View
      style={{ opacity }}
      className="absolute top-0 left-0 right-0 z-50"
    >
      <View className="bg-reluiz-success rounded-b-2xl mx-4 mt-4 p-4 flex-row items-center gap-3 shadow-lg">
        <Text className="text-2xl">✓</Text>
        <Text className="text-white font-semibold flex-1">{message}</Text>
      </View>
    </Animated.View>
  );
}
