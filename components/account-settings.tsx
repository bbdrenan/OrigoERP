import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useCompliance } from '@/hooks/use-compliance';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export interface AccountSettingsProps {
  onDataExported?: () => void;
  onAccountDeleted?: () => void;
}

export function AccountSettings({
  onDataExported,
  onAccountDeleted,
}: AccountSettingsProps) {
  const colors = useColors();
  const { exportPersonalData, requestAccountDeletion, revokeConsent } = useCompliance();
  const [loading, setLoading] = useState(false);

  const handleExportData = async () => {
    Alert.alert(
      'Exportar Dados',
      'Voce esta prestes a exportar todos os seus dados pessoais. Isso pode levar alguns momentos.',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Exportar',
          onPress: async () => {
            setLoading(true);
            try {
              const data = await exportPersonalData();
              if (data) {
                Alert.alert('Sucesso', 'Seus dados foram exportados com sucesso!');
                onDataExported?.();
              } else {
                Alert.alert('Erro', 'Falha ao exportar dados.');
              }
            } catch (error) {
              Alert.alert('Erro', 'Ocorreu um erro ao exportar seus dados.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = async () => {
    Alert.alert(
      'Excluir Conta',
      'Tem certeza que deseja excluir sua conta? Esta acao e irreversivel. Todos os seus dados serao permanentemente removidos.',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Excluir',
          onPress: async () => {
            setLoading(true);
            try {
              const success = await requestAccountDeletion('Solicitacao do usuario');
              if (success) {
                Alert.alert(
                  'Solicitacao Enviada',
                  'Sua solicitacao de exclusao foi registrada. Entraremos em contato em breve.'
                );
                onAccountDeleted?.();
              } else {
                Alert.alert('Erro', 'Falha ao solicitar exclusao de conta.');
              }
            } catch (error) {
              Alert.alert('Erro', 'Ocorreu um erro ao solicitar exclusao.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleRevokeConsent = async () => {
    Alert.alert(
      'Revogar Consentimento',
      'Voce esta prestes a revogar seu consentimento para o processamento de dados. Isso pode afetar sua experiencia no app.',
      [
        { text: 'Cancelar', onPress: () => {} },
        {
          text: 'Revogar',
          onPress: async () => {
            setLoading(true);
            try {
              const success = await revokeConsent();
              if (success) {
                Alert.alert('Sucesso', 'Seu consentimento foi revogado.');
              } else {
                Alert.alert('Erro', 'Falha ao revogar consentimento.');
              }
            } catch (error) {
              Alert.alert('Erro', 'Ocorreu um erro ao revogar consentimento.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View className="gap-4">
      <Text className="text-lg font-bold text-foreground">Privacidade e Dados</Text>

      {/* Exportar Dados */}
      <TouchableOpacity
        onPress={handleExportData}
        disabled={loading}
        className={cn(
          'p-4 rounded-lg border border-border bg-surface flex-row items-center justify-between',
          loading && 'opacity-50'
        )}
      >
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">Exportar Meus Dados</Text>
          <Text className="text-sm text-muted mt-1">
            Baixar uma copia de todos os seus dados pessoais (GDPR/LGPD)
          </Text>
        </View>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text className="text-xl">→</Text>
        )}
      </TouchableOpacity>

      {/* Revogar Consentimento */}
      <TouchableOpacity
        onPress={handleRevokeConsent}
        disabled={loading}
        className={cn(
          'p-4 rounded-lg border border-warning bg-warning/10 flex-row items-center justify-between',
          loading && 'opacity-50'
        )}
      >
        <View className="flex-1">
          <Text className="text-base font-semibold text-warning">Revogar Consentimento</Text>
          <Text className="text-sm text-muted mt-1">
            Revogar seu consentimento para processamento de dados
          </Text>
        </View>
        {loading ? (
          <ActivityIndicator color={colors.warning} />
        ) : (
          <Text className="text-xl text-warning">→</Text>
        )}
      </TouchableOpacity>

      {/* Excluir Conta */}
      <TouchableOpacity
        onPress={handleDeleteAccount}
        disabled={loading}
        className={cn(
          'p-4 rounded-lg border border-error bg-error/10 flex-row items-center justify-between',
          loading && 'opacity-50'
        )}
      >
        <View className="flex-1">
          <Text className="text-base font-semibold text-error">Excluir Minha Conta</Text>
          <Text className="text-sm text-muted mt-1">
            Solicitar exclusao permanente de sua conta e dados (GDPR/LGPD)
          </Text>
        </View>
        {loading ? (
          <ActivityIndicator color={colors.error} />
        ) : (
          <Text className="text-xl text-error">→</Text>
        )}
      </TouchableOpacity>

      {/* Informacao */}
      <View className="bg-blue-500/10 border border-blue-500 rounded-lg p-3">
        <Text className="text-xs text-blue-600 font-semibold mb-1">Informacao de Privacidade</Text>
        <Text className="text-xs text-muted leading-relaxed">
          Seus dados sao protegidos em conformidade com LGPD e GDPR. Voce tem direitos sobre seus dados pessoais, incluindo acesso, correcao e exclusao.
        </Text>
      </View>
    </View>
  );
}
