import { View, Text, Pressable } from 'react-native';
import { ConsultantInsight } from '@/hooks/use-consultant-insights';

interface ConsultantCardProps {
  insight: ConsultantInsight;
  onPress?: () => void;
}

export function ConsultantCard({ insight, onPress }: ConsultantCardProps) {
  const bgColorMap = {
    warning: 'light:bg-red-50 dark:bg-red-900 border light:border-red-200 dark:border-red-700',
    opportunity: 'light:bg-blue-50 dark:bg-blue-900 border light:border-blue-200 dark:border-blue-700',
    success: 'light:bg-green-50 dark:bg-green-900 border light:border-green-200 dark:border-green-700',
    info: 'light:bg-purple-50 dark:bg-purple-900 border light:border-purple-200 dark:border-purple-700',
  };

  const bgColor = bgColorMap[insight.type];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
    >
      <View className={`${bgColor} rounded-lg p-4 gap-2`}>
        {/* Cabeçalho com ícone e título */}
        <View className="flex-row items-start gap-3">
          <Text className="text-2xl">{insight.icon}</Text>
          <View className="flex-1">
            <Text className="font-bold light:text-foreground dark:text-white text-base">
              {insight.title}
            </Text>
          </View>
          {insight.priority === 'high' && (
            <View className="bg-red-500 rounded-full w-2 h-2" />
          )}
        </View>

        {/* Descrição */}
        <Text className="text-sm light:text-foreground dark:text-gray-200 leading-relaxed">
          {insight.description}
        </Text>

        {/* Ação sugerida */}
        {insight.action && (
          <View className="mt-2 pt-2 light:border-gray-300 dark:border-gray-600 border-t">
            <Text className="text-xs font-semibold light:text-foreground dark:text-white mb-1">
              {insight.action}
            </Text>
            {insight.actionValue && (
              <Text className="text-xs light:text-foreground dark:text-gray-300 font-mono light:bg-black dark:bg-white light:bg-opacity-5 dark:bg-opacity-10 rounded px-2 py-1">
                {insight.actionValue}
              </Text>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}
