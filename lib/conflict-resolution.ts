/**
 * Conflict Resolution Service
 * Handles conflicts when same resource is edited offline in multiple places
 */

export interface ConflictResolutionStrategy {
  name: 'last-write-wins' | 'first-write-wins' | 'manual' | 'merge';
  description: string;
}

export interface SyncConflict {
  id: string;
  resourceType: 'product' | 'sale';
  resourceId: number;
  localVersion: any;
  remoteVersion: any;
  localTimestamp: number;
  remoteTimestamp: number;
  strategy: ConflictResolutionStrategy['name'];
}

export interface ConflictResolution {
  conflictId: string;
  resolvedVersion: any;
  strategy: ConflictResolutionStrategy['name'];
  timestamp: number;
}

export class ConflictResolutionService {
  /**
   * Detect conflict between local and remote versions
   */
  static detectConflict(
    resourceType: 'product' | 'sale',
    resourceId: number,
    localVersion: any,
    remoteVersion: any,
    localTimestamp: number,
    remoteTimestamp: number
  ): SyncConflict | null {
    // No conflict if versions are identical
    if (JSON.stringify(localVersion) === JSON.stringify(remoteVersion)) {
      return null;
    }

    // Conflict detected
    return {
      id: `conflict_${resourceType}_${resourceId}_${Date.now()}`,
      resourceType,
      resourceId,
      localVersion,
      remoteVersion,
      localTimestamp,
      remoteTimestamp,
      strategy: 'last-write-wins',
    };
  }

  /**
   * Resolve conflict using last-write-wins strategy
   */
  static resolveLastWriteWins(conflict: SyncConflict): ConflictResolution {
    const resolved =
      conflict.localTimestamp > conflict.remoteTimestamp
        ? conflict.localVersion
        : conflict.remoteVersion;

    return {
      conflictId: conflict.id,
      resolvedVersion: resolved,
      strategy: 'last-write-wins',
      timestamp: Date.now(),
    };
  }

  /**
   * Resolve conflict using first-write-wins strategy
   */
  static resolveFirstWriteWins(conflict: SyncConflict): ConflictResolution {
    const resolved =
      conflict.localTimestamp < conflict.remoteTimestamp
        ? conflict.localVersion
        : conflict.remoteVersion;

    return {
      conflictId: conflict.id,
      resolvedVersion: resolved,
      strategy: 'first-write-wins',
      timestamp: Date.now(),
    };
  }

  /**
   * Merge conflicting versions (for products)
   */
  static mergeProductVersions(
    localVersion: any,
    remoteVersion: any
  ): ConflictResolution {
    const merged = {
      id: remoteVersion.id,
      name: remoteVersion.name || localVersion.name,
      sku: remoteVersion.sku || localVersion.sku,
      price: Math.max(localVersion.price || 0, remoteVersion.price || 0),
      cost: Math.max(localVersion.cost || 0, remoteVersion.cost || 0),
      // Use local quantity if it's more recent (user might have adjusted stock)
      quantity: localVersion.quantity !== undefined ? localVersion.quantity : remoteVersion.quantity,
      minQuantity: remoteVersion.minQuantity || localVersion.minQuantity,
      category: remoteVersion.category || localVersion.category,
      description: remoteVersion.description || localVersion.description,
      image: remoteVersion.image || localVersion.image,
    };

    return {
      conflictId: `merge_${Date.now()}`,
      resolvedVersion: merged,
      strategy: 'merge',
      timestamp: Date.now(),
    };
  }

  /**
   * Merge conflicting versions (for sales)
   */
  static mergeSaleVersions(
    localVersion: any,
    remoteVersion: any
  ): ConflictResolution {
    // For sales, we keep the remote version as it's already processed on server
    const merged = remoteVersion;

    return {
      conflictId: `merge_${Date.now()}`,
      resolvedVersion: merged,
      strategy: 'merge',
      timestamp: Date.now(),
    };
  }

  /**
   * Get recommended strategy based on resource type
   */
  static getRecommendedStrategy(
    resourceType: 'product' | 'sale'
  ): ConflictResolutionStrategy['name'] {
    // For products: last-write-wins (latest edit is usually correct)
    // For sales: first-write-wins (first sale recorded is correct)
    return resourceType === 'product' ? 'last-write-wins' : 'first-write-wins';
  }

  /**
   * Resolve conflict with recommended strategy
   */
  static resolveWithRecommended(conflict: SyncConflict): ConflictResolution {
    const strategy = this.getRecommendedStrategy(conflict.resourceType);

    switch (strategy) {
      case 'last-write-wins':
        return this.resolveLastWriteWins(conflict);
      case 'first-write-wins':
        return this.resolveFirstWriteWins(conflict);
      case 'merge':
        return conflict.resourceType === 'product'
          ? this.mergeProductVersions(conflict.localVersion, conflict.remoteVersion)
          : this.mergeSaleVersions(conflict.localVersion, conflict.remoteVersion);
      default:
        return this.resolveLastWriteWins(conflict);
    }
  }

  /**
   * Get conflict statistics
   */
  static getConflictStats(conflicts: SyncConflict[]): {
    total: number;
    byType: Record<string, number>;
    byStrategy: Record<string, number>;
  } {
    return {
      total: conflicts.length,
      byType: {
        product: conflicts.filter(c => c.resourceType === 'product').length,
        sale: conflicts.filter(c => c.resourceType === 'sale').length,
      },
      byStrategy: {
        'last-write-wins': conflicts.filter(c => c.strategy === 'last-write-wins').length,
        'first-write-wins': conflicts.filter(c => c.strategy === 'first-write-wins').length,
        manual: conflicts.filter(c => c.strategy === 'manual').length,
        merge: conflicts.filter(c => c.strategy === 'merge').length,
      },
    };
  }

  /**
   * Compare two versions and highlight differences
   */
  static getDifferences(
    localVersion: any,
    remoteVersion: any
  ): Record<string, { local: any; remote: any }> {
    const differences: Record<string, { local: any; remote: any }> = {};

    // Get all keys from both versions
    const allKeys = new Set([
      ...Object.keys(localVersion || {}),
      ...Object.keys(remoteVersion || {}),
    ]);

    for (const key of allKeys) {
      const localValue = localVersion?.[key];
      const remoteValue = remoteVersion?.[key];

      if (JSON.stringify(localValue) !== JSON.stringify(remoteValue)) {
        differences[key] = {
          local: localValue,
          remote: remoteValue,
        };
      }
    }

    return differences;
  }
}
