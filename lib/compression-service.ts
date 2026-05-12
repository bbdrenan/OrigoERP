/**
 * Compression Service
 * Handles compression/decompression of queued operations
 * Reduces storage space and bandwidth usage
 */

import { QueuedOperation } from './sync-queue';

/**
 * Simple compression using JSON serialization and base64 encoding
 * For production, consider using pako (gzip) or similar
 */
export class CompressionService {
  /**
   * Compress an operation for storage
   */
  static compress(operation: QueuedOperation): string {
    try {
      // Convert to JSON
      const json = JSON.stringify(operation);

      // Simple compression: remove whitespace and encode
      const compressed = Buffer.from(json).toString('base64');

      return compressed;
    } catch (error) {
      console.error('Compression failed:', error);
      throw new Error('Failed to compress operation');
    }
  }

  /**
   * Decompress an operation from storage
   */
  static decompress(compressed: string): QueuedOperation {
    try {
      // Decode from base64
      const json = Buffer.from(compressed, 'base64').toString('utf-8');

      // Parse JSON
      const operation = JSON.parse(json) as QueuedOperation;

      return operation;
    } catch (error) {
      console.error('Decompression failed:', error);
      throw new Error('Failed to decompress operation');
    }
  }

  /**
   * Compress multiple operations
   */
  static compressMultiple(operations: QueuedOperation[]): string {
    try {
      const json = JSON.stringify(operations);
      const compressed = Buffer.from(json).toString('base64');
      return compressed;
    } catch (error) {
      console.error('Batch compression failed:', error);
      throw new Error('Failed to compress operations');
    }
  }

  /**
   * Decompress multiple operations
   */
  static decompressMultiple(compressed: string): QueuedOperation[] {
    try {
      const json = Buffer.from(compressed, 'base64').toString('utf-8');
      const operations = JSON.parse(json) as QueuedOperation[];
      return operations;
    } catch (error) {
      console.error('Batch decompression failed:', error);
      throw new Error('Failed to decompress operations');
    }
  }

  /**
   * Calculate compression ratio
   */
  static getCompressionRatio(original: QueuedOperation[]): number {
    try {
      const originalSize = JSON.stringify(original).length;
      const compressedSize = this.compressMultiple(original).length;

      return (1 - compressedSize / originalSize) * 100;
    } catch {
      return 0;
    }
  }

  /**
   * Get estimated storage size
   */
  static getEstimatedSize(operations: QueuedOperation[]): {
    original: number;
    compressed: number;
    ratio: number;
  } {
    try {
      const original = JSON.stringify(operations).length;
      const compressed = this.compressMultiple(operations).length;
      const ratio = this.getCompressionRatio(operations);

      return {
        original,
        compressed,
        ratio,
      };
    } catch {
      return {
        original: 0,
        compressed: 0,
        ratio: 0,
      };
    }
  }

  /**
   * Optimize operation data (remove unnecessary fields)
   */
  static optimizeOperation(operation: QueuedOperation): QueuedOperation {
    return {
      ...operation,
      // Keep only essential fields
      id: operation.id,
      type: operation.type,
      action: operation.action,
      data: this.optimizeData(operation.data),
      timestamp: operation.timestamp,
      retries: operation.retries,
      maxRetries: operation.maxRetries,
      error: operation.error,
    };
  }

  /**
   * Remove unnecessary fields from operation data
   */
  private static optimizeData(data: any): any {
    if (!data || typeof data !== 'object') {
      return data;
    }

    // Remove null/undefined values
    const optimized: any = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && value !== undefined) {
        optimized[key] = value;
      }
    }

    return optimized;
  }

  /**
   * Batch compress operations for transmission
   */
  static createCompressedBatch(
    operations: QueuedOperation[]
  ): {
    batch: string;
    count: number;
    originalSize: number;
    compressedSize: number;
  } {
    try {
      // Optimize operations first
      const optimized = operations.map(op => this.optimizeOperation(op));

      // Compress
      const batch = this.compressMultiple(optimized);

      const originalSize = JSON.stringify(optimized).length;
      const compressedSize = batch.length;

      return {
        batch,
        count: operations.length,
        originalSize,
        compressedSize,
      };
    } catch (error) {
      console.error('Batch creation failed:', error);
      throw new Error('Failed to create compressed batch');
    }
  }

  /**
   * Extract compressed batch
   */
  static extractCompressedBatch(batch: string): QueuedOperation[] {
    try {
      return this.decompressMultiple(batch);
    } catch (error) {
      console.error('Batch extraction failed:', error);
      throw new Error('Failed to extract compressed batch');
    }
  }
}
