/**
 * Performance Service
 * Tracks and reports sync performance metrics
 */

export interface PerformanceMetric {
  timestamp: number;
  operationType: 'sync' | 'backup' | 'conflict-resolution';
  duration: number; // milliseconds
  itemsProcessed: number;
  itemsFailed: number;
  success: boolean;
  error?: string;
}

export interface PerformanceReport {
  period: 'hourly' | 'daily' | 'weekly';
  startTime: number;
  endTime: number;
  metrics: {
    totalOperations: number;
    successfulOperations: number;
    failedOperations: number;
    avgDuration: number;
    maxDuration: number;
    minDuration: number;
    totalItemsProcessed: number;
    totalItemsFailed: number;
    successRate: number;
  };
  byType: Record<string, any>;
  networkStats: {
    avgBandwidth: number;
    peakBandwidth: number;
    downtime: number;
  };
}

export class PerformanceService {
  private static metrics: PerformanceMetric[] = [];
  private static networkStats: Map<number, number> = new Map(); // timestamp -> bandwidth

  /**
   * Record a performance metric
   */
  static recordMetric(
    operationType: 'sync' | 'backup' | 'conflict-resolution',
    duration: number,
    itemsProcessed: number,
    itemsFailed: number,
    success: boolean,
    error?: string
  ): void {
    const metric: PerformanceMetric = {
      timestamp: Date.now(),
      operationType,
      duration,
      itemsProcessed,
      itemsFailed,
      success,
      error,
    };

    this.metrics.push(metric);

    // Keep only last 10000 metrics to avoid memory issues
    if (this.metrics.length > 10000) {
      this.metrics = this.metrics.slice(-10000);
    }

    console.log(
      `[${operationType}] Duration: ${duration}ms, Items: ${itemsProcessed}, Success: ${success}`
    );
  }

  /**
   * Record network bandwidth
   */
  static recordBandwidth(bytesTransferred: number): void {
    this.networkStats.set(Date.now(), bytesTransferred);

    // Keep only last 1000 records
    if (this.networkStats.size > 1000) {
      const entries = Array.from(this.networkStats.entries());
      this.networkStats = new Map(entries.slice(-1000));
    }
  }

  /**
   * Get performance report for a period
   */
  static getPerformanceReport(
    period: 'hourly' | 'daily' | 'weekly'
  ): PerformanceReport {
    const now = Date.now();
    const periodMs = {
      hourly: 60 * 60 * 1000,
      daily: 24 * 60 * 60 * 1000,
      weekly: 7 * 24 * 60 * 60 * 1000,
    }[period];

    const startTime = now - periodMs;
    const endTime = now;

    // Filter metrics for period
    const periodMetrics = this.metrics.filter(
      m => m.timestamp >= startTime && m.timestamp <= endTime
    );

    // Calculate statistics
    const successful = periodMetrics.filter(m => m.success);
    const failed = periodMetrics.filter(m => !m.success);

    const durations = periodMetrics.map(m => m.duration);
    const avgDuration = durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
    const maxDuration = durations.length > 0 ? Math.max(...durations) : 0;
    const minDuration = durations.length > 0 ? Math.min(...durations) : 0;

    const totalItemsProcessed = periodMetrics.reduce((sum, m) => sum + m.itemsProcessed, 0);
    const totalItemsFailed = periodMetrics.reduce((sum, m) => sum + m.itemsFailed, 0);

    const successRate =
      periodMetrics.length > 0 ? (successful.length / periodMetrics.length) * 100 : 0;

    // Group by type
    const byType: Record<string, any> = {};
    ['sync', 'backup', 'conflict-resolution'].forEach(type => {
      const typeMetrics = periodMetrics.filter(m => m.operationType === type);
      if (typeMetrics.length > 0) {
        byType[type] = {
          count: typeMetrics.length,
          successful: typeMetrics.filter(m => m.success).length,
          failed: typeMetrics.filter(m => !m.success).length,
          avgDuration: typeMetrics.reduce((sum, m) => sum + m.duration, 0) / typeMetrics.length,
        };
      }
    });

    // Network statistics
    const networkMetrics = Array.from(this.networkStats.entries())
      .filter(([ts]) => ts >= startTime && ts <= endTime)
      .map(([, bytes]) => bytes);

    const avgBandwidth =
      networkMetrics.length > 0 ? networkMetrics.reduce((a, b) => a + b, 0) / networkMetrics.length : 0;
    const peakBandwidth = networkMetrics.length > 0 ? Math.max(...networkMetrics) : 0;

    // Calculate downtime (periods with no successful syncs > 5 minutes)
    let downtime = 0;
    for (let i = 0; i < periodMetrics.length - 1; i++) {
      const timeDiff = periodMetrics[i + 1].timestamp - periodMetrics[i].timestamp;
      if (timeDiff > 5 * 60 * 1000) {
        downtime += timeDiff;
      }
    }

    return {
      period,
      startTime,
      endTime,
      metrics: {
        totalOperations: periodMetrics.length,
        successfulOperations: successful.length,
        failedOperations: failed.length,
        avgDuration,
        maxDuration,
        minDuration,
        totalItemsProcessed,
        totalItemsFailed,
        successRate,
      },
      byType,
      networkStats: {
        avgBandwidth,
        peakBandwidth,
        downtime,
      },
    };
  }

