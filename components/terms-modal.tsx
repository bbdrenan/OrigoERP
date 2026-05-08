import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Switch } from 'react-native';
import { useCompliance } from '@/hooks/use-compliance';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export interface TermsModalProps {
  visible: boolean;
  onAccept: () => void;
  onDecline?: () => void;
}

export function TermsModal({
  visible,
  onAccept,
  onDecline,
}: TermsModalProps) {
  const colors = useColors();
  const { acceptAll } = useCompliance();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [dataAccepted, setDataAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const allAccepted = termsAccepted && privacyAccepted && dataAccepted;

  const handleAccept = async () => {
    setLoading(true);
    try {
      await acceptAll();
      onAccept();
    } catch (error) {
      console.error('Erro ao aceitar termos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50">
        <View className="flex-1 mt-auto bg-background rounded-t-3xl" style={{ maxHeight: '95%' }}>
          {/* Header */}
          <View className="p-4 border-b border-border">
            <Text className="text-xl font-bold text-foreground">Termos e Condicoes</Text>
            <Text className="text-sm text-muted mt-1">Leia e aceite para continuar</Text>
          </View>

          {/* Content */}
          <ScrollView className="flex-1 p-4" contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Termos de Servico */}
            <View className="gap-3 mb-6">
              <Text className="text-base font-semibold text-foreground">Termos de Servico</Text>
              <Text className="text-sm text-muted leading-relaxed">
                Ao usar o Origo, voce concorda em cumprir estes termos. O Origo e fornecido no estado em que se encontra, sem garantias. Nao somos responsaveis por perdas de dados ou danos indiretos. Voce e responsavel por manter a confidencialidade de sua senha. Nao pode usar o Origo para atividades ilegais ou prejudiciais.
              </Text>

              <View className="flex-row items-center gap-3 mt-3">
                <Switch
                  value={termsAccepted}
                  onValueChange={setTermsAccepted}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
                <Text className="flex-1 text-sm text-foreground">
                  Aceito os Termos de Servico
                </Text>
              </View>
            </View>

            {/* Politica de Privacidade */}
            <View className="gap-3 mb-6">
              <Text className="text-base font-semibold text-foreground">Politica de Privacidade</Text>
              <Text className="text-sm text-muted leading-relaxed">
                Coletamos dados pessoais como nome, email e informacoes de negocio para fornecer o servico. Seus dados sao armazenados com seguranca e nao sao compartilhados com terceiros sem consentimento. Voce tem o direito de acessar, corrigir ou excluir seus dados. Usamos cookies para melhorar sua experiencia.
              </Text>

              <View className="flex-row items-center gap-3 mt-3">
                <Switch
                  value={privacyAccepted}
                  onValueChange={setPrivacyAccepted}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
                <Text className="flex-1 text-sm text-foreground">
                  Aceito a Politica de Privacidade
                </Text>
              </View>
            </View>

            {/* Processamento de Dados */}
            <View className="gap-3">
              <Text className="text-base font-semibold text-foreground">Processamento de Dados</Text>
              <Text className="text-sm text-muted leading-relaxed">
                Seus dados sao processados em conformidade com a LGPD (Lei Geral de Protecao de Dados) e GDPR. Usamos encriptacao para proteger suas informacoes. Voce pode solicitar a exclusao de sua conta a qualquer momento. Manteremos seus dados apenas pelo tempo necessario.
              </Text>

              <View className="flex-row items-center gap-3 mt-3">
                <Switch
                  value={dataAccepted}
                  onValueChange={setDataAccepted}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
                <Text className="flex-1 text-sm text-foreground">
                  Aceito o Processamento de Dados
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View className="flex-row gap-3 p-4 border-t border-border">
            <TouchableOpacity
              onPress={onDecline}
              disabled={loading}
              className={cn(
                'flex-1 py-3 rounded-lg border border-border items-center justify-center',
                loading && 'opacity-50'
              )}
            >
              <Text className="text-base font-semibold text-foreground">
                Recusar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleAccept}
              disabled={!allAccepted || loading}
              className={cn(
                'flex-1 py-3 rounded-lg bg-primary items-center justify-center',
                (!allAccepted || loading) && 'opacity-50'
              )}
            >
              <Text className="text-base font-semibold text-white">
                Aceitar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
