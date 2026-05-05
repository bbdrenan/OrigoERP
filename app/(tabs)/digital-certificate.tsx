import { ScrollView, Text, View, Pressable, TextInput } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useDigitalCertificate } from '@/hooks/use-digital-certificate';
import { useState, useEffect } from 'react';
import * as Haptics from 'expo-haptics';

export default function DigitalCertificateScreen() {
  const router = useRouter();
  const colors = useColors();
  const { certificate, loading, uploadCertificate, loadCertificate, deleteCertificate, checkCertificateStatus } = useDigitalCertificate();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    cnpj: '',
    companyName: '',
    certificateType: 'A1' as const,
    issuer: 'AC Raiz',
    validFrom: '',
    validUntil: '',
    thumbprint: '',
    serialNumber: '',
  });
  const [status, setStatus] = useState<any>(null);

  useEffect(() => {
    loadCertificate();
  }, []);

  useEffect(() => {
    if (certificate) {
      checkCertificateStatus().then(setStatus);
    }
  }, [certificate]);

  const handleUpload = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await uploadCertificate(formData);
    if (result.success) {
      setShowForm(false);
      setFormData({
        cnpj: '',
        companyName: '',
        certificateType: 'A1',
        issuer: 'AC Raiz',
        validFrom: '',
        validUntil: '',
        thumbprint: '',
        serialNumber: '',
      });
      loadCertificate();
    }
  };

  const handleDelete = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await deleteCertificate();
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-4 flex-row items-center gap-3">
          <BackButton fallbackRoute="/(tabs)/more" />
          <Text className="text-white text-2xl font-bold flex-1">Certificado Digital</Text>
        </View>

        {/* Conteúdo */}
        <View className="flex-1 px-4 py-6 gap-6">
          {certificate ? (
            <>
              {/* Card do Certificado */}
              <View className={`border rounded-lg p-6 ${
                status?.status === 'expired'
                  ? 'bg-red-50 dark:bg-red-900 border-red-300 dark:border-red-700'
                  : status?.status === 'expiring_soon'
                  ? 'bg-yellow-50 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700'
                  : 'bg-green-50 dark:bg-green-900 border-green-300 dark:border-green-700'
              }`}>
                <View className="flex-row justify-between items-start mb-4">
                  <View className="flex-1">
                    <Text className="text-lg font-bold text-foreground">{certificate.companyName}</Text>
                    <Text className="text-sm text-muted mt-1">CNPJ: {certificate.cnpj}</Text>
                  </View>
                  <Text className={`text-xs font-bold px-3 py-1 rounded ${
                    status?.status === 'expired'
                      ? 'bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200'
                      : status?.status === 'expiring_soon'
                      ? 'bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200'
                      : 'bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200'
                  }`}>
                    {status?.status === 'expired' ? 'EXPIRADO' : status?.status === 'expiring_soon' ? 'EXPIRANDO' : 'VÁLIDO'}
                  </Text>
                </View>

                <View className="gap-3 mb-4">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Tipo</Text>
                    <Text className="text-sm font-bold text-foreground">{certificate.certificateType}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Emissor</Text>
                    <Text className="text-sm font-bold text-foreground">{certificate.issuer}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Válido de</Text>
                    <Text className="text-sm font-bold text-foreground">
                      {certificate.validFrom.toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Válido até</Text>
                    <Text className="text-sm font-bold text-foreground">
                      {certificate.validUntil.toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                  {status && (
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-muted">Dias restantes</Text>
                      <Text className={`text-sm font-bold ${
                        status.daysUntilExpiry <= 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {status.daysUntilExpiry} dias
                      </Text>
                    </View>
                  )}
                </View>

                <View className="flex-row gap-2">
                  <Pressable
                    onPress={() => setShowForm(true)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 bg-blue-500 rounded-lg py-2"
                  >
                    <Text className="text-white font-semibold text-center text-sm">Renovar</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleDelete}
                    style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                    className="flex-1 bg-red-500 rounded-lg py-2"
                  >
                    <Text className="text-white font-semibold text-center text-sm">Deletar</Text>
                  </Pressable>
                </View>
              </View>

              {/* Informações */}
              <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                <Text className="font-bold text-foreground text-sm">ℹ️ Informações</Text>
                <Text className="text-xs text-muted leading-relaxed">
                  Seu certificado digital A1 está seguro no armazenamento local do dispositivo. Será usado para assinar digitalmente documentos fiscais.
                </Text>
              </View>
            </>
          ) : (
            <>
              {/* Sem Certificado */}
              <View className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-300 dark:border-yellow-700 rounded-lg p-6 gap-3">
                <Text className="text-lg font-bold text-yellow-900 dark:text-yellow-100">⚠️ Nenhum Certificado</Text>
                <Text className="text-sm text-yellow-800 dark:text-yellow-200">
                  Você precisa de um certificado digital A1 para emitir notas fiscais eletrônicas.
                </Text>
              </View>

              {/* Instruções */}
              <View className="gap-4">
                <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                  <Text className="font-bold text-foreground text-sm">1️⃣ Como Obter</Text>
                  <Text className="text-xs text-muted">
                    • Acesse uma Autoridade Certificadora (AC) como Serasa, Certisign ou Comodo{'\n'}
                    • Solicite um certificado A1 (arquivo .pfx){'\n'}
                    • Pague a taxa (R$ 200-300){'\n'}
                    • Receba o arquivo por email
                  </Text>
                </View>

                <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                  <Text className="font-bold text-foreground text-sm">2️⃣ Como Registrar</Text>
                  <Text className="text-xs text-muted">
                    • Clique em "Adicionar Certificado"{'\n'}
                    • Preencha os dados do seu certificado{'\n'}
                    • Cole o thumbprint e número de série{'\n'}
                    • Clique em "Registrar"
                  </Text>
                </View>

                <View className="bg-surface border border-border rounded-lg p-4 gap-2">
                  <Text className="font-bold text-foreground text-sm">3️⃣ Pronto!</Text>
                  <Text className="text-xs text-muted">
                    Seu certificado será usado para assinar automaticamente as notas fiscais que você emitir.
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => setShowForm(true)}
                style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                className="bg-primary rounded-lg py-3"
              >
                <Text className="text-white font-semibold text-center">+ Adicionar Certificado</Text>
              </Pressable>
            </>
          )}

          {/* Formulário */}
          {showForm && (
            <View className="bg-surface border border-border rounded-lg p-4 gap-4">
              <Text className="font-bold text-foreground text-lg">Registrar Certificado</Text>

              <View>
                <Text className="text-sm font-bold text-foreground mb-1">CNPJ</Text>
                <TextInput
                  placeholder="00.000.000/0000-00"
                  value={formData.cnpj}
                  onChangeText={(text) => setFormData({ ...formData, cnpj: text })}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View>
                <Text className="text-sm font-bold text-foreground mb-1">Razão Social</Text>
                <TextInput
                  placeholder="Nome da empresa"
                  value={formData.companyName}
                  onChangeText={(text) => setFormData({ ...formData, companyName: text })}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View>
                <Text className="text-sm font-bold text-foreground mb-1">Válido de</Text>
                <TextInput
                  placeholder="YYYY-MM-DD"
                  value={formData.validFrom}
                  onChangeText={(text) => setFormData({ ...formData, validFrom: text })}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View>
                <Text className="text-sm font-bold text-foreground mb-1">Válido até</Text>
                <TextInput
                  placeholder="YYYY-MM-DD"
                  value={formData.validUntil}
                  onChangeText={(text) => setFormData({ ...formData, validUntil: text })}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View>
                <Text className="text-sm font-bold text-foreground mb-1">Thumbprint</Text>
                <TextInput
                  placeholder="SHA-1 thumbprint"
                  value={formData.thumbprint}
                  onChangeText={(text) => setFormData({ ...formData, thumbprint: text })}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                  multiline
                />
              </View>

              <View>
                <Text className="text-sm font-bold text-foreground mb-1">Número de Série</Text>
                <TextInput
                  placeholder="Serial number"
                  value={formData.serialNumber}
                  onChangeText={(text) => setFormData({ ...formData, serialNumber: text })}
                  className="border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholderTextColor="#999"
                />
              </View>

              <View className="flex-row gap-2">
                <Pressable
                  onPress={() => setShowForm(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-gray-500 rounded-lg py-2"
                >
                  <Text className="text-white font-semibold text-center">Cancelar</Text>
                </Pressable>
                <Pressable
                  onPress={handleUpload}
                  disabled={loading}
                  style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
                  className="flex-1 bg-primary rounded-lg py-2"
                >
                  <Text className="text-white font-semibold text-center">
                    {loading ? 'Registrando...' : 'Registrar'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
