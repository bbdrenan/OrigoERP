import { getDb } from "./db";
import { sql } from "drizzle-orm";

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxUses: number;
  usedCount: number;
  validFrom: Date;
  validUntil: Date;
  minPurchaseAmount?: number;
  applicableProducts?: string[];
  active: boolean;
  createdAt: Date;
}

/**
 * Serviço de cupons e promoções
 */
export class CouponService {
  /**
   * Criar cupom
   */
  static async createCoupon(
    code: string,
    discountType: "percentage" | "fixed",
    discountValue: number,
    maxUses: number,
    validFrom: Date,
    validUntil: Date,
    minPurchaseAmount?: number,
    applicableProducts?: string[]
  ): Promise<Coupon> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const id = `coupon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await database.execute(
      sql`INSERT INTO coupons 
      (id, code, discount_type, discount_value, max_uses, used_count, valid_from, valid_until, min_purchase_amount, applicable_products, active, created_at)
      VALUES (${id}, ${code}, ${discountType}, ${discountValue}, ${maxUses}, 0, ${validFrom.toISOString()}, ${validUntil.toISOString()}, ${minPurchaseAmount || null}, ${JSON.stringify(applicableProducts || [])}, 1, ${new Date().toISOString()})`
    );

    return {
      id,
      code,
      discountType,
      discountValue,
      maxUses,
      usedCount: 0,
      validFrom,
      validUntil,
      minPurchaseAmount,
      applicableProducts,
      active: true,
      createdAt: new Date(),
    };
  }

  /**
   * Validar cupom
   */
  static async validateCoupon(code: string, purchaseAmount: number): Promise<{ valid: boolean; discount: number; message: string }> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `SELECT * FROM coupons WHERE code = ? AND active = 1`;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return { valid: false, discount: 0, message: "Cupom não encontrado" };
    }

    const coupon = (result as any[])[0];

    // Verificar se expirou
    if (new Date() > new Date(coupon.valid_until)) {
      return { valid: false, discount: 0, message: "Cupom expirado" };
    }

    // Verificar se ainda tem usos disponíveis
    if (coupon.used_count >= coupon.max_uses) {
      return { valid: false, discount: 0, message: "Cupom atingiu limite de usos" };
    }

    // Verificar compra mínima
    if (coupon.min_purchase_amount && purchaseAmount < coupon.min_purchase_amount) {
      return {
        valid: false,
        discount: 0,
        message: `Compra mínima de R$ ${coupon.min_purchase_amount} necessária`,
      };
    }

    // Calcular desconto
    let discount = 0;
    if (coupon.discount_type === "percentage") {
      discount = Math.round(purchaseAmount * (coupon.discount_value / 100));
    } else {
      discount = coupon.discount_value;
    }

    return { valid: true, discount, message: "Cupom válido" };
  }

  /**
   * Aplicar cupom
   */
  static async applyCoupon(code: string, saleId: string): Promise<boolean> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    // Incrementar uso
    await database.execute(
      sql`UPDATE coupons
      SET used_count = used_count + 1
      WHERE code = ${code}`
    );

    // Registrar uso
    const usageId = `usage_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await database.execute(
      sql`INSERT INTO coupon_usage 
      (id, coupon_code, sale_id, used_at)
      VALUES (${usageId}, ${code}, ${saleId}, ${new Date().toISOString()})`
    );

    return true;
  }

  /**
   * Obter cupons ativos
   */
  static async getActiveCoupons(): Promise<Coupon[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT * FROM coupons
      WHERE active = 1 AND valid_until > NOW()
      ORDER BY created_at DESC
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      id: row.id,
      code: row.code,
      discountType: row.discount_type,
      discountValue: row.discount_value,
      maxUses: row.max_uses,
      usedCount: row.used_count,
      validFrom: new Date(row.valid_from),
      validUntil: new Date(row.valid_until),
      minPurchaseAmount: row.min_purchase_amount,
      applicableProducts: JSON.parse(row.applicable_products || "[]"),
      active: row.active === 1,
      createdAt: new Date(row.created_at),
    }));
  }

  /**
   * Obter estatísticas de cupons
   */
  static async getCouponStats(): Promise<any> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        COUNT(*) as total_coupons,
        COUNT(CASE WHEN active = 1 THEN 1 END) as active_coupons,
        SUM(used_count) as total_uses,
        AVG(used_count) as avg_uses_per_coupon
      FROM coupons
    `;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return null;
    }

    return (result as any[])[0];
  }

  /**
   * Desativar cupom
   */
  static async deactivateCoupon(code: string): Promise<boolean> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    await database.execute(
      sql`UPDATE coupons
      SET active = 0
      WHERE code = ${code}`
    );

    return true;
  }
}
