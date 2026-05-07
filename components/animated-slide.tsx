import React, { useEffect } from 'react';
import { View, ViewProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';

interface AnimatedSlideProps extends ViewProps {
  children: React.ReactNode;
  isActive: boolean;
  direction?: 'left' | 'right';
  duration?: number;
}

/**
 * Componente que anima a transição de slide entre telas
 * Usa react-native-reanimated para animações suaves
 */
export function AnimatedSlide({
  children,
  isActive,
  direction = 'right',
  duration = 400,
  ...props
}: AnimatedSlideProps) {
  const opacity = useSharedValue(isActive ? 1 : 0);
  const translateX = useSharedValue(isActive ? 0 : direction === 'right' ? 100 : -100);

  useEffect(() => {
    opacity.value = withTiming(isActive ? 1 : 0, {
      duration,
      easing: Easing.out(Easing.cubic),
    });

    translateX.value = withTiming(isActive ? 0 : direction === 'right' ? 100 : -100, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [isActive, direction, duration, opacity, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, { flex: 1 }]} {...props}>
      {children}
    </Animated.View>
  );
}

/**
 * Componente que anima fade-in de elementos
 */
export function AnimatedFadeIn({
  children,
  delay = 0,
  duration = 500,
  ...props
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
} & ViewProps) {
  return (
    <Animated.View
      entering={FadeIn.delay(delay).duration(duration)}
      {...props}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Componente que anima escala de elementos
 */
export function AnimatedScale({
  children,
  isActive,
  duration = 300,
  ...props
}: {
  children: React.ReactNode;
  isActive: boolean;
  duration?: number;
} & ViewProps) {
  const scale = useSharedValue(isActive ? 1 : 0.8);

  useEffect(() => {
    scale.value = withTiming(isActive ? 1 : 0.8, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [isActive, duration, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle} {...props}>
      {children}
    </Animated.View>
  );
}

/**
 * Componente que anima progresso de uma barra
 */
export function AnimatedProgressBar({
  progress,
  duration = 300,
  ...props
}: {
  progress: number; // 0 a 1
  duration?: number;
} & ViewProps) {
  const width = useSharedValue(progress);

  useEffect(() => {
    width.value = withTiming(progress, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress, duration, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View
      {...props}
      className="h-1 rounded-full bg-gray-200 overflow-hidden"
    >
      <Animated.View
        style={animatedStyle}
        className="h-full bg-blue-500 rounded-full"
      />
    </View>
  );
}
