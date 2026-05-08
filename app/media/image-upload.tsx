/**
 * Tela de Upload de Imagens
 * Permite fazer upload de fotos para DigitalOcean Spaces
 */

import { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useImageUpload } from '@/hooks/use-image-upload';
import { useColors } from '@/hooks/use-colors';

export default function ImageUploadScreen() {
  const colors = useColors();
  const { isLoading, error, progress, pickAndUploadImage, captureAndUploadPhoto } = useImageUpload();
  const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; fileName: string }>>([]);

  const handlePickImage = async () => {
    const result = await pickAndUploadImage('uploads/');
    if (result) {
      setUploadedImages([...uploadedImages, { url: result.url, fileName: result.fileName }]);
    }
  };

  const handleCapturePhoto = async () => {
    const result = await captureAndUploadPhoto('uploads/');
    if (result) {
      setUploadedImages([...uploadedImages, { url: result.url, fileName: result.fileName }]);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Upload de Imagens</Text>
            <Text className="text-sm text-muted">
              Faça upload de fotos para o DigitalOcean Spaces
            </Text>
          </View>

          {/* Botões de Ação */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={handlePickImage}
              disabled={isLoading}
              className="bg-primary rounded-lg p-4 active:opacity-80"
            >
              <Text className="text-center text-white font-semibold">
                {isLoading ? 'Enviando...' : '📸 Selecionar da Galeria'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCapturePhoto}
              disabled={isLoading}
              className="bg-secondary rounded-lg p-4 active:opacity-80"
            >
              <Text className="text-center text-white font-semibold">
                {isLoading ? 'Capturando...' : '📷 Tirar Foto'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Progresso */}
          {progress && (
            <View className="bg-surface rounded-lg p-4 gap-2">
              <View className="h-2 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full bg-primary"
                  style={{ width: `${progress.percentage}%` }}
                />
              </View>
              <Text className="text-sm text-muted text-center">
                {progress.percentage}% enviado
              </Text>
            </View>
          )}

          {/* Erro */}
          {error && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error font-semibold">❌ Erro</Text>
              <Text className="text-error text-sm mt-1">{error}</Text>
            </View>
          )}

          {/* Imagens Enviadas */}
          {uploadedImages.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-semibold text-foreground">
                Imagens Enviadas ({uploadedImages.length})
              </Text>

              <View className="gap-2">
                {uploadedImages.map((image, index) => (
                  <View key={index} className="bg-surface rounded-lg overflow-hidden">
                    <Image
                      source={{ uri: image.url }}
                      className="w-full h-48 bg-border"
                    />
                    <View className="p-3 gap-1">
                      <Text className="text-sm font-semibold text-foreground truncate">
                        {image.fileName}
                      </Text>
                      <Text className="text-xs text-muted truncate">
                        {image.url}
                      </Text>
                      <TouchableOpacity className="mt-2 p-2 bg-error/10 rounded">
                        <Text className="text-error text-xs font-semibold text-center">
                          Copiar URL
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Info */}
          <View className="bg-primary/10 border border-primary rounded-lg p-4">
            <Text className="text-primary font-semibold">ℹ️ Informações</Text>
            <Text className="text-primary text-sm mt-2">
              • Imagens são salvas no DigitalOcean Spaces{'\n'}
              • Máximo 10MB por arquivo{'\n'}
              • Formatos: JPG, PNG, WebP{'\n'}
              • URLs públicas e permanentes
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
