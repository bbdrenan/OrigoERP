import { Linking, Platform } from 'react-native';

export function useWhatsAppShare() {
  const shareFinancialReport = (data: {
    totalSales: number;
    totalCost: number;
    totalProfit: number;
    profitMargin: number;
    period: string;
  }) => {
    const message = `📊 *Relatório Financeiro - ${data.period}*\n\n` +
      `💰 *Faturamento Total:* R$ ${data.totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
      `📉 *Custo Total:* R$ ${data.totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
      `📈 *Lucro Bruto:* R$ ${data.totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n` +
      `📊 *Margem de Lucro:* ${data.profitMargin.toFixed(1)}%\n\n` +
      `_Gerado pelo ReLuiz Business_`;

    return message;
  };

  const shareStockAlert = (data: {
    productName: string;
    currentStock: number;
    minimumStock: number;
  }) => {
    const message = `⚠️ *Alerta de Estoque Crítico*\n\n` +
      `📦 *Produto:* ${data.productName}\n` +
      `📊 *Estoque Atual:* ${data.currentStock} unidades\n` +
      `⚡ *Mínimo Recomendado:* ${data.minimumStock} unidades\n\n` +
      `_Ação necessária: Reabastecer produto_\n` +
      `_ReLuiz Business_`;

    return message;
  };

  const openWhatsApp = (message: string, phoneNumber?: string) => {
    const encodedMessage = encodeURIComponent(message);
    
    if (phoneNumber) {
      // Enviar para número específico
      const url = Platform.OS === 'android'
        ? `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`
        : `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
      
      Linking.openURL(url).catch(() => {
        console.log('WhatsApp não está instalado');
      });
    } else {
      // Abrir WhatsApp para escolher contato
      const url = Platform.OS === 'android'
        ? `whatsapp://send?text=${encodedMessage}`
        : `https://wa.me/?text=${encodedMessage}`;
      
      Linking.openURL(url).catch(() => {
        console.log('WhatsApp não está instalado');
      });
    }
  };

  return {
    shareFinancialReport,
    shareStockAlert,
    openWhatsApp,
  };
}
