import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Credenciais do Supabase (adicionar ao .env.local)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || '';

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn('[Supabase] Credenciais não configuradas. Funcionalidades de nuvem desabilitadas.');
}

// Criar cliente Supabase com AsyncStorage para persistência
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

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
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
  } catch (error) {
    console.error('[Supabase] Erro ao obter usuário:', error);
    return null;
  }
}

export async function signUpWithEmail(email: string, password: string, name: string) {
  try {
    const { data, error } = await supabase.auth.signUp({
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
    const { data, error } = await supabase.auth.signInWithPassword({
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
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('[Supabase] Erro ao fazer logout:', error);
    throw error;
  }
}

export async function resetPassword(email: string) {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.EXPO_PUBLIC_APP_URL || 'http://localhost:8081'}/auth/reset-password`,
    });

    if (error) throw error;
  } catch (error) {
    console.error('[Supabase] Erro ao resetar senha:', error);
    throw error;
  }
}
