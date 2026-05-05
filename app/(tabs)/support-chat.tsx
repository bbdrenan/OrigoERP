import { ScrollView, Text, View, Pressable, TextInput, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface Message {
  id: string;
  sender: 'user' | 'support';
  message: string;
  timestamp: string;
}

interface Session {
  id: string;
  topic: string;
  status: 'open' | 'closed';
  messages: Message[];
}

export default function SupportChatScreen() {
  const router = useRouter();
  const colors = useColors();

  const [tab, setTab] = useState<'faq' | 'chat'>('faq');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [messageInput, setMessageInput] = useState('');

  const faqItems = [
    {
      id: 'faq_1',
      question: 'Como adicionar um novo produto?',
      answer: 'Vá para a aba Estoque, clique em "Novo Produto", preencha os dados e clique em Salvar.',
      category: 'Estoque',
    },
    {
      id: 'faq_2',
      question: 'Como gerar uma NF-e?',
      answer: 'Vá para Vendas, selecione a venda, clique em "Gerar NF-e" e siga os passos.',
      category: 'Fiscal',
    },
    {
      id: 'faq_3',
      question: 'Como conectar meu banco?',
      answer: 'Vá para Pagamentos, clique em "Conectar Banco", escolha seu banco e autorize o acesso.',
      category: 'Integrações',
    },
    {
      id: 'faq_4',
      question: 'Como fazer backup dos meus dados?',
      answer: 'Vá para Mais > Sincronização, clique em "Fazer Backup Agora" para sincronizar com a nuvem.',
      category: 'Dados',
    },
  ];

  const handleStartChat = (topic: string) => {
    const session: Session = {
      id: `session_${Date.now()}`,
      topic,
      status: 'open',
      messages: [
        {
          id: 'msg_1',
          sender: 'support',
          message: `Olá! Como posso ajudá-lo com "${topic}"?`,
          timestamp: new Date().toISOString(),
        },
      ],
    };

    setSessions([...sessions, session]);
    setCurrentSession(session);
    setTab('chat');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !currentSession) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      message: messageInput,
      timestamp: new Date().toISOString(),
    };

    const supportMessage: Message = {
      id: `msg_${Date.now() + 1}`,
      sender: 'support',
      message: 'Obrigado pela sua mensagem. Estou processando sua solicitação...',
      timestamp: new Date(Date.now() + 1000).toISOString(),
    };

    const updatedSession = {
      ...currentSession,
      messages: [...currentSession.messages, userMessage, supportMessage],
    };

    setSessions(sessions.map(s => (s.id === currentSession.id ? updatedSession : s)));
    setCurrentSession(updatedSession);
    setMessageInput('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <ScreenContainer className="p-0">
      {/* Header */}
      <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
        <BackButton fallbackRoute="/(tabs)/more" />
        <Text className="text-white text-2xl font-bold flex-1">Suporte</Text>
      </View>

      {/* Abas */}
      <View className="flex-row border-b border-border">
        <Pressable
          onPress={() => setTab('faq')}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          className={`flex-1 py-3 ${tab === 'faq' ? 'border-b-2 border-primary' : ''}`}
        >
          <Text className={`text-center font-semibold ${tab === 'faq' ? 'text-primary' : 'text-muted'}`}>
            FAQ
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('chat')}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          className={`flex-1 py-3 ${tab === 'chat' ? 'border-b-2 border-primary' : ''}`}
        >
          <Text className={`text-center font-semibold ${tab === 'chat' ? 'text-primary' : 'text-muted'}`}>
            Chat ({sessions.length})
          </Text>
        </Pressable>
      </View>

      {/* Conteúdo */}
      {tab === 'faq' ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View className="px-4 py-6 gap-4">
            <Text className="text-lg font-bold text-foreground">Perguntas Frequentes</Text>

            {faqItems.map(item => (
              <Pressable
                key={item.id}
                onPress={() => handleStartChat(item.question)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-surface border border-border rounded-lg p-4"
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Text className="font-semibold text-foreground text-sm">{item.question}</Text>
                    <Text className="text-xs text-muted mt-2">{item.answer}</Text>
                    <Text className="text-xs text-primary mt-2 font-semibold">{item.category}</Text>
                  </View>
                  <Text className="text-primary font-bold ml-2">→</Text>
                </View>
              </Pressable>
            ))}

            <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
              <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">💬 Não encontrou sua resposta?</Text>
              <Pressable
                onPress={() => handleStartChat('Dúvida geral')}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded px-4 py-2 mt-2"
              >
                <Text className="text-white font-semibold text-center text-sm">Iniciar Chat com Suporte</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      ) : currentSession ? (
        <View className="flex-1 flex-col">
          {/* Mensagens */}
          <ScrollView className="flex-1 px-4 py-4" showsVerticalScrollIndicator={false}>
            <View className="gap-3">
              {currentSession.messages.map(msg => (
                <View
                  key={msg.id}
                  className={`flex-row ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <View
                    className={`max-w-xs rounded-lg px-4 py-2 ${
                      msg.sender === 'user'
                        ? 'bg-primary'
                        : 'bg-surface border border-border'
                    }`}
                  >
                    <Text className={msg.sender === 'user' ? 'text-white' : 'text-foreground'}>
                      {msg.message}
                    </Text>
                    <Text className={`text-xs mt-1 ${
                      msg.sender === 'user' ? 'text-white opacity-70' : 'text-muted'
                    }`}>
                      {new Date(msg.timestamp).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Input */}
          <View className="border-t border-border px-4 py-3 gap-2">
            <View className="flex-row gap-2 items-center">
              <TextInput
                placeholder="Digite sua mensagem..."
                value={messageInput}
                onChangeText={setMessageInput}
                className="flex-1 bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholderTextColor="#999"
              />
              <Pressable
                onPress={handleSendMessage}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg p-3"
              >
                <Text className="text-white font-bold">→</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-muted text-center mb-4">Nenhum chat ativo</Text>
          <Pressable
            onPress={() => handleStartChat('Dúvida geral')}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className="bg-primary rounded-lg px-6 py-3"
          >
            <Text className="text-white font-semibold">Iniciar Chat</Text>
          </Pressable>
        </View>
      )}
    </ScreenContainer>
  );
}
