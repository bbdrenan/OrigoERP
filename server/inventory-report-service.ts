import { getDb } from "./db";
import { sql } from "drizzle-orm";

export interface InventoryAlert {
  productId: string;
  productName: string;
  currentQuantity: number;
  minThreshold: number;
  daysUntilStockout: number;
  status: "critical" | "low" | "normal";
}

/**
 * Serviço de relatório de estoque
 */
export class InventoryReportService {
  /**
   * Obter produtos com estoque baixo
   */
  static async getLowStockProducts(threshold: number = 10): Promise<InventoryAlert[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        p.id,
        p.name,
        p.quantity,
        p.min_stock_threshold,
        CASE 
          WHEN p.quantity <= 0 THEN 'critical'
          WHEN p.quantity <= ? THEN 'low'
          ELSE 'normal'
        END as status
      FROM products p
      WHERE p.quantity <= ?
      ORDER BY p.quantity ASC
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      productId: row.id,
      productName: row.name,
      currentQuantity: row.quantity,
      minThreshold: row.min_stock_threshold || 0,
      daysUntilStockout: this.estimateDaysUntilStockout(row.id, row.quantity),
      status: row.status,
    }));
  }

  /**
   * Estimar dias até falta de estoque
   */
  private static estimateDaysUntilStockout(productId: string, currentQuantity: number): number {
    // Simulação - em produção, calcular baseado em histórico de vendas
    if (currentQuantity <= 0) return 0;

    // Média de 5 vendas por dia (exemplo)
    const avgDailySales = 5;
    return Math.ceil(currentQuantity / avgDailySales);
  }

  /**
   * Obter produtos mais vendidos
   */
  static async getTopSellingProducts(days: number = 30, limit: number = 10): Promise<any[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const query = `
      SELECT 
        p.id,
        p.name,
        p.sku,
        SUM(s.quantity) as total_sold,
        SUM(s.total_price) as total_revenue,
        AVG(s.total_price / s.quantity) as avg_price,
        COUNT(s.id) as sale_count
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.created_at >= ?
      GROUP BY p.id, p.name, p.sku
      ORDER BY total_sold DESC
      LIMIT ?
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      productId: row.id,
      productName: row.name,
      sku: row.sku,
      totalSold: row.total_sold,
      totalRevenue: row.total_revenue,
      avgPrice: row.avg_price,
      saleCount: row.sale_count,
    }));
  }

  /**
   * Obter produtos com pouca movimentação
   */
  static async getSlowMovingProducts(days: number = 90, limit: number = 10): Promise<any[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const query = `
      SELECT 
        p.id,
        p.name,
        p.quantity,
        p.price,
        COALESCE(SUM(s.quantity), 0) as total_sold,
        DATEDIFF(NOW(), MAX(s.created_at)) as days_since_last_sale
      FROM products p
      LEFT JOIN sales s ON p.id = s.product_id AND s.created_at >= ?
      GROUP BY p.id, p.name, p.quantity, p.price
      HAVING total_sold = 0 OR days_since_last_sale > 30
      ORDER BY days_since_last_sale DESC
      LIMIT ?
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      productId: row.id,
      productName: row.name,
      currentQuantity: row.quantity,
      price: row.price,
      totalSold: row.total_sold,
      daysSinceLastSale: row.days_since_last_sale || 999,
    }));
  }

  /**
   * Gerar recomendação de reposição
   */
  static async getReplenishmentRecommendations(): Promise<any[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        p.id,
        p.name,
        p.quantity,
        p.price,
        p.min_stock_threshold,
        CEIL((p.min_stock_threshold * 2) - p.quantity) as recommended_quantity,
        CEIL((p.min_stock_threshold * 2) - p.quantity) * p.price as estimated_cost
      FROM products p
      WHERE p.quantity < (p.min_stock_threshold * 2)
      ORDER BY estimated_cost DESC
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      productId: row.id,
      productName: row.name,
      currentQuantity: row.quantity,
      minThreshold: row.min_stock_threshold,
      recommendedQuantity: row.recommended_quantity,
      estimatedCost: row.estimated_cost,
      priority: row.recommended_quantity > 50 ? "high" : "normal",
    }));
  }

  /**
   * Obter estatísticas gerais de estoque
   */
  static async getInventoryStats(): Promise<any> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        COUNT(*) as total_products,
        SUM(quantity) as total_quantity,
        SUM(quantity * price) as total_value,
        COUNT(CASE WHEN quantity <= 0 THEN 1 END) as out_of_stock,
        COUNT(CASE WHEN quantity <= min_stock_threshold THEN 1 END) as low_stock,
        AVG(quantity) as avg_quantity,
        MIN(quantity) as min_quantity,
        MAX(quantity) as max_quantity
      FROM products
    `;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return null;
    }

    return (result as any[])[0];
  }

  /**
   * Gerar relatório de rotatividade
   */
  static async getInventoryTurnoverReport(days: number = 30): Promise<any> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        COUNT(DISTINCT p.id) as products_with_sales,
        SUM(s.quantity) as total_units_sold,
        SUM(s.total_price) as total_revenue,
        AVG(s.quantity) as avg_units_per_sale,
        COUNT(s.id) as total_sales
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return null;
    }

    return (result as any[])[0];
  }
}
