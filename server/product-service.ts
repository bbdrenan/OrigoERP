import { getDb } from './db';

export interface Product {
  id: number;
  businessId: number;
  name: string;
  sku: string;
  description?: string;
  price: number;
  cost: number;
  quantity: number;
  minQuantity: number;
  category?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  businessId: number;
  name: string;
  sku: string;
  description?: string;
  price: number;
  cost: number;
  quantity: number;
  minQuantity: number;
  category?: string;
  image?: string;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  cost?: number;
  quantity?: number;
  minQuantity?: number;
  category?: string;
  image?: string;
}

export class ProductService {
  /**
   * Criar novo produto
   */
  static async createProduct(input: CreateProductInput): Promise<Product> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    // Validações
    if (!input.name || input.name.trim().length === 0) {
      throw new Error('Nome do produto é obrigatório');
    }
    if (input.name.length > 100) {
      throw new Error('Nome do produto não pode ter mais de 100 caracteres');
    }
    if (!input.sku || input.sku.trim().length === 0) {
      throw new Error('SKU é obrigatório');
    }
    if (input.price < 0) {
      throw new Error('Preço não pode ser negativo');
    }
    if (input.cost < 0) {
      throw new Error('Custo não pode ser negativo');
    }
    if (input.quantity < 0) {
      throw new Error('Quantidade não pode ser negativa');
    }
    if (input.minQuantity < 0) {
      throw new Error('Quantidade mínima não pode ser negativa');
    }

