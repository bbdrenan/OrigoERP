import { Pressable, Text, View } from 'react-native';
import { cn } from '@/lib/utils';

export interface ButtonCorporateProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export function ButtonCorporate({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
}: ButtonCorporateProps) {
  const baseClasses = 'flex-row items-center justify-center rounded-lg font-semibold transition-all';

  const variantClasses = {
    primary: 'bg-origo-primary',
    secondary: 'bg-origo-secondary',
    success: 'bg-origo-success',
    warning: 'bg-origo-warning',
    error: 'bg-origo-error',
    outline: 'border-2 border-origo-primary',
  };

  const sizeClasses = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  const textClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const textColorClass = variant === 'outline' ? 'text-origo-primary' : 'text-white';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          opacity: pressed && !disabled ? 0.8 : disabled ? 0.5 : 1,
          transform: [{ scale: pressed && !disabled ? 0.97 : 1 }],
        },
      ]}
    >
      <View
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          disabled && 'opacity-50'
        )}
      >
        {loading ? (
          <Text className="text-white mr-2">⏳</Text>
        ) : icon ? (
          <View className="mr-2">{icon}</View>
        ) : null}
        <Text className={cn(textClasses[size], textColorClass, 'font-semibold')}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}
