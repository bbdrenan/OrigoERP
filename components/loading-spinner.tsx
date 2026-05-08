import { View, Text } from 'react-native';

interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = 'Carregando...' }: LoadingSpinnerProps) {
  return (
    <View className="flex-1 items-center justify-center">
      <View className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      {message && <Text className="mt-4 text-muted text-sm">{message}</Text>}
    </View>
  );
}
