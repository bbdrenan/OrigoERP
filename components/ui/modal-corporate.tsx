import { Modal, View, Text, Pressable, ScrollView } from 'react-native';
import { cn } from '@/lib/utils';

export interface ModalCorporateProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'success' | 'error' | 'warning';
  size?: 'sm' | 'md' | 'lg';
}

export function ModalCorporate({
  visible,
  title,
  subtitle,
  children,
  onClose,
  onConfirm,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  confirmVariant = 'primary',
  size = 'md',
}: ModalCorporateProps) {
  const sizeClasses = {
    sm: 'max-w-xs',
    md: 'max-w-sm',
    lg: 'max-w-lg',
  };

  const confirmButtonClasses = {
    primary: 'bg-origo-primary',
    success: 'bg-origo-success',
    error: 'bg-origo-error',
    warning: 'bg-origo-warning',
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Overlay */}
      <Pressable
        className="flex-1 bg-black bg-opacity-50 justify-center items-center"
        onPress={onClose}
      >
        {/* Modal Content */}
        <Pressable
          className={cn(
            'bg-white rounded-2xl shadow-2xl p-6 mx-4',
            sizeClasses[size]
          )}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <View className="mb-4">
            <Text className="text-2xl font-bold text-foreground">{title}</Text>
            {subtitle && (
              <Text className="text-sm text-muted mt-1">{subtitle}</Text>
            )}
          </View>

          {/* Content */}
          <ScrollView className="mb-6 max-h-96">
            {children}
          </ScrollView>

          {/* Footer */}
          <View className="flex-row gap-3">
            <Pressable
              className="flex-1"
              onPress={onClose}
              style={({ pressed }) => [
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <View className="bg-gray-200 rounded-lg py-3 items-center">
                <Text className="text-foreground font-semibold">
                  {cancelText}
                </Text>
              </View>
            </Pressable>

            {onConfirm && (
              <Pressable
                className="flex-1"
                onPress={onConfirm}
                style={({ pressed }) => [
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View className={cn(confirmButtonClasses[confirmVariant], 'rounded-lg py-3 items-center')}>
                  <Text className="text-white font-semibold">
                    {confirmText}
                  </Text>
                </View>
              </Pressable>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
