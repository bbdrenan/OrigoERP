import { useCallback } from 'react';
import * as Linking from 'expo-linking';

export interface WhatsAppMessage {
  phone: string; // Formato: +5511999999999
  message: string;
  type: 'sale' | 'alert' | 'reminder' | 'report';
}

export function useWhatsAppNotifications() {
  // Enviar mensagem via WhatsApp
  const sendWhatsAppMessage = useCallback(async (phone: string, message: string) => {
    try {
      // Remover caracteres especiais do telefone
      const cleanPhone = phone.replace(/\D/g, '');
      
      // Codificar mensagem para URL
      const encodedMessage = encodeURIComponent(message);
      
      // URL do WhatsApp Web
      const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
      
      // Tentar abrir WhatsApp
      const supported = await Linking.canOpenURL(whatsappUrl);
      
      if (supported) {
        await Linking.openURL(whatsappUrl);
        return { success: true, message: 'WhatsApp aberto com sucesso' };
      } else {
        return { success: false, message: 'WhatsApp não está instalado' };
      }
    } catch (error) {
      return { success: false, message: `Erro ao abrir WhatsApp: ${error}` };
    }
  }, []);

  // Notificação de venda
  const notifyNewSale = useCallback(
    (phone: string, productName: string, quantity: number, total: number) => {
      const message = `🎉 *Nova Venda Registrada!*\n\nProduto: ${productName}\nQuantidade: ${quantity}\nTotal: R$ ${total.toFixed(2)}\n\nOrigoERP`;
      return sendWhatsAppMessage(phone, message);
    },
    [sendWhatsAppMessage]
  );

  // Notificação de alerta
  const notifyAlert = useCallback(
    (phone: string, alertType: string, details: string) => {
      const message = `⚠️ *Alerta - ${alertType}*\n\n${details}\n\nOrigoERP`;
      return sendWhatsAppMessage(phone, message);
    },
    [sendWhatsAppMessage]
  );

  // Notificação de Ponto de Equilíbrio
  const notifyBreakEven = useCallback(
    (phone: string, percentage: number, value: number) => {
      const emoji = percentage >= 100 ? '✅' : percentage >= 80 ? '⚠️' : '📊';
      const status = percentage >= 100 ? 'ATINGIDO' : percentage >= 80 ? 'PRÓXIMO' : 'MONITORANDO';
      
      const message = `${emoji} *Ponto de Equilíbrio - ${status}*\n\nProgresso: ${percentage.toFixed(1)}%\nValor: R$ ${value.toFixed(2)}\n\nOrigoERP`;
      return sendWhatsAppMessage(phone, message);
    },
    [sendWhatsAppMessage]
  );

  // Notificação de relatório
  const notifyReport = useCallback(
    (phone: string, reportType: string, summary: string) => {
      const message = `📊 *Relatório - ${reportType}*\n\n${summary}\n\nOrigoERP`;
      return sendWhatsAppMessage(phone, message);
    },
    [sendWhatsAppMessage]
  );

  // Notificação de lembrete
  const notifyReminder = useCallback(
    (phone: string, reminderText: string) => {
      const message = `🔔 *Lembrete*\n\n${reminderText}\n\nOrigoERP`;
      return sendWhatsAppMessage(phone, message);
    },
    [sendWhatsAppMessage]
  );

  // Enviar mensagem customizada
  const sendCustomMessage = useCallback(
    (phone: string, message: string) => {
      return sendWhatsAppMessage(phone, message);
    },
    [sendWhatsAppMessage]
  );

  return {
    sendWhatsAppMessage,
    notifyNewSale,
    notifyAlert,
    notifyBreakEven,
    notifyReport,
    notifyReminder,
    sendCustomMessage,
  };
}
