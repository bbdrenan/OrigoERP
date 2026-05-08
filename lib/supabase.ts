import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

/**
 * Cliente Supabase para integração com banco de dados na nuvem
 * 
 * Configuração:
 * - URL: EXPO_PUBLIC_SUPABASE_URL
 * - Chave Anon: EXPO_PUBLIC_SUPABASE_ANON_KEY
 * 
 * Uso:
 * import { supabase } from '@/lib/supabase';
 * const { data, error } = await supabase.from('products').select();
 */

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://xdjtklhqiubyosyihpcn.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhkanRrbGhxaXVieW9zeWlocGNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNDE3NTIsImV4cCI6MjA5MzgxNzc1Mn0.UBlSn8Fu1Cb2EyQSucfbnvBumwN_oF0v9Zo8j6U-GTo';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Variáveis de ambiente Supabase não configuradas. ' +
    'Verifique EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY em .env.local'
  );
}

export const supabase = createClient<Database>(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

/**
 * Hook para usar o cliente Supabase
 * Exemplo: const { data } = await useSupabase().from('products').select();
 */
export function useSupabase() {
  return supabase;
}
