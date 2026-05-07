import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

/**
 * Serviço de sincronização com Supabase
 * 
 * Responsável por:
 * - Sincronizar dados locais com o banco de dados na nuvem
 * - Manter fila de sincronização para operações offline
 * - Resolver conflitos de sincronização
 * - Gerenciar status de sincronização
 */

export type SyncEntity = 'product' | 'sale' | 'customer' | 'expense';

export interface SyncQueueItem {
  id: string;
  entity_type: SyncEntity;
  entity_id: string;
  action: 'create' | 'update' | 'delete';
  data: Record<string, any>;
  timestamp: number;
  synced: boolean;
}

export interface SyncStatus {
  lastSync: number | null;
  pendingItems: number;
  isSyncing: boolean;
  lastError: string | null;
}

const SYNC_QUEUE_KEY = 'sync_queue';
const SYNC_STATUS_KEY = 'sync_status';

/**
 * Obter status atual de sincronização
 */
export async function getSyncStatus(): Promise<SyncStatus> {
  try {
    const status = await AsyncStorage.getItem(SYNC_STATUS_KEY);
    return status ? JSON.parse(status) : getDefaultSyncStatus();
  } catch (error) {
    console.error('Erro ao obter status de sincronização:', error);
    return getDefaultSyncStatus();
  }
}

/**
 * Atualizar status de sincronização
 */
export async function updateSyncStatus(status: Partial<SyncStatus>) {
  try {
    const current = await getSyncStatus();
    const updated = { ...current, ...status };
    await AsyncStorage.setItem(SYNC_STATUS_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Erro ao atualizar status de sincronização:', error);
  }
}

/**
 * Adicionar item à fila de sincronização
 */
export async function addToSyncQueue(
  entityType: SyncEntity,
  entityId: string,
  action: 'create' | 'update' | 'delete',
  data: Record<string, any>
): Promise<void> {
  try {
    const queue = await getSyncQueue();
    const item: SyncQueueItem = {
      id: `${entityType}_${entityId}_${Date.now()}`,
      entity_type: entityType,
      entity_id: entityId,
      action,
      data,
      timestamp: Date.now(),
      synced: false,
    };

    queue.push(item);
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));

    // Atualizar contador de itens pendentes
    await updateSyncStatus({ pendingItems: queue.filter((q) => !q.synced).length });

    console.log(`✅ Item adicionado à fila: ${entityType}/${entityId}/${action}`);
  } catch (error) {
    console.error('Erro ao adicionar item à fila:', error);
  }
}

/**
 * Obter fila de sincronização
 */
export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  try {
    const queue = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error('Erro ao obter fila de sincronização:', error);
    return [];
  }
}

/**
 * Sincronizar dados com Supabase
 */
export async function syncWithSupabase(userId: string): Promise<boolean> {
  try {
    await updateSyncStatus({ isSyncing: true, lastError: null });

    const queue = await getSyncQueue();
    const unsyncedItems = queue.filter((item) => !item.synced);

    if (unsyncedItems.length === 0) {
      console.log('✅ Nenhum item para sincronizar');
      await updateSyncStatus({
        isSyncing: false,
        lastSync: Date.now(),
      });
      return true;
    }

    console.log(`🔄 Sincronizando ${unsyncedItems.length} itens...`);

    for (const item of unsyncedItems) {
      try {
        await syncItem(userId, item);
        item.synced = true;
      } catch (error) {
        console.error(`❌ Erro ao sincronizar ${item.entity_type}/${item.entity_id}:`, error);
        await updateSyncStatus({
          lastError: `Erro ao sincronizar ${item.entity_type}`,
        });
      }
    }

    // Salvar fila atualizada
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));

    const pendingItems = queue.filter((q) => !q.synced).length;
    await updateSyncStatus({
      isSyncing: false,
      lastSync: Date.now(),
      pendingItems,
    });

    console.log(`✅ Sincronização concluída. ${pendingItems} itens pendentes.`);
    return true;
  } catch (error) {
    console.error('❌ Erro durante sincronização:', error);
    await updateSyncStatus({
      isSyncing: false,
      lastError: String(error),
    });
    return false;
  }
}

/**
 * Sincronizar um item individual
 */
async function syncItem(userId: string, item: SyncQueueItem): Promise<void> {
  const { entity_type, entity_id, action, data } = item;

  switch (entity_type) {
    case 'product':
      await syncProduct(userId, entity_id, action, data);
      break;
    case 'sale':
      await syncSale(userId, entity_id, action, data);
      break;
    case 'customer':
      await syncCustomer(userId, entity_id, action, data);
      break;
    case 'expense':
      await syncExpense(userId, entity_id, action, data);
      break;
    default:
      throw new Error(`Tipo de entidade desconhecido: ${entity_type}`);
  }
}

/**
 * Sincronizar produto
 */
async function syncProduct(
  userId: string,
  productId: string,
  action: string,
  data: Record<string, any>
): Promise<void> {
  try {
    if (action === 'delete') {
      await supabase.from('products').delete().eq('id', productId);
    } else if (action === 'create') {
      await supabase.from('products').insert([{ id: productId, user_id: userId, ...data }] as any);
    } else if (action === 'update') {
      await (supabase.from('products') as any).update(data).eq('id', productId).eq('user_id', userId);
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Sincronizar venda
 */
async function syncSale(
  userId: string,
  saleId: string,
  action: string,
  data: Record<string, any>
): Promise<void> {
  try {
    if (action === 'delete') {
      await supabase.from('sales').delete().eq('id', saleId);
    } else if (action === 'create') {
      await supabase.from('sales').insert([{ id: saleId, user_id: userId, ...data }] as any);
    } else if (action === 'update') {
      await (supabase.from('sales') as any).update(data).eq('id', saleId).eq('user_id', userId);
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Sincronizar cliente
 */
async function syncCustomer(
  userId: string,
  customerId: string,
  action: string,
  data: Record<string, any>
): Promise<void> {
  try {
    if (action === 'delete') {
      await supabase.from('customers').delete().eq('id', customerId);
    } else if (action === 'create') {
      await supabase.from('customers').insert([{ id: customerId, user_id: userId, ...data }] as any);
    } else if (action === 'update') {
      await (supabase.from('customers') as any).update(data).eq('id', customerId).eq('user_id', userId);
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Sincronizar despesa
 */
async function syncExpense(
  userId: string,
  expenseId: string,
  action: string,
  data: Record<string, any>
): Promise<void> {
  try {
    if (action === 'delete') {
      await supabase.from('expenses').delete().eq('id', expenseId);
    } else if (action === 'create') {
      await supabase.from('expenses').insert([{ id: expenseId, user_id: userId, ...data }] as any);
    } else if (action === 'update') {
      await (supabase.from('expenses') as any).update(data).eq('id', expenseId).eq('user_id', userId);
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Limpar fila de sincronização
 */
export async function clearSyncQueue(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
    await updateSyncStatus({ pendingItems: 0 });
    console.log('✅ Fila de sincronização limpa');
  } catch (error) {
    console.error('Erro ao limpar fila:', error);
  }
}

/**
 * Status padrão de sincronização
 */
function getDefaultSyncStatus(): SyncStatus {
  return {
    lastSync: null,
    pendingItems: 0,
    isSyncing: false,
    lastError: null,
  };
}
