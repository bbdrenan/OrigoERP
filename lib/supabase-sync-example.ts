/**
 * EXEMPLO DE USO - Sincronização com Supabase
 * 
 * Este arquivo mostra como usar o serviço de sincronização em sua aplicação
 * 
 * Copie e adapte os exemplos abaixo para suas necessidades
 */

import {
  addToSyncQueue,
  getSyncStatus,
  syncWithSupabase,
  getSyncQueue,
  clearSyncQueue,
} from './supabase-sync';

/**
 * EXEMPLO 1: Adicionar um novo produto à fila de sincronização
 */
export async function exampleAddProduct() {
  const productId = 'prod-' + Date.now();
  const productData = {
    name: 'Notebook Dell',
    sku: 'DELL-001',
    description: 'Notebook 15 polegadas',
    cost: 1500,
    sale_price: 2500,
    category: 'Eletrônicos',
    stock_current: 10,
    stock_minimum: 2,
    stock_maximum: 50,
    is_active: true,
  };

  await addToSyncQueue('product', productId, 'create', productData);
  console.log('✅ Produto adicionado à fila de sincronização');
}

/**
 * EXEMPLO 2: Adicionar uma venda à fila de sincronização
 */
export async function exampleAddSale() {
  const saleId = 'sale-' + Date.now();
  const saleData = {
    customer_id: 'cust-123',
    total_amount: 2500,
    discount_percentage: 10,
    discount_amount: 250,
    final_amount: 2250,
    payment_method: 'credit' as const,
    notes: 'Venda realizada no balcão',
  };

  await addToSyncQueue('sale', saleId, 'create', saleData);
  console.log('✅ Venda adicionada à fila de sincronização');
}

/**
 * EXEMPLO 3: Adicionar um cliente à fila de sincronização
 */
export async function exampleAddCustomer() {
  const customerId = 'cust-' + Date.now();
  const customerData = {
    name: 'João Silva',
    email: 'joao@example.com',
    phone: '(11) 98765-4321',
    cpf_cnpj: '123.456.789-00',
    address: 'Rua das Flores, 123',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01234-567',
  };

  await addToSyncQueue('customer', customerId, 'create', customerData);
  console.log('✅ Cliente adicionado à fila de sincronização');
}

/**
 * EXEMPLO 4: Adicionar uma despesa à fila de sincronização
 */
export async function exampleAddExpense() {
  const expenseId = 'exp-' + Date.now();
  const expenseData = {
    category: 'Aluguel',
    amount: 2000,
    frequency: 'monthly' as const,
    description: 'Aluguel do estabelecimento',
    is_fixed: true,
  };

  await addToSyncQueue('expense', expenseId, 'create', expenseData);
  console.log('✅ Despesa adicionada à fila de sincronização');
}

/**
 * EXEMPLO 5: Verificar status de sincronização
 */
export async function exampleCheckSyncStatus() {
  const status = await getSyncStatus();

  console.log('📊 Status de Sincronização:');
  console.log(`  - Último sincronismo: ${status.lastSync ? new Date(status.lastSync).toLocaleString() : 'Nunca'}`);
  console.log(`  - Itens pendentes: ${status.pendingItems}`);
  console.log(`  - Sincronizando: ${status.isSyncing ? 'Sim' : 'Não'}`);
  console.log(`  - Último erro: ${status.lastError || 'Nenhum'}`);

  return status;
}

/**
 * EXEMPLO 6: Listar itens na fila de sincronização
 */
export async function exampleListSyncQueue() {
  const queue = await getSyncQueue();

  console.log(`📋 Fila de Sincronização (${queue.length} itens):`);
  queue.forEach((item, index) => {
    const status = item.synced ? '✅' : '⏳';
    console.log(`  ${index + 1}. ${status} ${item.entity_type}/${item.entity_id} (${item.action})`);
  });

  return queue;
}

/**
 * EXEMPLO 7: Sincronizar com Supabase
 */
export async function exampleSyncWithSupabase(userId: string) {
  console.log('🔄 Iniciando sincronização...');

  const success = await syncWithSupabase(userId);

  if (success) {
    console.log('✅ Sincronização concluída com sucesso');
  } else {
    console.log('❌ Erro durante sincronização');
  }

  // Verificar status após sincronização
  const status = await getSyncStatus();
  console.log(`📊 Itens ainda pendentes: ${status.pendingItems}`);

  return success;
}

/**
 * EXEMPLO 8: Limpar fila de sincronização
 */
export async function exampleClearSyncQueue() {
  console.log('🗑️  Limpando fila de sincronização...');
  await clearSyncQueue();
  console.log('✅ Fila limpa');
}

/**
 * EXEMPLO 9: Fluxo completo de sincronização
 */
export async function exampleCompleteFlow(userId: string) {
  console.log('🚀 Iniciando fluxo completo de sincronização\n');

  // 1. Adicionar dados à fila
  console.log('1️⃣  Adicionando dados à fila...');
  await exampleAddProduct();
  await exampleAddSale();
  await exampleAddCustomer();
  await exampleAddExpense();

  // 2. Listar fila
  console.log('\n2️⃣  Listando fila de sincronização...');
  await exampleListSyncQueue();

  // 3. Verificar status
  console.log('\n3️⃣  Verificando status...');
  await exampleCheckSyncStatus();

  // 4. Sincronizar
  console.log('\n4️⃣  Sincronizando com Supabase...');
  await exampleSyncWithSupabase(userId);

  // 5. Verificar status final
  console.log('\n5️⃣  Status final...');
  await exampleCheckSyncStatus();

  console.log('\n✅ Fluxo completo finalizado');
}

/**
 * EXEMPLO 10: Usar em um componente React
 */
export function ExampleSyncComponent() {
  // Este é um exemplo de como usar a sincronização em um componente React

  const handleSync = async () => {
    // Obter ID do usuário do contexto de autenticação
    const userId = 'user-123'; // Substituir com userId real

    // Adicionar dados
    await addToSyncQueue('product', 'prod-1', 'create', {
      name: 'Produto Teste',
      cost: 100,
      sale_price: 200,
      stock_current: 10,
      stock_minimum: 1,
      stock_maximum: 100,
    });

    // Sincronizar
    const success = await syncWithSupabase(userId);

    if (success) {
      console.log('✅ Sincronizado com sucesso');
    } else {
      console.log('❌ Erro ao sincronizar');
    }
  };

  return {
    handleSync,
  };
}

/**
 * INSTRUÇÕES DE USO
 * 
 * 1. Importe as funções necessárias:
 *    import { addToSyncQueue, syncWithSupabase } from '@/lib/supabase-sync';
 * 
 * 2. Adicione dados à fila quando o usuário realizar ações:
 *    await addToSyncQueue('product', productId, 'create', productData);
 * 
 * 3. Sincronize periodicamente ou quando o usuário solicitar:
 *    await syncWithSupabase(userId);
 * 
 * 4. Verifique o status:
 *    const status = await getSyncStatus();
 * 
 * FLUXO RECOMENDADO
 * 
 * 1. Quando o usuário cria um produto:
 *    - Salvar localmente em AsyncStorage
 *    - Adicionar à fila de sincronização
 * 
 * 2. Periodicamente (a cada 5 minutos ou quando conectar à internet):
 *    - Verificar se há itens na fila
 *    - Sincronizar com Supabase
 * 
 * 3. Se houver erro:
 *    - Manter na fila
 *    - Tentar novamente mais tarde
 * 
 * 4. Quando sincronizar com sucesso:
 *    - Marcar como sincronizado
 *    - Remover da fila (após confirmação)
 */
