import { View, Text, Pressable } from 'react-native';
import { ConsultantInsight } from '@/hooks/use-consultant-insights';

interface ConsultantCardProps {
  insight: ConsultantInsight;
  onPress?: () => void;
}

export function ConsultantCard({ insight, onPress }: ConsultantCardProps) {
  const bgColorMap = {
    warning: 'bg-red-50 border-red-200',
    opportunity: 'bg-blue-50 border-blue-200',
    success: 'bg-green-50 border-green-200',
    info: 'bg-purple-50 border-purple-200',
  };

  const borderColorMap = {
    warning: 'border-red-200',
    opportunity: 'border-blue-200',
    success: 'border-green-200',
    info: 'border-purple-200',
  };

  const bgColor = bgColorMap[insight.type];
  const borderColor = borderColorMap[insight.type];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
    >
      <View className={`${bgColor} border ${borderColor} rounded-lg p-4 gap-2`}>
        {/* Cabeçalho com ícone e título */}
        <View className="flex-row items-start gap-3">
          <Text className="text-2xl">{insight.icon}</Text>
          <View className="flex-1">
            <Text className="font-bold text-foreground text-base">
              {insight.title}
            </Text>
          </View>
          {insight.priority === 'high' && (
            <View className="bg-red-500 rounded-full w-2 h-2" />
          )}
        </View>

        {/* Descrição */}
        <Text className="text-sm text-foreground leading-relaxed">
          {insight.description}
        </Text>

        {/* Ação sugerida */}
        {insight.action && (
          <View className="mt-2 pt-2 border-t border-current border-opacity-20">
            <Text className="text-xs font-semibold text-foreground mb-1">
              {insight.action}
            </Text>
            {insight.actionValue && (
              <Text className="text-xs text-foreground font-mono bg-black bg-opacity-5 rounded px-2 py-1">
                {insight.actionValue}
              </Text>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}
