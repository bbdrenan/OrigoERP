import { useRef, useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';

/**
 * Hook para animações corporativas e transições suaves
 */

// Animação de Fade In
export function useFadeIn(delay = 0) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return animatedStyle;
}

// Animação de Slide In
export function useSlideIn(direction: 'left' | 'right' | 'up' | 'down' = 'up') {
  const translateX = useSharedValue(direction === 'left' ? -100 : direction === 'right' ? 100 : 0);
  const translateY = useSharedValue(direction === 'up' ? 100 : direction === 'down' ? -100 : 0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateX.value = withTiming(0, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    translateY.value = withTiming(0, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    opacity.value = withTiming(1, {
      duration: 400,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));

  return animatedStyle;
}

// Animação de Scale
export function useScale(initialScale = 0.8) {
  const scale = useSharedValue(initialScale);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, {
      damping: 10,
      mass: 1,
      stiffness: 100,
    });
    opacity.value = withTiming(1, {
      duration: 300,
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return animatedStyle;
}

// Animação de Pulse (para alertas)
export function usePulse() {
  const scale = useSharedValue(1);

  useEffect(() => {
    const pulse = () => {
      scale.value = withTiming(1.05, {
        duration: 500,
        easing: Easing.inOut(Easing.ease),
      });
      setTimeout(() => {
        scale.value = withTiming(1, {
          duration: 500,
          easing: Easing.inOut(Easing.ease),
        });
      }, 500);
    };

    const interval = setInterval(pulse, 1000);
    return () => clearInterval(interval);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return animatedStyle;
}

// Animação de Bounce (para botões)
export function useBounce() {
  const scale = useSharedValue(1);

  const animatePress = () => {
    scale.value = withSpring(0.95, {
      damping: 8,
      mass: 0.8,
      stiffness: 200,
    });
  };

  const animateRelease = () => {
    scale.value = withSpring(1, {
      damping: 8,
      mass: 0.8,
      stiffness: 200,
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { animatedStyle, animatePress, animateRelease };
}

// Animação de Rotate (para loading)
export function useRotate() {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withTiming(360, {
      duration: 2000,
      easing: Easing.linear,
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return animatedStyle;
}

// Animação de Parallax (para scroll)
export function useParallax(scrollY: any, factor = 0.5) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, 300],
          [0, 300 * factor],
          Extrapolate.CLAMP
        ),
      },
    ],
  }));

  return animatedStyle;
}

// Animação de Shake (para erros)
export function useShake() {
  const translateX = useSharedValue(0);

  const shake = () => {
    translateX.value = withTiming(-10, { duration: 50 });
    setTimeout(() => {
      translateX.value = withTiming(10, { duration: 50 });
    }, 50);
    setTimeout(() => {
      translateX.value = withTiming(-10, { duration: 50 });
    }, 100);
    setTimeout(() => {
      translateX.value = withTiming(0, { duration: 50 });
    }, 150);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return { animatedStyle, shake };
}
