import { ScrollView, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useColors } from '@/hooks/use-colors';
import * as Haptics from 'expo-haptics';

interface NFe {
  id: string;
  number: string;
  status: 'draft' | 'authorized' | 'cancelled' | 'rejected';
  customer: string;
  total: number;
  issueDate: string;
  sefazProtocol?: string;
}

export default function NFeSefazScreen() {
  const router = useRouter();
  const colors = useColors();

  const [nfes, setNfes] = useState<NFe[]>([
    {
      id: '1',
      number: '000001',
      status: 'authorized',
      customer: 'Empresa XYZ',
      total: 1500.00,
      issueDate: '2026-05-05',
      sefazProtocol: '123456789',
    },
    {
      id: '2',
      number: '000002',
      status: 'draft',
      customer: 'Empresa ABC',
      total: 2500.00,
      issueDate: '2026-05-04',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer: '',
    total: '',
    items: '',
  });

  const handleEmitNFe = () => {
    if (!formData.customer || !formData.total) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    const newNFe: NFe = {
      id: String(nfes.length + 1),
      number: String(nfes.length + 1).padStart(6, '0'),
      status: 'draft',
      customer: formData.customer,
      total: parseFloat(formData.total),
      issueDate: new Date().toISOString().split('T')[0],
    };

    setNfes([...nfes, newNFe]);
    setFormData({ customer: '', total: '', items: '' });
    setShowForm(false);
    Alert.alert('Sucesso', 'NF-e criada com sucesso!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleAuthorizeNFe = (nfeId: string) => {
    setNfes(nfes.map(nfe => {
      if (nfe.id === nfeId) {
        return {
          ...nfe,
          status: 'authorized',
          sefazProtocol: `PROT${Date.now()}`,
        };
      }
      return nfe;
    }));

    Alert.alert('Sucesso', 'NF-e autorizada pela SEFAZ!');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'authorized':
        return 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700';
      case 'draft':
        return 'bg-yellow-50 dark:bg-yellow-900 border-yellow-200 dark:border-yellow-700';
      case 'cancelled':
        return 'bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700';
      case 'rejected':
        return 'bg-orange-50 dark:bg-orange-900 border-orange-200 dark:border-orange-700';
      default:
        return 'bg-surface border-border';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'authorized':
        return '✓ Autorizada';
      case 'draft':
        return '✎ Rascunho';
      case 'cancelled':
        return '✕ Cancelada';
      case 'rejected':
        return '✗ Rejeitada';
      default:
        return status;
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">NF-e / SEFAZ</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {/* Botão Emitir NF-e */}
          <Pressable
            onPress={() => setShowForm(!showForm)}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className="bg-primary rounded-lg py-3"
          >
            <Text className="text-white font-semibold text-center">+ Emitir Nova NF-e</Text>
          </Pressable>

          {/* Formulário */}
          {showForm && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-3">
              <Text className="font-bold text-foreground">Dados da NF-e</Text>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Cliente</Text>
                <TextInput
                  placeholder="Nome do cliente"
                  value={formData.customer}
                  onChangeText={(text) => setFormData({ ...formData, customer: text })}
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Valor Total</Text>
                <TextInput
                  placeholder="0.00"
                  value={formData.total}
                  onChangeText={(text) => setFormData({ ...formData, total: text })}
                  keyboardType="decimal-pad"
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Descrição dos Itens</Text>
                <TextInput
                  placeholder="Descreva os itens..."
                  value={formData.items}
                  onChangeText={(text) => setFormData({ ...formData, items: text })}
                  multiline
                  numberOfLines={3}
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <Pressable
                onPress={handleEmitNFe}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg py-3 mt-2"
              >
                <Text className="text-white font-semibold text-center">Criar NF-e</Text>
              </Pressable>
            </View>
          )}

          {/* Lista de NF-es */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Notas Fiscais Eletrônicas</Text>
            {nfes.map(nfe => (
              <View key={nfe.id} className={`border rounded-lg p-4 ${getStatusColor(nfe.status)}`}>
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1">
                    <Text className="font-bold text-foreground">NF-e #{nfe.number}</Text>
                    <Text className="text-sm text-muted mt-1">{nfe.customer}</Text>
                  </View>
                  <View className="bg-primary rounded px-3 py-1">
                    <Text className="text-white text-xs font-semibold">{getStatusLabel(nfe.status)}</Text>
                  </View>
                </View>

                <View className="gap-2 my-3 pb-3 border-b border-current border-opacity-20">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Valor:</Text>
                    <Text className="text-sm font-semibold text-foreground">R$ {nfe.total.toFixed(2)}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Data:</Text>
                    <Text className="text-sm text-foreground">{nfe.issueDate}</Text>
                  </View>
                  {nfe.sefazProtocol && (
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-muted">Protocolo:</Text>
                      <Text className="text-sm font-mono text-foreground">{nfe.sefazProtocol}</Text>
                    </View>
                  )}
                </View>

                {nfe.status === 'draft' && (
                  <Pressable
                    onPress={() => handleAuthorizeNFe(nfe.id)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="bg-primary rounded py-2"
                  >
                    <Text className="text-white font-semibold text-center text-sm">Autorizar na SEFAZ</Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>

          {/* Informações */}
          <View className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <Text className="font-bold text-blue-900 dark:text-blue-100 mb-2">ℹ️ Sobre NF-e</Text>
            <Text className="text-sm text-blue-800 dark:text-blue-200">
              A Nota Fiscal Eletrônica (NF-e) é um documento de existência apenas digital, emitido e armazenado eletronicamente, com a mesma validade jurídica de um documento em papel.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
