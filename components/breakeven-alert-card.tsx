import { View, Text } from 'react-native';
import { useBreakEvenAlerts } from '@/hooks/use-breakeven-alerts';
import { useColors } from '@/hooks/use-colors';

export function BreakEvenAlertCard() {
  const colors = useColors();
  const alert = useBreakEvenAlerts();

  const getBackgroundColor = () => {
    switch (alert.level) {
      case 'critical':
        return 'bg-red-50 dark:bg-red-900 dark:bg-opacity-20';
      case 'warning':
        return 'bg-amber-50 dark:bg-amber-900 dark:bg-opacity-20';
      case 'safe':
        return 'bg-green-50 dark:bg-green-900 dark:bg-opacity-20';
    }
  };

  const getBorderColor = () => {
    switch (alert.level) {
      case 'critical':
        return 'border-red-300 dark:border-red-700';
      case 'warning':
        return 'border-amber-300 dark:border-amber-700';
      case 'safe':
        return 'border-green-300 dark:border-green-700';
    }
  };

  const getProgressColor = () => {
    switch (alert.level) {
      case 'critical':
        return '#EF4444';
      case 'warning':
        return '#F59E0B';
      case 'safe':
        return '#22C55E';
    }
  };

  return (
    <View className={`rounded-lg p-4 border ${getBackgroundColor()} ${getBorderColor()}`}>
      {/* Título */}
      <Text className="text-lg font-bold text-foreground mb-3">{alert.message}</Text>

      {/* Barra de Progresso */}
      <View className="mb-4">
        <View className="flex-row justify-between mb-2">
          <Text className="text-sm font-semibold text-foreground">
            Progresso do Mês
          </Text>
          <Text className="text-sm font-bold" style={{ color: getProgressColor() }}>
            {Math.min(alert.percentage, 100).toFixed(0)}%
          </Text>
        </View>
        <View className="bg-gray-300 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
          <View
            className="h-full"
            style={{
              width: `${Math.min(alert.percentage, 100)}%`,
              backgroundColor: getProgressColor(),
            }}
          />
        </View>
      </View>

      {/* Recomendação */}
      <View className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
        <Text className="text-sm text-foreground leading-relaxed">
          {alert.recommendation}
        </Text>
      </View>
    </View>
  );
}
