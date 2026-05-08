import { TouchableOpacity, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { cn } from '@/lib/utils';

interface PremiumButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
}

export function PremiumButton({
  title,
  onPress,
  disabled = false,
  className,
}: PremiumButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      className={cn('overflow-hidden rounded-lg', disabled && 'opacity-50', className)}
    >
      <LinearGradient
        colors={['#FF006E', '#00D9FF', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-6 py-3 items-center justify-center"
      >
        <Text className="text-white font-bold text-base">{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}
