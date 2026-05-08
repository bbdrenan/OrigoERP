import { createClient, SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Credenciais do Supabase (adicionar ao .env.local)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || '';

// Flag para indicar se Supabase está configurado
const isConfigured = !!SUPABASE_URL && !!SUPABASE_KEY;

if (!isConfigured) {
  console.warn('[Supabase] Credenciais não configuradas. Funcionalidades de nuvem desabilitadas. O app funcionará em modo offline.');
}

// Criar cliente Supabase apenas se configurado
let supabase: SupabaseClient | null = null;

if (isConfigured) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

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
  return isConfigured;
}

export function getSupabaseClient(): SupabaseClient | null {
  return supabase;
}

export async function getSupabaseUser() {
  if (!supabase) {
    console.warn('[Supabase] Cliente não configurado');
    return null;
  }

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
  if (!supabase) {
    throw new Error('Supabase não está configurado. Configure as credenciais em .env.local');
  }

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
  if (!supabase) {
    throw new Error('Supabase não está configurado. Configure as credenciais em .env.local');
  }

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
  if (!supabase) {
    console.warn('[Supabase] Cliente não configurado');
    return;
  }

  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('[Supabase] Erro ao fazer logout:', error);
  }
}

export async function resetPassword(email: string) {
  if (!supabase) {
    throw new Error('Supabase não está configurado. Configure as credenciais em .env.local');
  }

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

// Exportar cliente (pode ser null se não configurado)
export { supabase };
