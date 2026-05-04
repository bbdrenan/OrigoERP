import { Modal, View, Text, Pressable } from 'react-native';
import { useColors } from '@/hooks/use-colors';

interface DeleteConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  itemName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DeleteConfirmationModal({
  visible,
  title,
  message,
  itemName,
  onConfirm,
  onCancel,
  isLoading = false,
}: DeleteConfirmationModalProps) {
  const colors = useColors();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 16,
        }}
      >
        <View
          style={{
            backgroundColor: colors.background,
            borderRadius: 12,
            padding: 20,
            width: '100%',
            maxWidth: 400,
            gap: 16,
          }}
        >
          {/* Título */}
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: colors.foreground,
              textAlign: 'center',
            }}
          >
            {title}
          </Text>

          {/* Mensagem */}
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontSize: 14,
                color: colors.muted,
                textAlign: 'center',
              }}
            >
              {message}
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: colors.error,
                textAlign: 'center',
              }}
            >
              "{itemName}"
            </Text>
          </View>

          {/* Aviso */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 8,
              padding: 12,
              borderLeftWidth: 4,
              borderLeftColor: colors.error,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                color: colors.muted,
                textAlign: 'center',
              }}
            >
              Esta ação não pode ser desfeita.
            </Text>
          </View>

          {/* Botões */}
          <View
            style={{
              flexDirection: 'row',
              gap: 12,
              marginTop: 8,
            }}
          >
            {/* Cancelar */}
            <Pressable
              onPress={onCancel}
              disabled={isLoading}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                backgroundColor: colors.surface,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: colors.foreground,
                  textAlign: 'center',
                }}
              >
                Cancelar
              </Text>
            </Pressable>

            {/* Deletar */}
            <Pressable
              onPress={onConfirm}
              disabled={isLoading}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                backgroundColor: colors.error,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                {isLoading ? 'Deletando...' : 'Deletar'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
