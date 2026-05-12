import { getDb } from "./db";
import { sql } from "drizzle-orm";

/**
 * Serviço de integração com Stripe
 */
export class StripeIntegrationService {
  private static stripeApiKey = process.env.STRIPE_SECRET_KEY || "";

  /**
   * Criar intenção de pagamento
   */
  static async createPaymentIntent(
    saleId: string,
    amount: number,
    currency: string = "brl"
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    // Simulação - em produção, usar Stripe SDK
    const paymentIntentId = `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).substr(2, 20)}`;

    // Salvar no banco
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      INSERT INTO stripe_payments 
      (id, sale_id, amount, currency, payment_intent_id, client_secret, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const id = `sp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await database.execute(
      sql`INSERT INTO stripe_payments 
      (id, sale_id, amount, currency, payment_intent_id, client_secret, status, created_at)
      VALUES (${id}, ${saleId}, ${amount}, ${currency}, ${paymentIntentId}, ${clientSecret}, 'pending', ${new Date().toISOString()})`
    );

    return { clientSecret, paymentIntentId };
  }

  /**
   * Confirmar pagamento
   */
  static async confirmPayment(paymentIntentId: string): Promise<boolean> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    // Simulação - em produção, verificar com Stripe
    const query = `
      UPDATE stripe_payments
      SET status = 'succeeded', updated_at = ?
      WHERE payment_intent_id = ?
    `;

    await database.execute(
      sql`UPDATE stripe_payments
      SET status = 'succeeded', updated_at = ${new Date().toISOString()}
      WHERE payment_intent_id = ${paymentIntentId}`
    );

    // Atualizar status da venda
    const paymentQuery = `
      SELECT sale_id FROM stripe_payments WHERE payment_intent_id = ?
    `;

    const result = await database.execute(sql.raw(paymentQuery));

    if (result && (result as any[]).length > 0) {
      const saleId = (result as any[])[0].sale_id;

      await database.execute(
        sql`UPDATE sales
        SET payment_status = 'paid', updated_at = ${new Date().toISOString()}
        WHERE id = ${saleId}`
      );
    }

    return true;
  }

  /**
   * Reembolsar pagamento
   */
  static async refundPayment(paymentIntentId: string, amount?: number): Promise<boolean> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      UPDATE stripe_payments
      SET status = 'refunded', refunded_amount = ?, updated_at = ?
      WHERE payment_intent_id = ?
    `;

    await database.execute(
      sql`UPDATE stripe_payments
      SET status = 'refunded', refunded_amount = ${amount || 0}, updated_at = ${new Date().toISOString()}
      WHERE payment_intent_id = ${paymentIntentId}`
    );

    return true;
  }

  /**
   * Obter histórico de pagamentos
   */
  static async getPaymentHistory(saleId?: string, limit: number = 100): Promise<any[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = "SELECT * FROM stripe_payments WHERE 1=1";

    if (saleId) {
      query += ` AND sale_id = '${saleId}'`;
    }

    query += ` ORDER BY created_at DESC LIMIT ${limit}`;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      id: row.id,
      saleId: row.sale_id,
      amount: row.amount,
      currency: row.currency,
      paymentIntentId: row.payment_intent_id,
      status: row.status,
      refundedAmount: row.refunded_amount,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  /**
   * Calcular taxa do Stripe
   */
  static calculateStripeFee(amount: number): number {
    // Taxa padrão Stripe: 2.9% + R$ 0,30
    return Math.round(amount * 0.029 + 30) / 100;
  }

  /**
   * Gerar relatório de pagamentos
   */
  static async generatePaymentReport(startDate: Date, endDate: Date): Promise<any> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        COUNT(*) as total_transactions,
        SUM(amount) as total_amount,
        SUM(CASE WHEN status = 'succeeded' THEN amount ELSE 0 END) as successful_amount,
        SUM(CASE WHEN status = 'refunded' THEN refunded_amount ELSE 0 END) as refunded_amount,
        COUNT(CASE WHEN status = 'succeeded' THEN 1 END) as successful_count,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count
      FROM stripe_payments
      WHERE created_at >= ? AND created_at <= ?
    `;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return null;
    }

    const row = (result as any[])[0];
    const totalAmount = row.total_amount || 0;
    const stripeFee = this.calculateStripeFee(totalAmount);

    return {
      period: { startDate, endDate },
      totalTransactions: row.total_transactions,
      totalAmount,
      successfulAmount: row.successful_amount,
      refundedAmount: row.refunded_amount,
      successfulCount: row.successful_count,
      failedCount: row.failed_count,
      stripeFee,
      netAmount: totalAmount - stripeFee - (row.refunded_amount || 0),
    };
  }
}
