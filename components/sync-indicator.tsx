import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useColors } from '@/hooks/use-colors';

export enum SyncStatus {
  IDLE = 'idle',
  SYNCING = 'syncing',
  SUCCESS = 'success',
  ERROR = 'error',
}

interface SyncIndicatorProps {
  status: SyncStatus;
  message?: string;
  itemsPending?: number;
}

export function SyncIndicator({ status, message, itemsPending = 0 }: SyncIndicatorProps) {
  const colors = useColors();
  const [spinValue] = useState(new Animated.Value(0));

  useEffect(() => {
    if (status === SyncStatus.SYNCING) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinValue.setValue(0);
    }
  }, [status]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const getStatusColor = () => {
    switch (status) {
      case SyncStatus.SUCCESS:
        return colors.success;
      case SyncStatus.ERROR:
        return colors.error;
      case SyncStatus.SYNCING:
        return colors.primary;
      case SyncStatus.IDLE:
      default:
        return colors.muted;
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case SyncStatus.SUCCESS:
        return '✓';
      case SyncStatus.ERROR:
        return '✕';
      case SyncStatus.SYNCING:
        return '⟳';
      case SyncStatus.IDLE:
      default:
        return '−';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case SyncStatus.SUCCESS:
        return 'Sincronizado';
      case SyncStatus.ERROR:
        return 'Erro de sincronização';
      case SyncStatus.SYNCING:
        return `Sincronizando${itemsPending > 0 ? ` (${itemsPending} itens)` : ''}`;
      case SyncStatus.IDLE:
      default:
        return 'Aguardando';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <Animated.View
        style={[
          styles.icon,
          {
            transform: status === SyncStatus.SYNCING ? [{ rotate: spin }] : [],
          },
        ]}
      >
        <Text style={[styles.iconText, { color: getStatusColor() }]}>
          {getStatusIcon()}
        </Text>
      </Animated.View>

      <View style={styles.content}>
        <Text style={[styles.status, { color: colors.foreground }]}>
          {getStatusText()}
        </Text>
        {message && (
          <Text style={[styles.message, { color: colors.muted }]}>
            {message}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  icon: {
    marginRight: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  status: {
    fontSize: 14,
    fontWeight: '500',
  },
  message: {
    fontSize: 12,
    marginTop: 2,
  },
});
