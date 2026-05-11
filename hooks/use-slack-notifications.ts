import { useState, useCallback } from 'react';

interface SlackMessage {
  id: string;
  channel: string;
  message: string;
  type: 'text' | 'alert' | 'report';
  status: 'pending' | 'sent' | 'failed';
  timestamp: string;
}

interface SlackChannel {
  id: string;
  name: string;
  type: 'sales' | 'inventory' | 'finance' | 'alerts' | 'reports';
  members: number;
}

export function useSlackNotifications() {
  const [messages, setMessages] = useState<SlackMessage[]>([]);
  const [channels, setChannels] = useState<SlackChannel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Enviar mensagem para canal
  const enviarParaCanal = useCallback(
    async (channel: string, message: string, blocks?: any[]): Promise<SlackMessage | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const msg: SlackMessage = {
          id: `msg_${Date.now()}`,
          channel,
          message,
          type: 'text',
          status: 'pending',
          timestamp: new Date().toISOString(),
        };

        // Simular envio via Slack Webhook
        const response = await fetch(process.env.NEXT_PUBLIC_SLACK_WEBHOOK_URL || '', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            channel: `#${channel}`,
            text: message,
            blocks: blocks || [
              {
                type: 'section',
                text: {
                  type: 'mrkdwn',
                  text: message,
                },
              },
            ],
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao enviar mensagem Slack');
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
    },
    []
  );

  // Enviar alerta crítico
  const enviarAlertaCritico = useCallback(
    async (titulo: string, descricao: string, detalhes?: Record<string, string>): Promise<boolean> => {
      try {
        const blocks = [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: `🚨 ${titulo}`,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: descricao,
            },
          },
        ];

        if (detalhes) {
          const detalhesText = Object.entries(detalhes)
            .map(([key, value]) => `*${key}:* ${value}`)
            .join('\n');

          blocks.push({
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: detalhesText,
            },
          });
        }

        const result = await enviarParaCanal('alerts', titulo, blocks);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarParaCanal]
  );

  // Enviar relatório de vendas
  const enviarRelatoriVendas = useCallback(
    async (relatorio: any): Promise<boolean> => {
      try {
        const blocks = [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '📊 Relatório de Vendas',
            },
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Faturamento:*\nR$ ${relatorio.faturamento.toFixed(2)}`,
              },
              {
                type: 'mrkdwn',
                text: `*Lucro:*\nR$ ${relatorio.lucro.toFixed(2)}`,
              },
              {
                type: 'mrkdwn',
                text: `*Margem:*\n${relatorio.margem.toFixed(1)}%`,
              },
              {
                type: 'mrkdwn',
                text: `*Vendas:*\n${relatorio.vendas}`,
              },
            ],
          },
          {
            type: 'divider',
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*Ticket Médio:* R$ ${relatorio.ticketMedio.toFixed(2)}\n*Ponto de Equilíbrio:* R$ ${relatorio.pontoEquilibrio.toFixed(2)}`,
            },
          },
        ];

        const result = await enviarParaCanal('reports', 'Relatório de Vendas', blocks);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarParaCanal]
  );

  // Enviar notificação de venda
  const notificarVenda = useCallback(
    async (venda: any): Promise<boolean> => {
      try {
        const blocks = [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `💰 *Nova Venda!*\n*Cliente:* ${venda.clienteName}\n*Produto:* ${venda.productName}\n*Valor:* R$ ${venda.total.toFixed(2)}`,
            },
          },
        ];

        const result = await enviarParaCanal('sales', `Venda de ${venda.clienteName}`, blocks);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarParaCanal]
  );

  // Enviar alerta de estoque baixo
  const alertaEstoqueBaixo = useCallback(
    async (produto: any): Promise<boolean> => {
      try {
        const blocks = [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `⚠️ *Estoque Baixo!*\n*Produto:* ${produto.name}\n*Quantidade:* ${produto.quantity}\n*Mínimo:* ${produto.minimumQuantity}`,
            },
          },
        ];

        const result = await enviarParaCanal('inventory', `Estoque baixo: ${produto.name}`, blocks);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarParaCanal]
  );

  // Enviar notificação de PE atingido
  const notificarPEAtingido = useCallback(
    async (pe: any): Promise<boolean> => {
      try {
        const blocks = [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `🎯 *Ponto de Equilíbrio Atingido!*\n*Valor:* R$ ${pe.valor.toFixed(2)}\n*Percentual:* ${pe.percentual.toFixed(1)}%`,
            },
          },
        ];

        const result = await enviarParaCanal('finance', 'Ponto de Equilíbrio Atingido', blocks);
        return result !== null;
      } catch (err) {
        return false;
      }
    },
    [enviarParaCanal]
  );

  return {
    messages,
    channels,
    isLoading,
    error,
    enviarParaCanal,
    enviarAlertaCritico,
    enviarRelatoriVendas,
    notificarVenda,
    alertaEstoqueBaixo,
    notificarPEAtingido,
  };
}
