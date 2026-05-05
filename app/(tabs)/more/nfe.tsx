import { ScrollView, View, Text, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { BackButton } from '@/components/back-button';

export default function NfeScreen() {
  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-reluiz-primary px-6 py-6 flex-row items-center gap-4">
          <BackButton fallbackRoute="/(tabs)/more" />
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">NF-e</Text>
            <Text className="text-blue-100 text-sm mt-1">
              Emissão de Notas Fiscais Eletrônicas
            </Text>
          </View>
        </View>

        <View className="flex-1 px-4 py-6 gap-6">
          <View className="bg-yellow-50 rounded-lg p-6 border border-yellow-300 items-center gap-4">
            <Text className="text-4xl">📄</Text>
            <View className="items-center gap-2">
              <Text className="text-lg font-bold text-foreground">
                Recurso em Desenvolvimento
              </Text>
              <Text className="text-sm text-muted text-center">
                A integração com NF-e estará disponível em breve
              </Text>
            </View>
          </View>

          <View className="gap-4">
            <Text className="text-lg font-bold text-foreground">
              O que será incluído
            </Text>

            {[
              { title: 'Emissão de NF-e', desc: 'Gere notas fiscais eletrônicas' },
              { title: 'Integração com SEFAZ', desc: 'Comunicação automática com a Secretaria de Fazenda' },
              { title: 'Histórico de NF-e', desc: 'Consulte todas as notas emitidas' },
              { title: 'Suporte Fiscal', desc: 'Conformidade com legislação fiscal' },
            ].map((item, idx) => (
              <View key={idx} className="flex-row items-center gap-3 bg-surface border border-border rounded-lg p-3">
                <Text className="text-2xl">📋</Text>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">
                    {item.title}
                  </Text>
                  <Text className="text-xs text-muted mt-1">
                    {item.desc}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <Text className="text-sm font-semibold text-foreground mb-2">
              💡 Dica
            </Text>
            <Text className="text-xs text-foreground leading-relaxed">
              Enquanto aguarda a integração com NF-e, você pode usar plataformas externas para emissão de notas fiscais.
            </Text>
          </View>

          <View className="h-6" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
