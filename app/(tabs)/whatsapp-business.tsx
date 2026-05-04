import { ScrollView, View, Text, Pressable, FlatList, TextInput, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useWhatsAppBusiness } from '@/hooks/use-whatsapp-business';
import { useState } from 'react';

export default function WhatsAppBusinessScreen() {
  const colors = useColors();
  const { status, messages, sendTextMessage, sendInvoice, sendReceipt, sendAlert } =
    useWhatsAppBusiness();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [selectedTab, setSelectedTab] = useState<'messages' | 'send' | 'templates'>('messages');

  const handleSendMessage = async () => {
    if (!phoneNumber || !message) return;

    try {
      await sendTextMessage(phoneNumber, message);
      setMessage('');
      setPhoneNumber('');
    } catch (error) {
      console.error('Erro ao enviar:', error);
    }
  };

  const getMessageStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return '✓';
      case 'delivered':
        return '✓✓';
      case 'read':
        return '✓✓';
      case 'failed':
        return '✗';
      default:
        return '⏳';
    }
  };

  const getMessageStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'text-blue-600';
      case 'delivered':
        return 'text-green-600';
      case 'read':
        return 'text-green-700';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">WhatsApp Business</Text>
            <Text className="text-blue-100 text-sm mt-1">
              {status.isConnected ? '✅ Conectado' : '🔴 Desconectado'}
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Status */}
          <View className={`border rounded-lg p-4 gap-2 ${status.isConnected ? 'bg-green-50 border-green-300' : 'bg-yellow-50 border-yellow-300'}`}>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm font-bold text-foreground">
                {status.isConnected ? 'Conta Ativa' : 'Desconectado'}
              </Text>
              <Text className="text-sm font-bold text-reluiz-primary">
                {status.messagesSent} mensagens
              </Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-muted">Entregues:</Text>
              <Text className="text-sm font-bold text-green-600">{status.messagesDelivered}</Text>
            </View>
          </View>

          {/* Abas */}
          <View className="flex-row gap-2 bg-surface rounded-lg p-1">
            <Pressable
              onPress={() => setSelectedTab('messages')}
              className={`flex-1 ${selectedTab === 'messages' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'messages' ? 'text-white' : 'text-foreground'
                }`}
              >
                📨 Mensagens
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('send')}
              className={`flex-1 ${selectedTab === 'send' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'send' ? 'text-white' : 'text-foreground'
                }`}
              >
                ✉️ Enviar
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedTab('templates')}
              className={`flex-1 ${selectedTab === 'templates' ? 'bg-reluiz-primary' : ''} rounded py-2`}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <Text
                className={`text-xs font-bold text-center ${
                  selectedTab === 'templates' ? 'text-white' : 'text-foreground'
                }`}
              >
                📋 Templates
              </Text>
            </Pressable>
          </View>

          {/* Conteúdo das Abas */}
          {selectedTab === 'messages' && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Histórico de Mensagens</Text>

              {messages.length > 0 ? (
                <FlatList
                  data={messages}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <View className="bg-surface border border-border rounded-lg p-3 mb-2">
                      <View className="flex-row items-start justify-between mb-1">
                        <Text className="text-sm font-semibold text-foreground flex-1">
                          {item.type === 'text' ? '💬' : item.type === 'invoice' ? '📄' : '📋'} {item.message}
                        </Text>
                        <Text className={`text-xs font-bold ${getMessageStatusColor(item.status)}`}>
                          {getMessageStatusIcon(item.status)}
                        </Text>
                      </View>
                      <Text className="text-xs text-muted">
                        {item.timestamp.toLocaleString('pt-BR')}
                      </Text>
                    </View>
                  )}
                />
              ) : (
                <View className="items-center justify-center py-12">
                  <Text className="text-3xl">📨</Text>
                  <Text className="text-lg font-bold text-foreground mt-2">Sem Mensagens</Text>
                  <Text className="text-sm text-muted text-center mt-1">
                    Nenhuma mensagem enviada ainda
                  </Text>
                </View>
              )}
            </View>
          )}

          {selectedTab === 'send' && (
            <View className="gap-4">
              <Text className="text-lg font-bold text-foreground">Enviar Mensagem</Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Telefone (com +55):</Text>
                <TextInput
                  placeholder="+55 11 99999-9999"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Mensagem:</Text>
                <TextInput
                  placeholder="Digite sua mensagem..."
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={4}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="flex-row gap-2">
                <Pressable
                  onPress={handleSendMessage}
                  disabled={status.isLoading || !phoneNumber || !message}
                  className="flex-1"
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="bg-reluiz-primary rounded-lg py-3 items-center flex-row justify-center gap-2">
                    {status.isLoading && <ActivityIndicator color="white" size="small" />}
                    <Text className="text-white text-sm font-bold">
                      {status.isLoading ? 'Enviando...' : '📤 Enviar'}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setPhoneNumber('');
                    setMessage('');
                  }}
                  className="flex-1"
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="border border-border rounded-lg py-3 items-center">
                    <Text className="text-foreground text-sm font-bold">Limpar</Text>
                  </View>
                </Pressable>
              </View>

              {/* Atalhos */}
              <View className="gap-2 pt-4 border-t border-border">
                <Text className="text-sm font-bold text-foreground">Atalhos Rápidos:</Text>

                <Pressable
                  onPress={() => sendInvoice(phoneNumber, 'INV-001', {})}
                  className="flex-1"
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="border border-blue-300 rounded-lg py-2 items-center">
                    <Text className="text-blue-600 text-xs font-bold">📄 Enviar Fatura</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => sendReceipt(phoneNumber, 'SALE-001', {})}
                  className="flex-1"
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="border border-green-300 rounded-lg py-2 items-center">
                    <Text className="text-green-600 text-xs font-bold">📋 Enviar Recibo</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => sendAlert(phoneNumber, 'Alerta', 'Estoque crítico!')}
                  className="flex-1"
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                >
                  <View className="border border-red-300 rounded-lg py-2 items-center">
                    <Text className="text-red-600 text-xs font-bold">🚨 Enviar Alerta</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          )}

          {selectedTab === 'templates' && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Templates Disponíveis</Text>

              <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-blue-700">📋 Fatura</Text>
                <Text className="text-xs text-blue-700">
                  Olá {'{nome}'}, sua fatura #{'{numero}'} no valor de R$ {'{valor}'} está disponível.
                </Text>
              </View>

              <View className="bg-green-50 border border-green-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-green-700">📋 Recibo</Text>
                <Text className="text-xs text-green-700">
                  Obrigado {'{nome}'}! Seu pagamento de R$ {'{valor}'} foi confirmado. Referência: {'{ref}'}
                </Text>
              </View>

              <View className="bg-red-50 border border-red-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-red-700">🚨 Alerta</Text>
                <Text className="text-xs text-red-700">
                  Atenção {'{nome}'}, o produto {'{produto}'} está com estoque crítico ({'{qtd}'} unidades).
                </Text>
              </View>

              <View className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 gap-2">
                <Text className="text-xs font-bold text-yellow-700">🎯 Meta</Text>
                <Text className="text-xs text-yellow-700">
                  Parabéns! Você atingiu {'{percentual}'}% da meta de {'{mes}'}. Valor: R$ {'{valor}'}
                </Text>
              </View>
            </View>
          )}

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre WhatsApp Business</Text>
            <Text className="text-xs text-blue-700">
              Envie faturas, recibos, alertas e notificações via WhatsApp. Seus clientes receberão mensagens profissionais e rastreáveis.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
