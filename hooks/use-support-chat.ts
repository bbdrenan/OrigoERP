import { useState, useCallback } from 'react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'support';
  message: string;
  timestamp: string;
  read: boolean;
}

interface ChatSession {
  id: string;
  topic: string;
  status: 'open' | 'closed' | 'waiting';
  messages: ChatMessage[];
  createdAt: string;
  resolvedAt?: string;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  views: number;
}

export function useSupportChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [faqItems, setFaqItems] = useState<FAQItem[]>([
    {
      id: 'faq_1',
      question: 'Como adicionar um novo produto?',
      answer: 'Vá para a aba Estoque, clique em "Novo Produto", preencha os dados e clique em Salvar.',
      category: 'Estoque',
      views: 245,
    },
    {
      id: 'faq_2',
      question: 'Como gerar uma NF-e?',
      answer: 'Vá para Vendas, selecione a venda, clique em "Gerar NF-e" e siga os passos.',
      category: 'Fiscal',
      views: 189,
    },
    {
      id: 'faq_3',
      question: 'Como conectar meu banco?',
      answer: 'Vá para Pagamentos, clique em "Conectar Banco", escolha seu banco e autorize o acesso.',
      category: 'Integrações',
      views: 156,
    },
    {
      id: 'faq_4',
      question: 'Como fazer backup dos meus dados?',
      answer: 'Vá para Mais > Sincronização, clique em "Fazer Backup Agora" para sincronizar com a nuvem.',
      category: 'Dados',
      views: 203,
    },
    {
      id: 'faq_5',
      question: 'Como criar uma automação?',
      answer: 'Vá para Mais > Automações, clique em "+ Novo", escolha o gatilho e as ações desejadas.',
      category: 'Automações',
      views: 98,
    },
  ]);

  const createChatSession = useCallback((topic: string) => {
    const session: ChatSession = {
      id: `session_${Date.now()}`,
      topic,
      status: 'open',
      messages: [
        {
          id: `msg_1`,
          sender: 'support',
          message: `Olá! Bem-vindo ao suporte ReLuiz Business. Como posso ajudá-lo com "${topic}"?`,
          timestamp: new Date().toISOString(),
          read: true,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    setSessions([...sessions, session]);
    return session;
  }, [sessions]);

  const sendMessage = useCallback((sessionId: string, message: string) => {
    setSessions(sessions.map(session => {
      if (session.id === sessionId) {
        const userMessage: ChatMessage = {
          id: `msg_${Date.now()}`,
          sender: 'user',
          message,
          timestamp: new Date().toISOString(),
          read: true,
        };

        // Simular resposta automática
        const supportMessage: ChatMessage = {
          id: `msg_${Date.now() + 1}`,
          sender: 'support',
          message: `Obrigado pela sua mensagem. Estou processando sua solicitação...`,
          timestamp: new Date(Date.now() + 1000).toISOString(),
          read: false,
        };

        return {
          ...session,
          messages: [...session.messages, userMessage, supportMessage],
        };
      }
      return session;
    }));
  }, [sessions]);

  const closeSession = useCallback((sessionId: string) => {
    setSessions(sessions.map(session => {
      if (session.id === sessionId) {
        return {
          ...session,
          status: 'closed',
          resolvedAt: new Date().toISOString(),
        };
      }
      return session;
    }));
  }, [sessions]);

  const getSessionMessages = useCallback((sessionId: string): ChatMessage[] => {
    const session = sessions.find(s => s.id === sessionId);
    return session ? session.messages : [];
  }, [sessions]);

  const getActiveSessions = useCallback((): ChatSession[] => {
    return sessions.filter(s => s.status === 'open');
  }, [sessions]);

  const getClosedSessions = useCallback((): ChatSession[] => {
    return sessions.filter(s => s.status === 'closed');
  }, [sessions]);

  const searchFAQ = useCallback((query: string): FAQItem[] => {
    return faqItems.filter(
      item =>
        item.question.toLowerCase().includes(query.toLowerCase()) ||
        item.answer.toLowerCase().includes(query.toLowerCase())
    );
  }, [faqItems]);

  const getFAQByCategory = useCallback((category: string): FAQItem[] => {
    return faqItems.filter(item => item.category === category);
  }, [faqItems]);

  const getPopularFAQ = useCallback((limit: number = 5): FAQItem[] => {
    return faqItems.sort((a, b) => b.views - a.views).slice(0, limit);
  }, [faqItems]);

  const incrementFAQViews = useCallback((faqId: string) => {
    setFaqItems(faqItems.map(item => {
      if (item.id === faqId) {
        return { ...item, views: item.views + 1 };
      }
      return item;
    }));
  }, [faqItems]);

  const getChatStats = useCallback(() => {
    return {
      totalSessions: sessions.length,
      activeSessions: sessions.filter(s => s.status === 'open').length,
      closedSessions: sessions.filter(s => s.status === 'closed').length,
      totalMessages: sessions.reduce((sum, s) => sum + s.messages.length, 0),
      totalFAQItems: faqItems.length,
      faqCategories: [...new Set(faqItems.map(item => item.category))],
    };
  }, [sessions, faqItems]);

  return {
    sessions,
    faqItems,
    createChatSession,
    sendMessage,
    closeSession,
    getSessionMessages,
    getActiveSessions,
    getClosedSessions,
    searchFAQ,
    getFAQByCategory,
    getPopularFAQ,
    incrementFAQViews,
    getChatStats,
  };
}
