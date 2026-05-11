/**
 * Landing Page - OrigoERP
 * 
 * Página de entrada com:
 * 1. Hero Section com CTA
 * 2. Seção de Benefícios
 * 3. Seção de Features
 * 4. Seção de Preços
 * 5. Seção de FAQ
 * 6. Rodapé
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';

export default function LandingPage() {
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const handleGetStarted = () => {
    router.push('/(tabs)');
  };

  const handleLearnMore = () => {
    Linking.openURL('https://www.origoerp.com.br');
  };

  return (
    <ScrollView className="flex-1 bg-white">
      {/* ============================================
          HERO SECTION
          ============================================ */}
      <View className="bg-gradient-to-b from-blue-50 to-white px-6 py-12">
        {/* Logo */}
        <View className="items-center mb-8">
          <Text className="text-4xl font-bold text-blue-600">OrigoERP</Text>
          <Text className="text-sm text-gray-600 mt-2">Seu Negócio</Text>
        </View>

        {/* Headline */}
        <View className="items-center mb-8">
          <Text className="text-3xl font-bold text-gray-900 text-center leading-tight mb-4">
            Gerencie Seu Negócio em Segundos
          </Text>
          <Text className="text-lg text-gray-600 text-center">
            Vendas, Estoque e Financeiro Inteligente para MEI
          </Text>
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          onPress={handleGetStarted}
          className="bg-blue-600 rounded-lg py-4 px-6 items-center mb-8"
        >
          <Text className="text-white font-bold text-lg">Comece Grátis Agora</Text>
        </TouchableOpacity>

        {/* Feature Pills */}
        <View className="flex-row justify-around mb-8">
          <View className="items-center">
            <Text className="text-2xl mb-2">⚡</Text>
            <Text className="text-xs text-gray-600 text-center">Rápido</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl mb-2">🤖</Text>
            <Text className="text-xs text-gray-600 text-center">Inteligente</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl mb-2">📊</Text>
            <Text className="text-xs text-gray-600 text-center">Completo</Text>
          </View>
        </View>
      </View>

      {/* ============================================
          BENEFÍCIOS SECTION
          ============================================ */}
      <View className="px-6 py-12 border-t border-gray-200">
        <Text className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Por Que Escolher OrigoERP?
        </Text>

        <View className="gap-6">
          {/* Benefício 1 */}
          <View className="bg-blue-50 rounded-lg p-6">
            <Text className="text-xl font-bold text-blue-600 mb-2">⚡ Rápido</Text>
            <Text className="text-gray-600">
              Registre vendas em 3 segundos. Interface intuitiva que não requer treinamento.
            </Text>
          </View>

          {/* Benefício 2 */}
          <View className="bg-green-50 rounded-lg p-6">
            <Text className="text-xl font-bold text-green-600 mb-2">🤖 Inteligente</Text>
            <Text className="text-gray-600">
              IA que recomenda decisões baseadas no histórico do seu negócio.
            </Text>
          </View>

          {/* Benefício 3 */}
          <View className="bg-yellow-50 rounded-lg p-6">
            <Text className="text-xl font-bold text-yellow-600 mb-2">📊 Completo</Text>
            <Text className="text-gray-600">
              Vendas, Estoque, Financeiro e Relatórios em um único lugar.
            </Text>
          </View>
        </View>
      </View>

      {/* ============================================
          FEATURES SECTION
          ============================================ */}
      <View className="px-6 py-12 bg-gray-50">
        <Text className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Funcionalidades Principais
        </Text>

        <View className="gap-6">
          {/* Feature 1 */}
          <View className="bg-white rounded-lg p-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">📊 Dashboard em Tempo Real</Text>
            <Text className="text-sm text-gray-600">
              Veja todos os seus KPIs atualizados em tempo real: Faturamento, Lucro, Margem, Ticket Médio.
            </Text>
          </View>

          {/* Feature 2 */}
          <View className="bg-white rounded-lg p-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">🔄 Sincronização Mobile ↔ Web</Text>
            <Text className="text-sm text-gray-600">
              Seus dados sincronizam automaticamente entre o app e a web em menos de 5 segundos.
            </Text>
          </View>

          {/* Feature 3 */}
          <View className="bg-white rounded-lg p-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">📱 Modo Offline Automático</Text>
            <Text className="text-sm text-gray-600">
              Funciona sem internet. Quando conectar, sincroniza automaticamente.
            </Text>
          </View>

          {/* Feature 4 */}
          <View className="bg-white rounded-lg p-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">🤖 Inteligência Artificial</Text>
            <Text className="text-sm text-gray-600">
              Recomendações inteligentes baseadas no histórico de vendas do seu negócio.
            </Text>
          </View>

          {/* Feature 5 */}
          <View className="bg-white rounded-lg p-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">📈 Relatórios Profissionais</Text>
            <Text className="text-sm text-gray-600">
              Gráficos e análises detalhadas para entender melhor o desempenho do seu negócio.
            </Text>
          </View>

          {/* Feature 6 */}
          <View className="bg-white rounded-lg p-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">🔐 Segurança LGPD/GDPR</Text>
            <Text className="text-sm text-gray-600">
              Seus dados são criptografados e protegidos conforme as leis de privacidade.
            </Text>
          </View>
        </View>
      </View>

      {/* ============================================
          PREÇOS SECTION
          ============================================ */}
      <View className="px-6 py-12">
        <Text className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Planos Simples e Transparentes
        </Text>

        <View className="gap-6">
          {/* Plano Free */}
          <View className="border-2 border-gray-200 rounded-lg p-6">
            <Text className="text-xl font-bold text-gray-900 mb-2">Plano Free</Text>
            <Text className="text-3xl font-bold text-blue-600 mb-4">R$ 0</Text>
            <Text className="text-sm text-gray-600 mb-4">/mês</Text>

            <View className="gap-3 mb-6">
              <Text className="text-sm text-gray-600">✓ Dashboard básico</Text>
              <Text className="text-sm text-gray-600">✓ Até 50 produtos</Text>
              <Text className="text-sm text-gray-600">✓ Até 100 vendas/mês</Text>
              <Text className="text-sm text-gray-600">✓ Modo offline</Text>
            </View>

            <TouchableOpacity
              onPress={handleGetStarted}
              className="border-2 border-blue-600 rounded-lg py-3 px-6 items-center"
            >
              <Text className="text-blue-600 font-bold">Começar Grátis</Text>
            </TouchableOpacity>
          </View>

          {/* Plano Premium */}
          <View className="border-2 border-blue-600 rounded-lg p-6 bg-blue-50">
            <View className="bg-blue-600 rounded-full px-3 py-1 self-start mb-4">
              <Text className="text-white text-xs font-bold">MAIS POPULAR</Text>
            </View>

            <Text className="text-xl font-bold text-gray-900 mb-2">Plano Premium</Text>
            <Text className="text-3xl font-bold text-blue-600 mb-4">R$ 49</Text>
            <Text className="text-sm text-gray-600 mb-4">/mês</Text>

            <View className="gap-3 mb-6">
              <Text className="text-sm text-gray-600">✓ Tudo do Free +</Text>
              <Text className="text-sm text-gray-600">✓ Produtos ilimitados</Text>
              <Text className="text-sm text-gray-600">✓ Vendas ilimitadas</Text>
              <Text className="text-sm text-gray-600">✓ Relatórios avançados</Text>
              <Text className="text-sm text-gray-600">✓ Suporte prioritário</Text>
              <Text className="text-sm text-gray-600">✓ IA avançada</Text>
            </View>

            <TouchableOpacity
              onPress={handleGetStarted}
              className="bg-blue-600 rounded-lg py-3 px-6 items-center"
            >
              <Text className="text-white font-bold">Começar Premium</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ============================================
          FAQ SECTION
          ============================================ */}
      <View className="px-6 py-12 bg-gray-50">
        <Text className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Perguntas Frequentes
        </Text>

        <View className="gap-4">
          {/* FAQ 1 */}
          <TouchableOpacity
            onPress={() => setExpandedFaq(expandedFaq === 0 ? null : 0)}
            className="bg-white rounded-lg p-4"
          >
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-bold text-gray-900 flex-1">
                Posso usar sem internet?
              </Text>
              <Text className="text-lg text-blue-600">{expandedFaq === 0 ? '−' : '+'}</Text>
            </View>
            {expandedFaq === 0 && (
              <Text className="text-sm text-gray-600 mt-4">
                Sim! O OrigoERP funciona completamente offline. Quando conectar à internet, seus dados sincronizam automaticamente.
              </Text>
            )}
          </TouchableOpacity>

          {/* FAQ 2 */}
          <TouchableOpacity
            onPress={() => setExpandedFaq(expandedFaq === 1 ? null : 1)}
            className="bg-white rounded-lg p-4"
          >
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-bold text-gray-900 flex-1">
                Meus dados são seguros?
              </Text>
              <Text className="text-lg text-blue-600">{expandedFaq === 1 ? '−' : '+'}</Text>
            </View>
            {expandedFaq === 1 && (
              <Text className="text-sm text-gray-600 mt-4">
                Sim! Todos os dados são criptografados em trânsito (HTTPS) e em repouso. Estamos em conformidade com LGPD e GDPR.
              </Text>
            )}
          </TouchableOpacity>

          {/* FAQ 3 */}
          <TouchableOpacity
            onPress={() => setExpandedFaq(expandedFaq === 2 ? null : 2)}
            className="bg-white rounded-lg p-4"
          >
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-bold text-gray-900 flex-1">
                Posso usar no celular e computador?
              </Text>
              <Text className="text-lg text-blue-600">{expandedFaq === 2 ? '−' : '+'}</Text>
            </View>
            {expandedFaq === 2 && (
              <Text className="text-sm text-gray-600 mt-4">
                Sim! O OrigoERP funciona em iOS, Android e web. Seus dados sincronizam automaticamente entre todos os dispositivos.
              </Text>
            )}
          </TouchableOpacity>

          {/* FAQ 4 */}
          <TouchableOpacity
            onPress={() => setExpandedFaq(expandedFaq === 3 ? null : 3)}
            className="bg-white rounded-lg p-4"
          >
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-bold text-gray-900 flex-1">
                Como faço para cancelar?
              </Text>
              <Text className="text-lg text-blue-600">{expandedFaq === 3 ? '−' : '+'}</Text>
            </View>
            {expandedFaq === 3 && (
              <Text className="text-sm text-gray-600 mt-4">
                Você pode cancelar a qualquer momento, sem compromisso. Basta ir em Configurações e clicar em "Cancelar Assinatura".
              </Text>
            )}
          </TouchableOpacity>

          {/* FAQ 5 */}
          <TouchableOpacity
            onPress={() => setExpandedFaq(expandedFaq === 4 ? null : 4)}
            className="bg-white rounded-lg p-4"
          >
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-bold text-gray-900 flex-1">
                Vocês oferecem suporte?
              </Text>
              <Text className="text-lg text-blue-600">{expandedFaq === 4 ? '−' : '+'}</Text>
            </View>
            {expandedFaq === 4 && (
              <Text className="text-sm text-gray-600 mt-4">
                Sim! Oferecemos suporte por email (support@origoerp.com.br) e chat ao vivo. Clientes Premium têm suporte prioritário.
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ============================================
          CTA FINAL SECTION
          ============================================ */}
      <View className="px-6 py-12 bg-blue-600 items-center">
        <Text className="text-2xl font-bold text-white mb-4 text-center">
          Pronto para Começar?
        </Text>
        <Text className="text-base text-blue-100 mb-8 text-center">
          Crie sua conta grátis e comece a gerenciar seu negócio agora mesmo.
        </Text>

        <TouchableOpacity
          onPress={handleGetStarted}
          className="bg-white rounded-lg py-4 px-8"
        >
          <Text className="text-blue-600 font-bold text-lg">Comece Grátis</Text>
        </TouchableOpacity>
      </View>

      {/* ============================================
          FOOTER
          ============================================ */}
      <View className="px-6 py-8 bg-gray-900">
        <View className="gap-4 mb-8">
          <TouchableOpacity onPress={() => Linking.openURL('https://www.origoerp.com.br/privacy')}>
            <Text className="text-gray-400 text-sm">Política de Privacidade</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL('https://www.origoerp.com.br/terms')}>
            <Text className="text-gray-400 text-sm">Termos de Serviço</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL('mailto:support@origoerp.com.br')}>
            <Text className="text-gray-400 text-sm">Contato: support@origoerp.com.br</Text>
          </TouchableOpacity>
        </View>

        <View className="border-t border-gray-800 pt-8">
          <Text className="text-gray-500 text-xs text-center">
            © 2026 OrigoERP. Todos os direitos reservados.
          </Text>
          <Text className="text-gray-500 text-xs text-center mt-2">
            Desenvolvido com ❤️ para MEI e pequenos negócios
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
