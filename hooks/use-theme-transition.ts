import { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useThemeSelectorContext } from '@/lib/theme-selector-provider';

export function useThemeTransition() {
  const { currentTheme } = useThemeSelectorContext();
  const opacity = useSharedValue(1);

  useEffect(() => {
    // Fade out
    opacity.value = withTiming(0, {
      duration: 150,
      easing: Easing.inOut(Easing.ease),
    });

    // Fade in after theme change
    const timer = setTimeout(() => {
      opacity.value = withTiming(1, {
        duration: 150,
        easing: Easing.inOut(Easing.ease),
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [currentTheme, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return {
    animatedStyle,
    opacity,
  };
}
