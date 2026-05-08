import { createClient } from '@supabase/supabase-js';

// Credenciais do Supabase (adicionar ao .env.local)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || '';

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn('[Supabase] Credenciais não configuradas. Funcionalidades de nuvem desabilitadas.');
}

// Criar cliente Supabase com storage apenas no cliente (não no servidor)
let supabaseClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  if (typeof window === 'undefined') {
    // No servidor, criar cliente sem storage
    return createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
  }

  // No cliente, criar com AsyncStorage
  if (!supabaseClient) {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      });
    } catch (error) {
      // Fallback se AsyncStorage não estiver disponível
      supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          autoRefreshToken: true,
          persistSession: false,
          detectSessionInUrl: false,
        },
      });
    }
  }

  return supabaseClient;
}

// Exportar cliente padrão
export const supabase = getSupabaseClient();

// Tipos para usuários
export interface SupabaseUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  business_name?: string;
  business_size?: 'mei' | 'me' | 'epp';
  created_at: string;
  updated_at: string;
}

// Tipos para dados de negócio
export interface SupabaseProduct {
  id: string;
  user_id: string;
  name: string;
  cost: number;
  sale_price: number;
  minimum_stock: number;
  current_stock: number;
  category: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SupabaseSale {
  id: string;
  user_id: string;
  product_id: string;
  customer_id?: string;
  quantity: number;
  unit_price: number;
  total: number;
  margin: number;
  created_at: string;
}

export interface SupabaseCustomer {
  id: string;
  user_id: string;
  name: string;
  email?: string;
  phone?: string;
  total_purchases: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

// Funções auxiliares
export async function isSupabaseConfigured(): Promise<boolean> {
  return !!SUPABASE_URL && !!SUPABASE_KEY;
}

export async function getSupabaseUser() {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    return data.user;
  } catch (error) {
    console.error('[Supabase] Erro ao obter usuário:', error);
    return null;
  }
}

export async function signUpWithEmail(email: string, password: string, name: string) {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) throw error;
    return { user: data.user, session: data.session };
  } catch (error) {
    console.error('[Supabase] Erro ao registrar:', error);
    throw error;
  }
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return { user: data.user, session: data.session };
  } catch (error) {
    console.error('[Supabase] Erro ao fazer login:', error);
    throw error;
  }
}

export async function signOut() {
  try {
    const client = getSupabaseClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('[Supabase] Erro ao fazer logout:', error);
    throw error;
  }
}

export async function resetPassword(email: string) {
  try {
    const client = getSupabaseClient();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.EXPO_PUBLIC_APP_URL || 'http://localhost:8081'}/auth/reset-password`,
    });

    if (error) throw error;
  } catch (error) {
    console.error('[Supabase] Erro ao resetar senha:', error);
    throw error;
  }
}
