import { ScrollView, View, Text, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useState } from 'react';

export default function HelpScreen() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      question: 'Como adicionar um novo produto?',
      answer: 'Vá para a aba Estoque, clique em "Novo Produto" e preencha os dados como nome, custo e descrição.',
    },
    {
      id: 2,
      question: 'Como registrar uma venda?',
      answer: 'Na aba Vendas, clique em "Nova Venda", selecione o cliente e os produtos, depois confirme.',
    },
    {
      id: 3,
      question: 'Como usar o Simulador de Preço?',
      answer: 'Na aba Negócios, abra "Simulador de Preço", insira o custo e a porcentagem desejada para calcular o preço final.',
    },
    {
      id: 4,
      question: 'Como sincronizar meus dados?',
      answer: 'Vá para Mais > Sincronização e clique em "Sincronizar Agora" para atualizar seus dados na nuvem.',
    },
    {
      id: 5,
      question: 'Como fazer backup dos meus dados?',
      answer: 'Na aba Mais, clique em "Fazer Backup Agora" para criar uma cópia segura de todos os seus dados.',
    },
  ];

  const toggleFaq = (id: number) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">Ajuda</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Tutoriais, FAQ e suporte
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-4">
          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200 gap-2">
            <Text className="text-sm font-semibold text-foreground">
              ❓ Perguntas Frequentes
            </Text>
            <Text className="text-xs text-foreground">
              Encontre respostas para as dúvidas mais comuns
            </Text>
          </View>

          {faqs.map((faq) => (
            <Pressable
              key={faq.id}
              onPress={() => toggleFaq(faq.id)}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View className="bg-surface border border-border rounded-lg p-4 gap-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base font-semibold text-foreground flex-1">
                    {faq.question}
                  </Text>
                  <Text className="text-2xl text-muted">
                    {expandedFaq === faq.id ? '−' : '+'}
                  </Text>
                </View>

                {expandedFaq === faq.id && (
                  <View className="border-t border-border pt-3">
                    <Text className="text-sm text-foreground leading-relaxed">
                      {faq.answer}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          ))}

          <View className="bg-green-50 rounded-lg p-4 border border-green-200 mt-4 gap-3">
            <Text className="text-sm font-semibold text-foreground">
              📞 Suporte
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Para dúvidas não respondidas aqui, entre em contato com nosso suporte através do email: suporte@reluiz.com.br
            </Text>
          </View>

          <View className="bg-purple-50 rounded-lg p-4 border border-purple-200 gap-3">
            <Text className="text-sm font-semibold text-foreground">
              📚 Recursos Úteis
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              • Documentação completa: www.reluiz.com.br/docs
              • Vídeos tutoriais: www.reluiz.com.br/videos
              • Blog: www.reluiz.com.br/blog
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
