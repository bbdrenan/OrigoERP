/**
 * Exemplos de uso da sincronização com Supabase
 * 
 * Este arquivo mostra como usar o sistema de sincronização
 * em diferentes cenários do app
 */

import { syncManager } from './supabase-advanced-sync';
import { useSyncContext } from './supabase-sync-context';

// ============================================
// Exemplo 1: Adicionar Produto
// ============================================
export async function addProductExample() {
  const newProduct = {
    id: 'prod_123',
    name: 'Produto Teste',
    price: 99.99,
    cost: 50.00,
    stock: 10,
    created_at: new Date().toISOString(),
  };

  // Adiciona à fila de sincronização
  await syncManager.queueOperation('products', 'insert', newProduct);

  // O app tentará sincronizar automaticamente a cada 30 segundos
  // Se offline, os dados ficarão na fila até conexão retornar
}

// ============================================
// Exemplo 2: Atualizar Venda
// ============================================
export async function updateSaleExample() {
  const updatedSale = {
    id: 'sale_456',
    status: 'completed',
    total: 299.99,
    updated_at: new Date().toISOString(),
  };

  await syncManager.queueOperation('sales', 'update', updatedSale);
}

// ============================================
// Exemplo 3: Deletar Cliente
// ============================================
export async function deleteCustomerExample() {
  const customerToDelete = {
    id: 'cust_789',
  };

  await syncManager.queueOperation('customers', 'delete', customerToDelete);
}

// ============================================
// Exemplo 4: Usar em Hook React
// ============================================
export function ExampleComponent() {
  const { queueLength, isSyncing, lastSync, addToQueue, manualSync } = useSyncContext();

  const handleAddProduct = async () => {
    const product = {
      id: 'prod_' + Date.now(),
      name: 'Novo Produto',
      price: 149.99,
      cost: 75.00,
      stock: 5,
      created_at: new Date().toISOString(),
    };

    // Adiciona à fila
    await addToQueue('products', 'insert', product);

    // Opcionalmente, sincronizar imediatamente
    await manualSync();
  };

  return {
    queueLength,
    isSyncing,
    lastSync,
    handleAddProduct,
  };
}

// ============================================
// Exemplo 5: Sincronização Offline-First
// ============================================
export async function offlineFirstExample() {
  // 1. Usuário adiciona dados (offline)
  const product = {
    id: 'prod_offline',
    name: 'Produto Offline',
    price: 199.99,
    cost: 100.00,
    stock: 20,
    created_at: new Date().toISOString(),
  };

  // Adiciona à fila local
  await syncManager.queueOperation('products', 'insert', product);

  // 2. Dados ficam na fila até conexão retornar
  // 3. Quando conectado, sincronização automática acontece
  // 4. Status pode ser verificado com getSyncStatus()

  const status = await syncManager.getSyncStatus();
  console.log('Itens pendentes:', status.queueLength);
  console.log('Sincronizando:', status.isSyncing);
}

// ============================================
// Exemplo 6: Monitorar Status de Sincronização
// ============================================
export async function monitorSyncStatusExample() {
  const status = await syncManager.getSyncStatus();

  console.log('Status de Sincronização:');
  console.log('- Fila:', status.queueLength);
  console.log('- Sincronizando:', status.isSyncing);
  console.log('- Última sincronização:', status.lastSync);
  console.log('- Itens pendentes:', status.pendingItems);

  // Exemplo de resposta:
  // {
  //   queueLength: 3,
  //   isSyncing: false,
  //   lastSync: 2026-05-08T10:30:00.000Z,
  //   pendingItems: [
  //     { table: 'products', operation: 'insert', retries: 0 },
  //     { table: 'sales', operation: 'update', retries: 1 },
  //     { table: 'customers', operation: 'delete', retries: 0 }
  //   ]
  // }
}

// ============================================
// Exemplo 7: Limpar Fila (Cuidado!)
// ============================================
export async function clearQueueExample() {
  // AVISO: Isso vai descartar todos os dados não sincronizados!
  // Use apenas em casos extremos (ex: reset de dados)

  await syncManager.clearQueue();

  console.log('Fila de sincronização limpa');
}

// ============================================
// Exemplo 8: Integração com Formulário
// ============================================
export async function formIntegrationExample(formData: any) {
  try {
    // 1. Validar dados
    if (!formData.name || !formData.price) {
      throw new Error('Dados inválidos');
    }

    // 2. Adicionar à fila
    await syncManager.queueOperation('products', 'insert', {
      id: 'prod_' + Date.now(),
      ...formData,
      created_at: new Date().toISOString(),
    });

    // 3. Mostrar feedback
    console.log('Produto adicionado à fila de sincronização');

    // 4. Opcionalmente, forçar sincronização
    await syncManager.sync();

    console.log('Produto sincronizado com sucesso');
  } catch (error) {
    console.error('Erro ao adicionar produto:', error);
  }
}

// ============================================
// Exemplo 9: Batch Operations
// ============================================
export async function batchOperationsExample() {
  const products = [
    { id: 'prod_1', name: 'Produto 1', price: 99.99 },
    { id: 'prod_2', name: 'Produto 2', price: 149.99 },
    { id: 'prod_3', name: 'Produto 3', price: 199.99 },
  ];

  // Adicionar múltiplos produtos
  for (const product of products) {
    await syncManager.queueOperation('products', 'insert', product);
  }

  // Sincronizar todos de uma vez
  await syncManager.sync();

  console.log(`${products.length} produtos sincronizados`);
}

// ============================================
// Exemplo 10: Tratamento de Erros
// ============================================
export async function errorHandlingExample() {
  try {
    // Tentar sincronizar
    await syncManager.sync();

    // Verificar status
    const status = await syncManager.getSyncStatus();

    if (status.pendingItems.length > 0) {
      console.warn('Ainda há itens pendentes:', status.pendingItems);

      // Mostrar aviso ao usuário
      // alert('Alguns dados ainda não foram sincronizados. Verifique sua conexão.');
    }
  } catch (error) {
    console.error('Erro durante sincronização:', error);

    // Mostrar erro ao usuário
    // alert('Erro ao sincronizar. Tente novamente mais tarde.');
  }
}
