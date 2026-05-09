import { View, Text, ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

export interface CardCorporateProps extends ViewProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  borderColor?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'none';
  padding?: 'sm' | 'md' | 'lg';
}

export function CardCorporate({
  title,
  subtitle,
  children,
  variant = 'default',
  borderColor = 'none',
  padding = 'md',
  className,
  ...props
}: CardCorporateProps) {
  const variantClasses = {
    default: 'bg-white border border-gray-200',
    elevated: 'bg-white shadow-lg',
    outlined: 'bg-transparent border-2 border-origo-primary',
    filled: 'bg-origo-light',
  };

  const borderColorClasses = {
    primary: 'border-l-4 border-l-origo-primary',
    success: 'border-l-4 border-l-origo-success',
    warning: 'border-l-4 border-l-origo-warning',
    error: 'border-l-4 border-l-origo-error',
    info: 'border-l-4 border-l-origo-info',
    none: '',
  };

  const paddingClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <View
      className={cn(
        'rounded-xl',
        variantClasses[variant],
        borderColorClasses[borderColor],
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {title && (
        <View className="mb-2">
          <Text className="text-lg font-bold text-foreground">{title}</Text>
          {subtitle && <Text className="text-sm text-muted mt-1">{subtitle}</Text>}
        </View>
      )}
      {children}
    </View>
  );
}
