import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';

interface BackButtonProps {
  onPress?: () => void;
  fallbackRoute?: string;
}

export function BackButton({ onPress, fallbackRoute }: BackButtonProps) {
  const router = useRouter();
  const colors = useColors();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (fallbackRoute) {
      router.push(fallbackRoute as any);
    } else {
      router.back();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
      className="w-10 h-10 items-center justify-center rounded-lg bg-surface border border-border"
    >
      <IconSymbol size={24} name="chevron.left" color={colors.foreground} />
    </Pressable>
  );
}
