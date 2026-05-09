import { Pressable, View, Text, Alert } from 'react-native';
import { useBreakEvenPdfExport } from '@/hooks/use-breakeven-pdf-export';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export function BreakEvenExportPdfButton() {
  const { generatePdfContent } = useBreakEvenPdfExport();

  const handleExportPdf = async () => {
    try {
      const content = generatePdfContent();
      const filename = `relatorio-pe-${new Date().toISOString().split('T')[0]}.txt`;
      const filepath = `${FileSystem.documentDirectory}${filename}`;

      // Escrever arquivo
      await FileSystem.writeAsStringAsync(filepath, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Compartilhar arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filepath, {
          mimeType: 'text/plain',
          dialogTitle: 'Compartilhar Relatório de PE',
        });
      } else {
        Alert.alert('Sucesso', 'Relatório salvo em Documentos');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar o relatório');
      console.error(error);
    }
  };

  return (
    <Pressable
      onPress={handleExportPdf}
      style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
    >
      <View className="bg-green-600 rounded-lg p-4 items-center flex-row justify-center gap-2">
        <Text className="text-white text-lg">📄</Text>
        <Text className="text-white font-semibold">Exportar Relatório em PDF</Text>
      </View>
    </Pressable>
  );
}
