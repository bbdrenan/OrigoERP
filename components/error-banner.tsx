import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <View className="bg-error/10 border border-error rounded-lg px-4 py-3 flex-row items-center justify-between">
      <Text className="flex-1 text-error text-sm font-medium">{message}</Text>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} className="ml-2">
          <Text className="text-error font-bold text-lg">×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
