import { useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface WhatsAppContact {
  id: string;
  name: string;
  phone: string;
  type: 'customer' | 'supplier' | 'other';
  lastMessage?: string;
  lastMessageTime?: Date;
}

export interface WhatsAppMessage {
  id: string;
  contactId: string;
  message: string;
  type: 'text' | 'invoice' | 'receipt' | 'notification' | 'alert';
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: Date;
  mediaUrl?: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  category: 'invoice' | 'receipt' | 'notification' | 'alert' | 'custom';
  content: string;
  variables: string[];
}

export interface WhatsAppStatus {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  messagesSent: number;
  messagesDelivered: number;
  accountStatus: 'active' | 'inactive' | 'pending';
}

export function useWhatsAppBusiness() {
  const [status, setStatus] = useState<WhatsAppStatus>({
    isConnected: false,
    isLoading: false,
    error: null,
    messagesSent: 0,
    messagesDelivered: 0,
    accountStatus: 'inactive',
  });

  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);

  // Conectar com WhatsApp Business API
  const connectWhatsApp = useCallback(async (phoneNumber: string, apiKey: string) => {
    try {
      setStatus((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      // Conectar com API
      const response = await fetch('/api/whatsapp/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ phoneNumber, apiKey }),
      });

      if (!response.ok) {
        throw new Error('Erro ao conectar com WhatsApp');
      }

      const result = await response.json();

      // Salvar credenciais
      await SecureStore.setItemAsync('whatsapp_api_key', apiKey);
      await SecureStore.setItemAsync('whatsapp_phone', phoneNumber);

      setStatus((prev) => ({
        ...prev,
        isLoading: false,
        isConnected: true,
        accountStatus: 'active',
      }));

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao conectar';
      setStatus((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      throw error;
    }
  }, []);

  // Enviar mensagem de texto
  const sendTextMessage = useCallback(
    async (contactPhone: string, message: string) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        const apiKey = await SecureStore.getItemAsync('whatsapp_api_key');

        if (!token || !apiKey) {
          throw new Error('WhatsApp não conectado');
        }

        const response = await fetch('/api/whatsapp/send-message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            to: contactPhone,
            message,
            type: 'text',
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar mensagem');
        }

        const result = await response.json();

        // Adicionar à lista de mensagens
        const newMessage: WhatsAppMessage = {
          id: result.messageId,
          contactId: contactPhone,
          message,
          type: 'text',
          status: 'sent',
          timestamp: new Date(),
        };

        setMessages((prev) => [newMessage, ...prev]);
        setStatus((prev) => ({
          ...prev,
          messagesSent: prev.messagesSent + 1,
        }));

        return result;
      } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
        throw error;
      }
    },
    []
  );

  // Enviar fatura via WhatsApp
  const sendInvoice = useCallback(
    async (contactPhone: string, invoiceId: string, invoiceData: any) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (!token) {
          throw new Error('Não autenticado');
        }

        const response = await fetch('/api/whatsapp/send-invoice', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            to: contactPhone,
            invoiceId,
            invoiceData,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar fatura');
        }

        const result = await response.json();

        const newMessage: WhatsAppMessage = {
          id: result.messageId,
          contactId: contactPhone,
          message: `Fatura #${invoiceId}`,
          type: 'invoice',
          status: 'sent',
          timestamp: new Date(),
          mediaUrl: result.mediaUrl,
        };

        setMessages((prev) => [newMessage, ...prev]);

        return result;
      } catch (error) {
        console.error('Erro ao enviar fatura:', error);
        throw error;
      }
    },
    []
  );

  // Enviar recibo via WhatsApp
  const sendReceipt = useCallback(
    async (contactPhone: string, saleId: string, saleData: any) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (!token) {
          throw new Error('Não autenticado');
        }

        const response = await fetch('/api/whatsapp/send-receipt', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            to: contactPhone,
            saleId,
            saleData,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar recibo');
        }

        const result = await response.json();

        const newMessage: WhatsAppMessage = {
          id: result.messageId,
          contactId: contactPhone,
          message: `Recibo de Venda #${saleId}`,
          type: 'receipt',
          status: 'sent',
          timestamp: new Date(),
          mediaUrl: result.mediaUrl,
        };

        setMessages((prev) => [newMessage, ...prev]);

        return result;
      } catch (error) {
        console.error('Erro ao enviar recibo:', error);
        throw error;
      }
    },
    []
  );

  // Enviar alerta via WhatsApp
  const sendAlert = useCallback(
    async (contactPhone: string, alertTitle: string, alertMessage: string) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (!token) {
          throw new Error('Não autenticado');
        }

        const response = await fetch('/api/whatsapp/send-alert', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            to: contactPhone,
            title: alertTitle,
            message: alertMessage,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar alerta');
        }

        const result = await response.json();

        const newMessage: WhatsAppMessage = {
          id: result.messageId,
          contactId: contactPhone,
          message: `${alertTitle}: ${alertMessage}`,
          type: 'alert',
          status: 'sent',
          timestamp: new Date(),
        };

        setMessages((prev) => [newMessage, ...prev]);

        return result;
      } catch (error) {
        console.error('Erro ao enviar alerta:', error);
        throw error;
      }
    },
    []
  );

  // Criar template personalizado
  const createTemplate = useCallback(
    async (name: string, content: string, category: string) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (!token) {
          throw new Error('Não autenticado');
        }

        // Extrair variáveis do template ({{variavel}})
        const variableRegex = /\{\{(\w+)\}\}/g;
        const variables = [...new Set(content.match(variableRegex) || [])].map((v) =>
          v.replace(/[{}]/g, '')
        );

        const response = await fetch('/api/whatsapp/create-template', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            content,
            category,
            variables,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao criar template');
        }

        const result = await response.json();

        const newTemplate: WhatsAppTemplate = {
          id: result.templateId,
          name,
          category: category as any,
          content,
          variables,
        };

        setTemplates((prev) => [...prev, newTemplate]);

        return result;
      } catch (error) {
        console.error('Erro ao criar template:', error);
        throw error;
      }
    },
    []
  );

  // Desconectar WhatsApp
  const disconnectWhatsApp = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        throw new Error('Não autenticado');
      }

      await fetch('/api/whatsapp/disconnect', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Remover credenciais
      await SecureStore.deleteItemAsync('whatsapp_api_key');
      await SecureStore.deleteItemAsync('whatsapp_phone');

      setStatus((prev) => ({
        ...prev,
        isConnected: false,
        accountStatus: 'inactive',
      }));
    } catch (error) {
      console.error('Erro ao desconectar:', error);
      throw error;
    }
  }, []);

  return {
    status,
    contacts,
    messages,
    templates,
    connectWhatsApp,
    sendTextMessage,
    sendInvoice,
    sendReceipt,
    sendAlert,
    createTemplate,
    disconnectWhatsApp,
  };
}
