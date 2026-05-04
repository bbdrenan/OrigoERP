import { ScrollView, View, Text, Pressable, FlatList } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useColors } from '@/hooks/use-colors';
import { useState } from 'react';

interface Invoice {
  id: string;
  number: string;
  customer: string;
  amount: number;
  status: 'draft' | 'issued' | 'cancelled';
  issueDate: string;
  dueDate: string;
}

export default function NFeManagementScreen() {
  const colors = useColors();
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: '1',
      number: '000001',
      customer: 'Cliente ABC Ltda',
      amount: 1500.00,
      status: 'issued',
      issueDate: '2026-05-04',
      dueDate: '2026-05-11',
    },
    {
      id: '2',
      number: '000002',
      customer: 'Empresa XYZ',
      amount: 2500.00,
      status: 'issued',
      issueDate: '2026-05-03',
      dueDate: '2026-05-10',
    },
    {
      id: '3',
      number: '000003',
      customer: 'Comércio 123',
      amount: 800.00,
      status: 'draft',
      issueDate: '2026-05-04',
      dueDate: '2026-05-11',
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'issued':
        return 'bg-green-50 border-green-300';
      case 'draft':
        return 'bg-yellow-50 border-yellow-300';
      case 'cancelled':
        return 'bg-red-50 border-red-300';
      default:
        return 'bg-surface border-border';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'issued':
        return '✅ Emitida';
      case 'draft':
        return '📝 Rascunho';
      case 'cancelled':
        return '❌ Cancelada';
      default:
        return status;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">NF-e</Text>
            <Text className="text-blue-100 text-sm mt-1">Notas Fiscais Eletrônicas</Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          {/* Estatísticas */}
          <View className="flex-row gap-3">
            <View className="flex-1 bg-green-50 border border-green-300 rounded-lg p-4">
              <Text className="text-2xl font-bold text-green-700">
                {invoices.filter((i) => i.status === 'issued').length}
              </Text>
              <Text className="text-xs text-green-600 mt-1">Emitidas</Text>
            </View>

            <View className="flex-1 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
              <Text className="text-2xl font-bold text-yellow-700">
                {invoices.filter((i) => i.status === 'draft').length}
              </Text>
              <Text className="text-xs text-yellow-600 mt-1">Rascunhos</Text>
            </View>

            <View className="flex-1 bg-red-50 border border-red-300 rounded-lg p-4">
              <Text className="text-2xl font-bold text-red-700">
                {invoices.filter((i) => i.status === 'cancelled').length}
              </Text>
              <Text className="text-xs text-red-600 mt-1">Canceladas</Text>
            </View>
          </View>

          {/* Botão Criar NF-e */}
          <Pressable style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
            <View className="bg-reluiz-primary rounded-lg py-4 items-center flex-row justify-center gap-2">
              <Text className="text-white font-bold">➕ Emitir Nova NF-e</Text>
            </View>
          </Pressable>

          {/* Lista de NF-e */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Notas Fiscais</Text>

            {invoices.length > 0 ? (
              <FlatList
                data={invoices}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className={`border rounded-lg p-4 mb-2 ${getStatusColor(item.status)}`}>
                    <View className="flex-row justify-between items-start mb-2">
                      <View className="flex-1">
                        <View className="flex-row items-center gap-2 mb-1">
                          <Text className="text-sm font-bold text-foreground">
                            NF-e #{item.number}
                          </Text>
                          <View className="bg-white bg-opacity-70 rounded px-2 py-0.5">
                            <Text className="text-xs font-semibold text-reluiz-primary">
                              {getStatusLabel(item.status)}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-xs text-muted">{item.customer}</Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-sm font-bold text-foreground">
                          {formatCurrency(item.amount)}
                        </Text>
                        <Text className="text-xs text-muted mt-1">{item.issueDate}</Text>
                      </View>
                    </View>

                    {/* Botões de Ação */}
                    <View className="flex-row gap-2 mt-3 pt-3 border-t border-gray-300">
                      {item.status === 'draft' && (
                        <>
                          <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                            <View className="bg-reluiz-primary rounded py-2 items-center">
                              <Text className="text-white text-xs font-bold">Emitir</Text>
                            </View>
                          </Pressable>
                          <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                            <View className="border border-red-300 rounded py-2 items-center">
                              <Text className="text-red-600 text-xs font-bold">Deletar</Text>
                            </View>
                          </Pressable>
                        </>
                      )}

                      {item.status === 'issued' && (
                        <>
                          <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                            <View className="bg-blue-50 border border-blue-300 rounded py-2 items-center">
                              <Text className="text-blue-600 text-xs font-bold">📥 Baixar XML</Text>
                            </View>
                          </Pressable>
                          <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                            <View className="bg-green-50 border border-green-300 rounded py-2 items-center">
                              <Text className="text-green-600 text-xs font-bold">📧 Enviar</Text>
                            </View>
                          </Pressable>
                          <Pressable className="flex-1" style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
                            <View className="border border-red-300 rounded py-2 items-center">
                              <Text className="text-red-600 text-xs font-bold">Cancelar</Text>
                            </View>
                          </Pressable>
                        </>
                      )}
                    </View>
                  </View>
                )}
              />
            ) : (
              <View className="items-center justify-center py-12">
                <Text className="text-3xl">📄</Text>
                <Text className="text-lg font-bold text-foreground mt-2">Sem NF-e</Text>
                <Text className="text-sm text-muted text-center mt-1">
                  Nenhuma nota fiscal emitida ainda
                </Text>
              </View>
            )}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 border border-blue-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-blue-700">ℹ️ Sobre NF-e</Text>
            <Text className="text-xs text-blue-700">
              ReLuiz Business integra com SEFAZ para emitir Notas Fiscais Eletrônicas. Você precisa ter certificado digital e estar registrado na Receita Federal.
            </Text>
          </View>

          <View className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 gap-2">
            <Text className="text-xs font-bold text-yellow-700">⚠️ Requisitos</Text>
            <Text className="text-xs text-yellow-700">
              • Certificado Digital (A1 ou A3){'\n'}
              • Inscrição Estadual{'\n'}
              • CNPJ/CPF ativo na Receita Federal
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