  /**
   * Get real-time performance metrics
   */
  static getRealTimeMetrics() {
    const recentMetrics = this.metrics.slice(-100);

    const successful = recentMetrics.filter(m => m.success).length;
    const avgDuration =
      recentMetrics.length > 0
        ? recentMetrics.reduce((sum, m) => sum + m.duration, 0) / recentMetrics.length
        : 0;

    return {
      recentOperations: recentMetrics.length,
      successRate: recentMetrics.length > 0 ? (successful / recentMetrics.length) * 100 : 0,
      avgDuration,
      lastOperation: recentMetrics[recentMetrics.length - 1] || null,
    };
  }

  /**
   * Get performance bottlenecks
   */
  static getBottlenecks() {
    const slowOperations = this.metrics
      .filter(m => m.duration > 5000) // > 5 seconds
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10);

    const failurePatterns = this.metrics
      .filter(m => !m.success)
      .reduce(
        (acc, m) => {
          acc[m.operationType] = (acc[m.operationType] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );

    return {
      slowOperations,
      failurePatterns,
      recommendedActions: this.getRecommendations(slowOperations, failurePatterns),
    };
  }

  /**
   * Get performance recommendations
   */
  private static getRecommendations(
    slowOperations: PerformanceMetric[],
    failurePatterns: Record<string, number>
  ): string[] {
    const recommendations: string[] = [];

    // Check for slow operations
    if (slowOperations.length > 0) {
      const avgSlowDuration = slowOperations.reduce((sum, m) => sum + m.duration, 0) / slowOperations.length;
      if (avgSlowDuration > 10000) {
        recommendations.push(
          'Operações de sincronização estão lentas. Considere otimizar a compressão de dados ou aumentar a largura de banda.'
        );
      }
    }

    // Check for sync failures
    if ((failurePatterns['sync'] || 0) > 5) {
      recommendations.push(
        'Múltiplas falhas de sincronização detectadas. Verifique a conexão de rede e a saúde do servidor.'
      );
    }

    // Check for backup failures
    if ((failurePatterns['backup'] || 0) > 2) {
      recommendations.push(
        'Falhas de backup detectadas. Verifique as credenciais de AWS S3 e a disponibilidade do serviço.'
      );
    }

    // Check for conflict resolution failures
    if ((failurePatterns['conflict-resolution'] || 0) > 3) {
      recommendations.push(
        'Múltiplos conflitos não resolvidos. Considere revisar a estratégia de resolução de conflitos.'
      );
    }

    if (recommendations.length === 0) {
      recommendations.push('Performance dentro dos parâmetros normais.');
    }

    return recommendations;
  }

  /**
   * Get performance trends
   */
  static getPerformanceTrends() {
    const hourlyReports = [];
    for (let i = 0; i < 24; i++) {
      const now = Date.now();
      const periodStart = now - (i + 1) * 60 * 60 * 1000;
      const periodEnd = now - i * 60 * 60 * 1000;

      const periodMetrics = this.metrics.filter(
        m => m.timestamp >= periodStart && m.timestamp <= periodEnd
      );

      const successful = periodMetrics.filter(m => m.success).length;
      const successRate =
        periodMetrics.length > 0 ? (successful / periodMetrics.length) * 100 : 0;

      hourlyReports.push({
        hour: i,
        operations: periodMetrics.length,
        successRate,
      });
    }

    return hourlyReports.reverse();
  }

  /**
   * Clear old metrics
   */
  static clearOldMetrics(olderThanDays: number = 30): void {
    const cutoffTime = Date.now() - olderThanDays * 24 * 60 * 60 * 1000;
    this.metrics = this.metrics.filter(m => m.timestamp >= cutoffTime);
    console.log(`Cleared metrics older than ${olderThanDays} days`);
  }

  /**
   * Export metrics as CSV
   */
  static exportMetricsAsCSV(): string {
    const headers = ['Timestamp', 'Operation Type', 'Duration (ms)', 'Items Processed', 'Success', 'Error'];
    const rows = this.metrics.map(m => [
      new Date(m.timestamp).toISOString(),
      m.operationType,
      m.duration,
      m.itemsProcessed,
      m.success ? 'Yes' : 'No',
      m.error || '',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    return csv;
  }
}
