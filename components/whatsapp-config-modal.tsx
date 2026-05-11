import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Alert } from 'react-native';
import { useWhatsAppNotifications } from '@/hooks/use-whatsapp-notifications';

interface WhatsAppConfigModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (phone: string) => void;
}

export function WhatsAppConfigModal({ visible, onClose, onSave }: WhatsAppConfigModalProps) {
  const [phone, setPhone] = useState('');
  const [testMessage, setTestMessage] = useState('');
  const { sendWhatsAppMessage, notifyNewSale } = useWhatsAppNotifications();

  const handleFormatPhone = (text: string) => {
    // Remover caracteres não numéricos
    const cleaned = text.replace(/\D/g, '');
    
    // Formatar como +55 11 99999-9999
    if (cleaned.length <= 2) {
      setPhone(cleaned);
    } else if (cleaned.length <= 7) {
      setPhone(`+55 ${cleaned.slice(0, 2)} ${cleaned.slice(2)}`);
    } else if (cleaned.length <= 11) {
      setPhone(`+55 ${cleaned.slice(0, 2)} ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`);
    } else {
      setPhone(`+55 ${cleaned.slice(0, 2)} ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`);
    }
  };

  const handleTestMessage = async () => {
    if (!phone) {
      Alert.alert('Erro', 'Por favor, insira um número de WhatsApp');
      return;
    }

    const result = await sendWhatsAppMessage(
      phone,
      testMessage || '🧪 Teste de mensagem do OrigoERP'
    );

    if (result.success) {
      Alert.alert('Sucesso', 'WhatsApp aberto com a mensagem de teste');
    } else {
      Alert.alert('Erro', result.message);
    }
  };

  const handleSave = () => {
    if (!phone) {
      Alert.alert('Erro', 'Por favor, insira um número de WhatsApp');
      return;
    }

    onSave(phone);
    Alert.alert('Sucesso', 'Número de WhatsApp salvo com sucesso');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View className="flex-1 bg-black bg-opacity-50 justify-end">
        <View className="bg-white rounded-t-2xl p-6 pb-8">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-foreground">📱 WhatsApp</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-2xl">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Descrição */}
          <Text className="text-muted mb-4">
            Configure seu número de WhatsApp para receber notificações de vendas, alertas e relatórios.
          </Text>

          {/* Input de Telefone */}
          <View className="mb-4">
            <Text className="text-foreground font-semibold mb-2">Número de WhatsApp</Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground"
              placeholder="+55 11 99999-9999"
              placeholderTextColor="#999"
              value={phone}
              onChangeText={handleFormatPhone}
              keyboardType="phone-pad"
            />
            <Text className="text-muted text-xs mt-1">Inclua o código do país (+55) e DDD</Text>
          </View>

          {/* Input de Mensagem de Teste */}
          <View className="mb-4">
            <Text className="text-foreground font-semibold mb-2">Mensagem de Teste (opcional)</Text>
            <TextInput
              className="border border-border rounded-lg p-3 text-foreground h-20"
              placeholder="Deixe em branco para usar mensagem padrão"
              placeholderTextColor="#999"
              value={testMessage}
              onChangeText={setTestMessage}
              multiline={true}
              textAlignVertical="top"
            />
          </View>

          {/* Botões */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="flex-1 bg-gray-200 p-3 rounded-lg"
              onPress={handleTestMessage}
            >
              <Text className="text-foreground font-semibold text-center">🧪 Testar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 bg-primary p-3 rounded-lg"
              onPress={handleSave}
            >
              <Text className="text-white font-semibold text-center">✓ Salvar</Text>
            </TouchableOpacity>
          </View>

          {/* Informações */}
          <View className="mt-6 p-4 bg-blue-50 rounded-lg">
            <Text className="text-blue-900 font-semibold mb-2">💡 Notificações Disponíveis:</Text>
            <Text className="text-blue-900 text-xs mb-1">• Nova venda registrada</Text>
            <Text className="text-blue-900 text-xs mb-1">• Alertas de estoque baixo</Text>
            <Text className="text-blue-900 text-xs mb-1">• Ponto de Equilíbrio atingido</Text>
            <Text className="text-blue-900 text-xs">• Relatórios diários/semanais</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}
