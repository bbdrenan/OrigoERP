import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  quantity: number;
  category: string;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

export interface UseProductsReturn {
  products: Product[];
  loading: boolean;
  error: string | null;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  fetchProducts: () => Promise<void>;
}

export function useProducts(): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!supabase) {
      setError('Supabase não configurado');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .order('createdAt', { ascending: false });

      if (fetchError) throw fetchError;

      setProducts(data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar produtos';
      setError(message);
      console.error('Erro ao buscar produtos:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const addProduct = useCallback(
    async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (!supabase) {
        setError('Supabase não configurado');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { error: insertError } = await supabase
          .from('products')
          .insert([
            {
              ...product,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);

        if (insertError) throw insertError;

        await fetchProducts();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao adicionar produto';
        setError(message);
        console.error('Erro ao adicionar produto:', err);
      } finally {
        setLoading(false);
      }
    },
    [supabase, fetchProducts]
  );

  const updateProduct = useCallback(
    async (id: string, updates: Partial<Product>) => {
      if (!supabase) {
        setError('Supabase não configurado');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { error: updateError } = await supabase
          .from('products')
          .update({
            ...updates,
            updatedAt: new Date().toISOString(),
          })
          .eq('id', id);

        if (updateError) throw updateError;

        await fetchProducts();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao atualizar produto';
        setError(message);
        console.error('Erro ao atualizar produto:', err);
      } finally {
        setLoading(false);
      }
    },
    [supabase, fetchProducts]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      if (!supabase) {
        setError('Supabase não configurado');
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { error: deleteError } = await supabase
          .from('products')
          .delete()
          .eq('id', id);

        if (deleteError) throw deleteError;

        await fetchProducts();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao deletar produto';
        setError(message);
        console.error('Erro ao deletar produto:', err);
      } finally {
        setLoading(false);
      }
    },
    [supabase, fetchProducts]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    fetchProducts,
  };
}
