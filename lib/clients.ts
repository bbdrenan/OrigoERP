/**
 * Clientes de Serviços em Nuvem
 * 
 * Este arquivo centraliza a inicialização de todos os clientes
 * para Supabase, DigitalOcean e Stripe
 */

import { createClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase
 * 
 * Usado para:
 * - Autenticação
 * - Banco de dados PostgreSQL
 * - Sincronização em tempo real
 */
export function createSupabaseClient() {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Variáveis de ambiente Supabase não configuradas. ' +
      'Verifique EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY'
    );
  }

  return createClient(supabaseUrl, supabaseKey);
}

/**
 * Cliente Supabase (Backend)
 * 
 * Usa Service Role Key para operações administrativas
 * NUNCA exponha esta chave no frontend
 */
export function createSupabaseAdminClient() {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      'Variáveis de ambiente Supabase (admin) não configuradas. ' +
      'Verifique EXPO_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  return createClient(supabaseUrl, serviceKey);
}

/**
 * Cliente DigitalOcean Spaces (S3-compatível)
 * 
 * Nota: Será implementado no backend (Node.js)
 * não no frontend (React Native)
 */
export function createSpacesClient() {
  throw new Error(
    'DigitalOcean Spaces deve ser usado apenas no backend. ' +
    'Use a API do servidor para fazer upload de backups.'
  );
}

/**
 * Cliente Stripe
 * 
 * Nota: Será implementado no backend (Node.js)
 * não no frontend (React Native)
 */
export function createStripeClient() {
  throw new Error(
    'Stripe deve ser usado apenas no backend. ' +
    'Use a API do servidor para processar pagamentos.'
  );
}

/**
 * Verificar se todos os serviços estão configurados
 */
export function validateAllServices(): {
  supabase: boolean;
  all: boolean;
} {
  const supabase =
    !!process.env.EXPO_PUBLIC_SUPABASE_URL &&
    !!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  return {
    supabase,
    all: supabase,
  };
}

/**
 * Obter status de configuração
 */
export function getConfigurationStatus() {
  const status = validateAllServices();

  return {
    supabase: status.supabase ? '✅ Configurado' : '❌ Não configurado',
    all: status.all ? '✅ Supabase configurado' : '⚠️ Supabase não configurado',
  };
}

/**
 * Exemplo de uso:
 * 
 * // Frontend
 * import { createSupabaseClient } from '@/lib/clients';
 * const supabase = createSupabaseClient();
 * const { data } = await supabase.from('products').select('*');
 * 
 * // Backend
 * import { createStripeClient } from '@/lib/clients';
 * const stripe = createStripeClient();
 * const session = await stripe.checkout.sessions.create({ ... });
 * 
 * // Verificar configuração
 * import { getConfigurationStatus } from '@/lib/clients';
 * console.log(getConfigurationStatus());
 */