    try {
      // Usar método direto do Drizzle
      const result = await (db as any).run(
        `INSERT INTO products (
          business_id, name, sku, description, price, cost,
          quantity, min_quantity, category, image, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          input.businessId,
          input.name,
          input.sku,
          input.description || null,
          input.price,
          input.cost,
          input.quantity,
          input.minQuantity,
          input.category || null,
          input.image || null,
        ]
      );

      const product = await this.getProductById((result as any).lastID, input.businessId);
      if (!product) throw new Error('Falha ao criar produto');
      return product;
    } catch (error: any) {
      console.error('Erro ao criar produto:', error);
      throw new Error(`Falha ao criar produto: ${error.message}`);
    }
  }

  /**
   * Obter produto por ID
   */
  static async getProductById(id: number, businessId: number): Promise<Product | null> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const result = await (db as any).all(
        `SELECT * FROM products WHERE id = ? AND business_id = ?`,
        [id, businessId]
      );

      if (!result || result.length === 0) return null;

      return this.mapProduct(result[0]);
    } catch (error: any) {
      console.error('Erro ao obter produto:', error);
      throw new Error(`Falha ao obter produto: ${error.message}`);
    }
  }

  /**
   * Listar produtos por negócio
   */
  static async listProducts(businessId: number, limit = 100, offset = 0): Promise<Product[]> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const result = await (db as any).all(
        `SELECT * FROM products
         WHERE business_id = ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
        [businessId, limit, offset]
      );

      return (result || []).map((row: any) => this.mapProduct(row));
    } catch (error: any) {
      console.error('Erro ao listar produtos:', error);
      throw new Error(`Falha ao listar produtos: ${error.message}`);
    }
  }

  /**
   * Buscar produtos por nome ou SKU
   */
  static async searchProducts(businessId: number, query: string): Promise<Product[]> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const searchQuery = `%${query}%`;
      const result = await (db as any).all(
        `SELECT * FROM products
         WHERE business_id = ? AND (name LIKE ? OR sku LIKE ?)
         ORDER BY name ASC`,
        [businessId, searchQuery, searchQuery]
      );

      return (result || []).map((row: any) => this.mapProduct(row));
    } catch (error: any) {
      console.error('Erro ao buscar produtos:', error);
      throw new Error(`Falha ao buscar produtos: ${error.message}`);
    }
  }

  /**
   * Atualizar produto
   */
  static async updateProduct(
    id: number,
    businessId: number,
    input: UpdateProductInput
  ): Promise<Product> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    // Validações
    if (input.name !== undefined && input.name.length > 100) {
      throw new Error('Nome do produto não pode ter mais de 100 caracteres');
    }
    if (input.price !== undefined && input.price < 0) {
      throw new Error('Preço não pode ser negativo');
    }
    if (input.cost !== undefined && input.cost < 0) {
      throw new Error('Custo não pode ser negativo');
    }
    if (input.quantity !== undefined && input.quantity < 0) {
      throw new Error('Quantidade não pode ser negativa');
    }
    if (input.minQuantity !== undefined && input.minQuantity < 0) {
      throw new Error('Quantidade mínima não pode ser negativa');
    }

    try {
      const updates: string[] = [];
      const values: any[] = [];

      if (input.name !== undefined) {
        updates.push('name = ?');
        values.push(input.name);
      }
      if (input.description !== undefined) {
        updates.push('description = ?');
        values.push(input.description || null);
      }
      if (input.price !== undefined) {
        updates.push('price = ?');
        values.push(input.price);
      }
      if (input.cost !== undefined) {
        updates.push('cost = ?');
        values.push(input.cost);
      }
      if (input.quantity !== undefined) {
        updates.push('quantity = ?');
        values.push(input.quantity);
      }
      if (input.minQuantity !== undefined) {
        updates.push('min_quantity = ?');
        values.push(input.minQuantity);
      }
      if (input.category !== undefined) {
        updates.push('category = ?');
        values.push(input.category || null);
      }
      if (input.image !== undefined) {
        updates.push('image = ?');
        values.push(input.image || null);
      }

      if (updates.length === 0) {
        return (await this.getProductById(id, businessId))!;
      }

      updates.push('updated_at = NOW()');
      values.push(id, businessId);

      const updateQuery = `UPDATE products SET ${updates.join(', ')} WHERE id = ? AND business_id = ?`;
      await (db as any).run(updateQuery, values);

      const product = await this.getProductById(id, businessId);
      if (!product) throw new Error('Produto não encontrado após atualização');
      return product;
    } catch (error: any) {
      console.error('Erro ao atualizar produto:', error);
      throw new Error(`Falha ao atualizar produto: ${error.message}`);
    }
  }

  /**
   * Deletar produto
   */
  static async deleteProduct(id: number, businessId: number): Promise<boolean> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      await (db as any).run(
        `DELETE FROM products WHERE id = ? AND business_id = ?`,
        [id, businessId]
      );

      return true;
    } catch (error: any) {
      console.error('Erro ao deletar produto:', error);
      throw new Error(`Falha ao deletar produto: ${error.message}`);
    }
  }

  /**
   * Obter produtos com baixo estoque
   */
  static async getLowStockProducts(businessId: number): Promise<Product[]> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const result = await (db as any).all(
        `SELECT * FROM products
         WHERE business_id = ? AND quantity <= min_quantity
         ORDER BY quantity ASC`,
        [businessId]
      );

      return (result || []).map((row: any) => this.mapProduct(row));
    } catch (error: any) {
      console.error('Erro ao obter produtos com baixo estoque:', error);
      throw new Error(`Falha ao obter produtos com baixo estoque: ${error.message}`);
    }
  }

  /**
   * Atualizar quantidade de produto
   */
  static async updateProductQuantity(
    id: number,
    businessId: number,
    quantity: number
  ): Promise<Product> {
    if (quantity < 0) {
      throw new Error('Quantidade não pode ser negativa');
    }

    return this.updateProduct(id, businessId, { quantity });
  }

  /**
   * Mapear linha do banco para objeto Product
   */
  private static mapProduct(row: any): Product {
    return {
      id: row.id,
      businessId: row.business_id,
      name: row.name,
      sku: row.sku,
      description: row.description,
      price: parseFloat(row.price),
      cost: parseFloat(row.cost),
      quantity: row.quantity,
      minQuantity: row.min_quantity,
      category: row.category,
      image: row.image,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
