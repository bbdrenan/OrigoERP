/**
 * Tipos TypeScript gerados automaticamente do Supabase
 * 
 * Para atualizar estes tipos:
 * 1. Instale o CLI do Supabase: npm install -g supabase
 * 2. Execute: supabase gen types typescript --project-id xxxxx > lib/database.types.ts
 * 
 * Ou gere manualmente no painel do Supabase:
 * Settings → API → TypeScript definitions
 */

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          company_name: string | null;
          company_size: 'MEI' | 'ME' | 'EPP' | null;
          currency: 'BRL' | 'USD' | 'EUR';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name?: string | null;
          company_name?: string | null;
          company_size?: 'MEI' | 'ME' | 'EPP' | null;
          currency?: 'BRL' | 'USD' | 'EUR';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          company_name?: string | null;
          company_size?: 'MEI' | 'ME' | 'EPP' | null;
          currency?: 'BRL' | 'USD' | 'EUR';
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          sku: string;
          description: string | null;
          cost: number;
          sale_price: number;
          category: string | null;
          stock_current: number;
          stock_minimum: number;
          stock_maximum: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          sku: string;
          description?: string | null;
          cost: number;
          sale_price: number;
          category?: string | null;
          stock_current: number;
          stock_minimum: number;
          stock_maximum: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          sku?: string;
          description?: string | null;
          cost?: number;
          sale_price?: number;
          category?: string | null;
          stock_current?: number;
          stock_minimum?: number;
          stock_maximum?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      sales: {
        Row: {
          id: string;
          user_id: string;
          customer_id: string | null;
          total_amount: number;
          discount_percentage: number;
          discount_amount: number;
          final_amount: number;
          payment_method: 'cash' | 'debit' | 'credit' | 'pix' | 'boleto' | 'check';
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          customer_id?: string | null;
          total_amount: number;
          discount_percentage?: number;
          discount_amount?: number;
          final_amount: number;
          payment_method: 'cash' | 'debit' | 'credit' | 'pix' | 'boleto' | 'check';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          customer_id?: string | null;
          total_amount?: number;
          discount_percentage?: number;
          discount_amount?: number;
          final_amount?: number;
          payment_method?: 'cash' | 'debit' | 'credit' | 'pix' | 'boleto' | 'check';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      sale_items: {
        Row: {
          id: string;
          sale_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          subtotal: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          subtotal: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_id?: string;
          product_id?: string;
          quantity?: number;
          unit_price?: number;
          subtotal?: number;
          created_at?: string;
        };
      };
      customers: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          cpf_cnpj: string | null;
          address: string | null;
          city: string | null;
          state: string | null;
          zip_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          cpf_cnpj?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          zip_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          cpf_cnpj?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          zip_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      expenses: {
        Row: {
          id: string;
          user_id: string;
          category: string;
          amount: number;
          frequency: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
          description: string | null;
          is_fixed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: string;
          amount: number;
          frequency?: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
          description?: string | null;
          is_fixed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category?: string;
          amount?: number;
          frequency?: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
          description?: string | null;
          is_fixed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      sync_queue: {
        Row: {
          id: string;
          user_id: string;
          entity_type: 'product' | 'sale' | 'customer' | 'expense';
          entity_id: string;
          action: 'create' | 'update' | 'delete';
          data: Record<string, any>;
          synced_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          entity_type: 'product' | 'sale' | 'customer' | 'expense';
          entity_id: string;
          action: 'create' | 'update' | 'delete';
          data: Record<string, any>;
          synced_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          entity_type?: 'product' | 'sale' | 'customer' | 'expense';
          entity_id?: string;
          action?: 'create' | 'update' | 'delete';
          data?: Record<string, any>;
          synced_at?: string | null;
          created_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
};
