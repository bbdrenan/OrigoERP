import { useState, useCallback } from 'react';

interface TelegramMessage {
  id: string;
  chatId: string;
  message: string;
  type: 'text' | 'photo' | 'document' | 'alert';
  status: 'pending' | 'sent' | 'failed';
  timestamp: string;
}

interface TelegramAlert {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
  recipients: string[];
}

export function useTelegramBot() {
  const [messages, setMessages] = useState<TelegramMessage[]>([]);
  const [alerts, setAlerts] = useState<TelegramAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Enviar mensagem de texto
  const enviarMensagem = useCallback(async (chatId: string, message: string): Promise<TelegramMessage | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const msg: TelegramMessage = {
        id: `msg_${Date.now()}`,
        chatId,
        message,
        type: 'text',
        status: 'pending',
        timestamp: new Date().toISOString(),
      };

      // Simular envio via Telegram Bot API
      const response = await fetch(`https://api.telegram.org/bot${process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar mensagem Telegram');
      }

      msg.status = 'sent';
      setMessages((prev) => [...prev, msg]);
      return msg;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar mensagem';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Enviar foto
  const enviarFoto = useCallback(
    async (chatId: string, photoUrl: string, caption?: string): Promise<TelegramMessage | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const msg: TelegramMessage = {
          id: `msg_${Date.now()}`,
          chatId,
          message: caption || 'Foto',
          type: 'photo',
          status: 'pending',
          timestamp: new Date().toISOString(),
        };

        // Simular envio via Telegram Bot API
        const response = await fetch(`https://api.telegram.org/bot${process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN}/sendPhoto`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: chatId,
            photo: photoUrl,
            caption: caption,
            parse_mode: 'HTML',
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar foto Telegram');
        }

        msg.status = 'sent';
        setMessages((prev) => [...prev, msg]);
        return msg;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar foto';
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Enviar documento
  const enviarDocumento = useCallback(
    async (chatId: string, documentUrl: string, filename: string): Promise<TelegramMessage | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const msg: TelegramMessage = {
          id: `msg_${Date.now()}`,
          chatId,
          message: filename,
          type: 'document',
          status: 'pending',
          timestamp: new Date().toISOString(),
        };

        // Simular envio via Telegram Bot API
        const response = await fetch(`https://api.telegram.org/bot${process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN}/sendDocument`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: chatId,
            document: documentUrl,
            caption: filename,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar documento Telegram');
        }

        msg.status = 'sent';
        setMessages((prev) => [...prev, msg]);
        return msg;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar documento';
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Enviar alerta
  const enviarAlerta = useCallback(
    async (chatIds: string[], titulo: string, mensagem: string, severidade: 'info' | 'warning' | 'error') => {
      try {
        setIsLoading(true);
        setError(null);

        const emoji = {
          info: 'ℹ️',
          warning: '⚠️',
          error: '❌',
        }[severidade];

        const mensagemFormatada = `
${emoji} <b>${titulo}</b>

${mensagem}

<i>OrigoERP - ${new Date().toLocaleString('pt-BR')}</i>
        `.trim();

        const alert: TelegramAlert = {
          id: `alert_${Date.now()}`,
          title: titulo,
          message: mensagem,
          severity: severidade,
          recipients: chatIds,
        };

        // Enviar para todos os recipients
        for (const chatId of chatIds) {
          await enviarMensagem(chatId, mensagemFormatada);
        }

        setAlerts((prev) => [...prev, alert]);
        return alert;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erro ao enviar alerta';
        setError(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [enviarMensagem]
  );

  // Notificar venda
  const notificarVenda = useCallback(
    async (chatId: string, venda: any): Promise<boolean> => {
      try {
        const mensagem = `
💰 <b>Nova Venda Registrada!</b>

<b>Cliente:</b> ${venda.clienteName}
<b>Produto:</b> ${venda.productName}
<b>Quantidade:</b> ${venda.quantity}
<b>Valor:</b> R$ ${venda.total.toFixed(2)}

✅ Venda sincronizada com sucesso!
        `.trim();

        const result = await enviarMensagem(chatId, mensagem);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarMensagem]
  );

  // Notificar relatório diário
  const notificarRelatorioDiario = useCallback(
    async (chatId: string, relatorio: any): Promise<boolean> => {
      try {
        const mensagem = `
📊 <b>Relatório Diário</b>

<b>Faturamento:</b> R$ ${relatorio.faturamento.toFixed(2)}
<b>Lucro:</b> R$ ${relatorio.lucro.toFixed(2)}
<b>Margem:</b> ${relatorio.margem.toFixed(1)}%
<b>Vendas:</b> ${relatorio.vendas}
<b>Ticket Médio:</b> R$ ${relatorio.ticketMedio.toFixed(2)}

${relatorio.faturamento > relatorio.metaDiaria ? '✅ Meta atingida!' : '⚠️ Meta não atingida'}
        `.trim();

        const result = await enviarMensagem(chatId, mensagem);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarMensagem]
  );

  return {
    messages,
    alerts,
    isLoading,
    error,
    enviarMensagem,
    enviarFoto,
    enviarDocumento,
    enviarAlerta,
    notificarVenda,
    notificarRelatorioDiario,
  };
}
