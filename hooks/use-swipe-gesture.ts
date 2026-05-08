import { useRef } from 'react';
import { GestureResponderEvent } from 'react-native';

interface SwipeGestureConfig {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number; // Distância mínima para detectar swipe (padrão: 50)
}

/**
 * Hook para detectar gestos de swipe horizontal
 * Útil para navegação entre telas
 */
export function useSwipeGesture({
  onSwipeLeft,
  onSwipeRight,
  threshold = 50,
}: SwipeGestureConfig) {
  const startX = useRef(0);
  const startY = useRef(0);

  const handleTouchStart = (e: GestureResponderEvent) => {
    startX.current = e.nativeEvent.pageX;
    startY.current = e.nativeEvent.pageY;
  };

  const handleTouchEnd = (e: GestureResponderEvent) => {
    const endX = e.nativeEvent.pageX;
    const endY = e.nativeEvent.pageY;

    const deltaX = endX - startX.current;
    const deltaY = endY - startY.current;

    // Verificar se é mais horizontal que vertical (para evitar conflitos com scroll)
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > threshold && onSwipeRight) {
        onSwipeRight();
      } else if (deltaX < -threshold && onSwipeLeft) {
        onSwipeLeft();
      }
    }
  };

  return {
    onTouchStart: handleTouchStart,
    onTouchEnd: handleTouchEnd,
  };
}
