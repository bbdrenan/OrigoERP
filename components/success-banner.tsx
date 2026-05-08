import { View, Text, TouchableOpacity } from 'react-native';

interface SuccessBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function SuccessBanner({ message, onDismiss }: SuccessBannerProps) {
  return (
    <View className="bg-success/10 border border-success rounded-lg px-4 py-3 flex-row items-center justify-between">
      <Text className="flex-1 text-success text-sm font-medium">{message}</Text>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} className="ml-2">
          <Text className="text-success font-bold text-lg">×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
