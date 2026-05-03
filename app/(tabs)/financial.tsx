import { View, Text } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';

export default function FinancialScreen() {
  return (
    <ScreenContainer className="items-center justify-center">
      <Text className="text-2xl font-bold text-foreground">Financeiro</Text>
      <Text className="text-muted mt-2">Em desenvolvimento...</Text>
    </ScreenContainer>
  );
}
