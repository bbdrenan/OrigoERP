import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useThemeSelectorContext } from '@/lib/theme-selector-provider';

export default function ThemeSelectorScreen() {
  const colors = useColors();
  const { currentTheme, setTheme } = useThemeSelectorContext();

  const handleThemeChange = async (theme: 'normal' | 'premium') => {
    try {
      await setTheme(theme);
      Alert.alert('Sucesso', `Tema alterado para ${theme === 'normal' ? 'Normal' : 'Premium'}`);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao alterar tema');
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground mb-2">Selecionar Tema</Text>
          <Text className="text-sm text-muted">Escolha entre versão Normal ou Premium</Text>
        </View>

        {/* Normal Theme Card */}
        <TouchableOpacity
          onPress={() => handleThemeChange('normal')}
          className={`rounded-lg p-6 mb-4 border-2 ${
            currentTheme === 'normal'
              ? 'border-primary bg-surface'
              : 'border-border bg-surface opacity-60'
          }`}
          style={{
            borderColor: currentTheme === 'normal' ? colors.primary : colors.border,
          }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-foreground">Normal</Text>
            {currentTheme === 'normal' && (
              <View className="bg-primary rounded-full w-6 h-6 items-center justify-center">
                <Text className="text-white font-bold">✓</Text>
              </View>
            )}
          </View>

          <View className="mb-4">
            <Text className="text-sm text-muted mb-3">Paleta de Cores:</Text>
            <View className="flex-row gap-2">
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#001F3F' }}
              />
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#0066CC' }}
              />
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#4A6FA5' }}
              />
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#D1DFE8' }}
              />
            </View>
          </View>

          <Text className="text-xs text-muted">
            Tema profissional com azul marinho. Perfeito para ambientes corporativos.
          </Text>
        </TouchableOpacity>

        {/* Premium Theme Card */}
        <TouchableOpacity
          onPress={() => handleThemeChange('premium')}
          className={`rounded-lg p-6 border-2 ${
            currentTheme === 'premium'
              ? 'border-primary bg-surface'
              : 'border-border bg-surface opacity-60'
          }`}
          style={{
            borderColor: currentTheme === 'premium' ? colors.primary : colors.border,
          }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-foreground">Premium</Text>
            {currentTheme === 'premium' && (
              <View className="bg-primary rounded-full w-6 h-6 items-center justify-center">
                <Text className="text-white font-bold">✓</Text>
              </View>
            )}
          </View>

          <View className="mb-4">
            <Text className="text-sm text-muted mb-3">Paleta de Cores:</Text>
            <View className="flex-row gap-2">
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#FF006E' }}
              />
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#00D9FF' }}
              />
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#7C3AED' }}
              />
              <View
                className="w-12 h-12 rounded-lg"
                style={{ backgroundColor: '#00FF00' }}
              />
            </View>
          </View>

          <Text className="text-xs text-muted">
            Tema vibrante com cores graffiti. Moderno e energético para usuários premium.
          </Text>
        </TouchableOpacity>

        {/* Info Section */}
        <View className="mt-8 p-4 bg-surface rounded-lg border border-border">
          <Text className="text-sm font-semibold text-foreground mb-2">ℹ️ Informações</Text>
          <Text className="text-xs text-muted">
            Sua preferência de tema será salva automaticamente e aplicada em todas as telas do app.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
