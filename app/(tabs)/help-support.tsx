import { ScrollView, View, Text, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export default function HelpSupportScreen() {
  const colors = useColors();
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

  const faqItems: FAQItem[] = [
    {
      id: '1',
      category: 'Geral',
      question: 'O que é ReLuiz Business?',
      answer: 'ReLuiz Business é um ERP mobile completo para MEI, ME e EPP. Permite gerenciar estoque, vendas, clientes, finanças e muito mais em um único app.',
    },
    {
      id: '2',
      category: 'Sincronização',
      question: 'Como funciona a sincronização em nuvem?',
      answer: 'Seus dados são sincronizados automaticamente a cada 5 minutos com nossos servidores. Se trocar de dispositivo, seus dados serão restaurados automaticamente.',
    },
    {
      id: '3',
      category: 'Segurança',
      question: 'Meus dados estão seguros?',
      answer: 'Sim! Seus dados são criptografados em trânsito e em repouso. Usamos os mesmos padrões de segurança de bancos.',
    },
    {
      id: '4',
      category: 'Backup',
      question: 'Como faço backup dos meus dados?',
      answer: 'Os backups são feitos automaticamente a cada sincronização. Você também pode fazer backup manual na seção de Sincronização.',
    },
    {
      id: '5',
      category: 'Usuários',
      question: 'Como adicionar novos usuários?',
      answer: 'Vá para Permissões e clique em "Adicionar". Configure o email, senha e permissões do novo usuário.',
    },
    {
      id: '6',
      category: 'NF-e',
      question: 'O app emite Nota Fiscal Eletrônica?',
      answer: 'Sim! O ReLuiz Business integra com SEFAZ para emitir NF-e. Você precisa ter certificado digital.',
    },
    {
      id: '7',
      category: 'Relatórios',
      question: 'Como exportar relatórios?',
      answer: 'Abra qualquer relatório e clique no botão de compartilhamento. Você pode exportar em PDF, Excel ou enviar via WhatsApp.',
    },
    {
      id: '8',
      category: 'Suporte',
      question: 'Como entro em contato com o suporte?',
      answer: 'Você pode enviar um email para suporte@reluiz.com ou usar o chat de suporte dentro do app.',
    },
  ];

  const categories = Array.from(new Set(faqItems.map((item) => item.category)));

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Ajuda & Suporte</Text>
            <Text className="text-blue-100 text-sm mt-1">Dúvidas frequentes e documentação</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Botões de Contato */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Contato Rápido</Text>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-green-50 border border-green-300 rounded-lg p-4 flex-row items-center gap-3">
                <Text className="text-2xl">💬</Text>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-green-700">Chat de Suporte</Text>
                  <Text className="text-xs text-green-600">Fale com nosso time</Text>
                </View>
                <Text className="text-green-700">→</Text>
              </View>
            </Pressable>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 flex-row items-center gap-3">
                <Text className="text-2xl">📧</Text>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-blue-700">Email</Text>
                  <Text className="text-xs text-blue-600">suporte@reluiz.com</Text>
                </View>
                <Text className="text-blue-700">→</Text>
              </View>
            </Pressable>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-purple-50 border border-purple-300 rounded-lg p-4 flex-row items-center gap-3">
                <Text className="text-2xl">📱</Text>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-purple-700">WhatsApp</Text>
                  <Text className="text-xs text-purple-600">(11) 99999-9999</Text>
                </View>
                <Text className="text-purple-700">→</Text>
              </View>
            </Pressable>
          </View>

          {/* FAQ por Categoria */}
          {categories.map((category) => (
            <View key={category} className="gap-3">
              <Text className="text-lg font-bold text-foreground">{category}</Text>

              {faqItems
                .filter((item) => item.category === category)
                .map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => setExpandedFAQ(expandedFAQ === item.id ? null : item.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-bold text-foreground flex-1">
                          {item.question}
                        </Text>
                        <Text className="text-lg text-reluiz-primary">
                          {expandedFAQ === item.id ? '−' : '+'}
                        </Text>
                      </View>

                      {expandedFAQ === item.id && (
                        <View className="gap-2 mt-2 pt-2 border-t border-border">
                          <Text className="text-sm text-muted leading-relaxed">{item.answer}</Text>
                        </View>
                      )}
                    </View>
                  </Pressable>
                ))}
            </View>
          ))}

          {/* Documentação Completa */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Documentação</Text>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-surface border border-border rounded-lg p-4">
                <Text className="text-sm font-bold text-reluiz-primary mb-1">📖 Guia Completo</Text>
                <Text className="text-xs text-muted">
                  Acesse a documentação completa do ReLuiz Business com tutoriais passo a passo.
                </Text>
              </View>
            </Pressable>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-surface border border-border rounded-lg p-4">
                <Text className="text-sm font-bold text-reluiz-primary mb-1">🎥 Vídeos Tutoriais</Text>
                <Text className="text-xs text-muted">
                  Assista vídeos curtos mostrando como usar cada funcionalidade.
                </Text>
              </View>
            </Pressable>

            <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
              <View className="bg-surface border border-border rounded-lg p-4">
                <Text className="text-sm font-bold text-reluiz-primary mb-1">📋 API Documentation</Text>
                <Text className="text-xs text-muted">
                  Documentação técnica para integrações e desenvolvimento customizado.
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Versão */}
          <View className="bg-surface border border-border rounded-lg p-4 items-center">
            <Text className="text-xs text-muted">ReLuiz Business v1.0.0</Text>
            <Text className="text-xs text-muted mt-1">© 2026 ReLuiz. Todos os direitos reservados.</Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
