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

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  if (process.env.NODE_ENV === 'test') {
    console.warn('⚠️  Usando valores padrão de Supabase para testes');
  } else {
    throw new Error(
      'Variáveis de ambiente Supabase não configuradas. ' +
      'Verifique EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY em .env.local'
    );
  }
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
