import { getDb } from './db';
import { ProductService } from './product-service';

export type PaymentMethod = 'cash' | 'card' | 'pix' | 'check';

export interface Sale {
  id: number;
  businessId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discount: number;
  finalPrice: number;
  paymentMethod: PaymentMethod;
  customerName: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSaleInput {
  businessId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  discount?: number;
  paymentMethod: PaymentMethod;
  customerName: string;
  notes?: string;
}

export interface UpdateSaleInput {
  quantity?: number;
  unitPrice?: number;
  discount?: number;
  paymentMethod?: PaymentMethod;
  customerName?: string;
  notes?: string;
}

export class SalesService {
  /**
   * Registrar nova venda
   */
  static async createSale(input: CreateSaleInput): Promise<Sale> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    // Validações
    if (input.quantity <= 0) {
      throw new Error('Quantidade deve ser maior que 0');
    }
    if (input.unitPrice < 0) {
      throw new Error('Preço unitário não pode ser negativo');
    }
    if (!input.customerName || input.customerName.trim().length === 0) {
      throw new Error('Nome do cliente é obrigatório');
    }

    try {
      // Obter produto para verificar estoque
      const product = await ProductService.getProductById(input.productId, input.businessId);
      if (!product) {
        throw new Error('Produto não encontrado');
      }

      if (product.quantity < input.quantity) {
        throw new Error(`Estoque insuficiente. Disponível: ${product.quantity}`);
      }

      // Calcular preços
      const totalPrice = input.quantity * input.unitPrice;
      const discount = input.discount || 0;
      const finalPrice = totalPrice - discount;

      // Inserir venda
      const result = await (db as any).run(
        `INSERT INTO sales (
          business_id, product_id, quantity, unit_price, total_price,
          discount, final_price, payment_method, customer_name, notes,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          input.businessId,
          input.productId,
          input.quantity,
          input.unitPrice,
          totalPrice,
          discount,
          finalPrice,
          input.paymentMethod,
          input.customerName,
          input.notes || null,
        ]
      );

      // Decrementar estoque do produto
      await ProductService.updateProductQuantity(
        input.productId,
        input.businessId,
        product.quantity - input.quantity
      );

      // Retornar venda criada
      const sale = await this.getSaleById((result as any).lastID, input.businessId);
      if (!sale) throw new Error('Falha ao criar venda');
      return sale;
    } catch (error: any) {
      console.error('Erro ao criar venda:', error);
      throw new Error(`Falha ao criar venda: ${error.message}`);
    }
  }

  /**
   * Obter venda por ID
   */
  static async getSaleById(id: number, businessId: number): Promise<Sale | null> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const result = await (db as any).all(
        `SELECT s.*, p.name as product_name FROM sales s
         LEFT JOIN products p ON s.product_id = p.id
         WHERE s.id = ? AND s.business_id = ?`,
        [id, businessId]
      );

      if (!result || result.length === 0) return null;

      return this.mapSale(result[0]);
    } catch (error: any) {
      console.error('Erro ao obter venda:', error);
      throw new Error(`Falha ao obter venda: ${error.message}`);
    }
  }

  /**
   * Listar vendas por negócio
   */
  static async listSales(businessId: number, limit = 100, offset = 0): Promise<Sale[]> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const result = await (db as any).all(
        `SELECT s.*, p.name as product_name FROM sales s
         LEFT JOIN products p ON s.product_id = p.id
         WHERE s.business_id = ?
         ORDER BY s.created_at DESC
         LIMIT ? OFFSET ?`,
        [businessId, limit, offset]
      );

      return (result || []).map((row: any) => this.mapSale(row));
    } catch (error: any) {
      console.error('Erro ao listar vendas:', error);
      throw new Error(`Falha ao listar vendas: ${error.message}`);
    }
  }

  /**
   * Obter vendas por data
   */
  static async getSalesByDate(businessId: number, startDate: Date, endDate: Date): Promise<Sale[]> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      const result = await (db as any).all(
        `SELECT s.*, p.name as product_name FROM sales s
         LEFT JOIN products p ON s.product_id = p.id
         WHERE s.business_id = ? AND DATE(s.created_at) BETWEEN ? AND ?
         ORDER BY s.created_at DESC`,
        [businessId, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]]
      );

      return (result || []).map((row: any) => this.mapSale(row));
    } catch (error: any) {
      console.error('Erro ao obter vendas por data:', error);
      throw new Error(`Falha ao obter vendas por data: ${error.message}`);
    }
  }

  /**
   * Atualizar venda
   */
  static async updateSale(
    id: number,
    businessId: number,
    input: UpdateSaleInput
  ): Promise<Sale> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      // Obter venda atual
      const currentSale = await this.getSaleById(id, businessId);
      if (!currentSale) {
        throw new Error('Venda não encontrada');
      }

      const updates: string[] = [];
      const values: any[] = [];

      if (input.quantity !== undefined) {
        updates.push('quantity = ?');
        values.push(input.quantity);
      }
      if (input.unitPrice !== undefined) {
        updates.push('unit_price = ?');
        values.push(input.unitPrice);
      }
      if (input.discount !== undefined) {
        updates.push('discount = ?');
        values.push(input.discount);
      }
      if (input.paymentMethod !== undefined) {
        updates.push('payment_method = ?');
        values.push(input.paymentMethod);
      }
      if (input.customerName !== undefined) {
        updates.push('customer_name = ?');
        values.push(input.customerName);
      }
      if (input.notes !== undefined) {
        updates.push('notes = ?');
        values.push(input.notes || null);
      }

      // Recalcular preços se quantidade ou preço mudou
      if (input.quantity !== undefined || input.unitPrice !== undefined) {
        const quantity = input.quantity || currentSale.quantity;
        const unitPrice = input.unitPrice || currentSale.unitPrice;
        const discount = input.discount !== undefined ? input.discount : currentSale.discount;

        const totalPrice = quantity * unitPrice;
        const finalPrice = totalPrice - discount;

        updates.push('total_price = ?');
        values.push(totalPrice);
        updates.push('final_price = ?');
        values.push(finalPrice);
      }

      if (updates.length === 0) {
        return currentSale;
      }

      updates.push('updated_at = NOW()');
      values.push(id, businessId);

      const updateQuery = `UPDATE sales SET ${updates.join(', ')} WHERE id = ? AND business_id = ?`;
      await (db as any).run(updateQuery, values);

      const sale = await this.getSaleById(id, businessId);
      if (!sale) throw new Error('Venda não encontrada após atualização');
      return sale;
    } catch (error: any) {
      console.error('Erro ao atualizar venda:', error);
      throw new Error(`Falha ao atualizar venda: ${error.message}`);
    }
  }

  /**
   * Deletar venda
   */
  static async deleteSale(id: number, businessId: number): Promise<boolean> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      // Obter venda para restaurar estoque
      const sale = await this.getSaleById(id, businessId);
      if (!sale) {
        throw new Error('Venda não encontrada');
      }

      // Restaurar estoque
      const product = await ProductService.getProductById(sale.productId, businessId);
      if (product) {
        await ProductService.updateProductQuantity(
          sale.productId,
          businessId,
          product.quantity + sale.quantity
        );
      }

      // Deletar venda
      await (db as any).run(
        `DELETE FROM sales WHERE id = ? AND business_id = ?`,
        [id, businessId]
      );

      return true;
    } catch (error: any) {
      console.error('Erro ao deletar venda:', error);
      throw new Error(`Falha ao deletar venda: ${error.message}`);
    }
  }

  /**
   * Obter estatísticas de vendas
   */
  static async getSalesStats(businessId: number, startDate?: Date, endDate?: Date) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    try {
      let query = `
        SELECT
          COUNT(*) as totalSales,
          SUM(final_price) as totalRevenue,
          AVG(final_price) as averageTicket,
          MAX(final_price) as highestSale,
          MIN(final_price) as lowestSale
        FROM sales
        WHERE business_id = ?
      `;

      const params: any[] = [businessId];

      if (startDate && endDate) {
        query += ` AND DATE(created_at) BETWEEN ? AND ?`;
        params.push(startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]);
      }

      const result = await (db as any).all(query, params);

      if (!result || result.length === 0) {
        return {
          totalSales: 0,
          totalRevenue: 0,
          averageTicket: 0,
          highestSale: 0,
          lowestSale: 0,
        };
      }

      return {
        totalSales: result[0].totalSales || 0,
        totalRevenue: parseFloat(result[0].totalRevenue) || 0,
        averageTicket: parseFloat(result[0].averageTicket) || 0,
        highestSale: parseFloat(result[0].highestSale) || 0,
        lowestSale: parseFloat(result[0].lowestSale) || 0,
      };
    } catch (error: any) {
      console.error('Erro ao obter estatísticas de vendas:', error);
      throw new Error(`Falha ao obter estatísticas: ${error.message}`);
    }
  }

  /**
   * Mapear linha do banco para objeto Sale
   */
  private static mapSale(row: any): Sale {
    return {
      id: row.id,
      businessId: row.business_id,
      productId: row.product_id,
      productName: row.product_name || 'Produto Deletado',
      quantity: row.quantity,
      unitPrice: parseFloat(row.unit_price),
      totalPrice: parseFloat(row.total_price),
      discount: parseFloat(row.discount) || 0,
      finalPrice: parseFloat(row.final_price),
      paymentMethod: row.payment_method,
      customerName: row.customer_name,
      notes: row.notes,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
