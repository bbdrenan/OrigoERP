import { getDb } from "./db";
import { sql } from "drizzle-orm";

export interface ChangeRecord {
  id: string;
  userId: string;
  entityType: "product" | "sale";
  entityId: string;
  action: "create" | "update" | "delete";
  oldValue: any;
  newValue: any;
  changedFields: string[];
  timestamp: Date;
  deviceId?: string;
}

/**
 * Serviço de histórico de mudanças
 */
export class ChangeHistoryService {
  /**
   * Registrar mudança
   */
  static async recordChange(
    userId: string,
    entityType: "product" | "sale",
    entityId: string,
    action: "create" | "update" | "delete",
    oldValue: any,
    newValue: any,
    deviceId?: string
  ): Promise<ChangeRecord> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const changedFields = this.getChangedFields(oldValue, newValue);

    const query = `
      INSERT INTO change_history 
      (id, user_id, entity_type, entity_id, action, old_value, new_value, changed_fields, timestamp, device_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const id = `ch-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date();

    await database.execute(
      sql`INSERT INTO change_history 
      (id, user_id, entity_type, entity_id, action, old_value, new_value, changed_fields, timestamp, device_id)
      VALUES (${id}, ${userId}, ${entityType}, ${entityId}, ${action}, ${JSON.stringify(oldValue || {})}, ${JSON.stringify(newValue || {})}, ${JSON.stringify(changedFields)}, ${timestamp.toISOString()}, ${deviceId || null})`
    );

    return {
      id,
      userId,
      entityType,
      entityId,
      action,
      oldValue,
      newValue,
      changedFields,
      timestamp,
      deviceId,
    };
  }

  /**
   * Obter histórico de mudanças
   */
  static async getHistory(
    entityType?: "product" | "sale",
    entityId?: string,
    limit: number = 100
  ): Promise<ChangeRecord[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = "SELECT * FROM change_history WHERE 1=1";
    const params: any[] = [];

    if (entityType) {
      query += " AND entity_type = ?";
      params.push(entityType);
    }

    if (entityId) {
      query += " AND entity_id = ?";
      params.push(entityId);
    }

    query += " ORDER BY timestamp DESC LIMIT ?";
    params.push(limit);

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      entityType: row.entity_type,
      entityId: row.entity_id,
      action: row.action,
      oldValue: JSON.parse(row.old_value || "{}"),
      newValue: JSON.parse(row.new_value || "{}"),
      changedFields: JSON.parse(row.changed_fields || "[]"),
      timestamp: new Date(row.timestamp),
      deviceId: row.device_id,
    }));
  }

  /**
   * Reverter mudança
   */
  static async revertChange(changeId: string): Promise<boolean> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    // Obter registro de mudança
    const query = "SELECT * FROM change_history WHERE id = ?";
    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      throw new Error("Change record not found");
    }

    const change = (result as any[])[0];
    const oldValue = JSON.parse(change.old_value);

    // Reverter para valor anterior
    if (change.entity_type === "product") {
      const updateQuery = `
        UPDATE products 
        SET name = ?, price = ?, quantity = ?, sku = ?, updated_at = ?
        WHERE id = ?
      `;

      await database.execute(
        sql`UPDATE products 
        SET name = ${oldValue.name}, price = ${oldValue.price}, quantity = ${oldValue.quantity}, sku = ${oldValue.sku}, updated_at = ${new Date().toISOString()}
        WHERE id = ${change.entity_id}`
      );
    } else if (change.entity_type === "sale") {
      const updateQuery = `
        UPDATE sales 
        SET product_id = ?, quantity = ?, total_price = ?, updated_at = ?
        WHERE id = ?
      `;

      await database.execute(
        sql`UPDATE sales 
        SET product_id = ${oldValue.product_id}, quantity = ${oldValue.quantity}, total_price = ${oldValue.total_price}, updated_at = ${new Date().toISOString()}
        WHERE id = ${change.entity_id}`
      );
    }

    return true;
  }

  /**
   * Obter campos alterados
   */
  private static getChangedFields(oldValue: any, newValue: any): string[] {
    if (!oldValue || !newValue) return [];

    const changed: string[] = [];
    const allKeys = new Set([...Object.keys(oldValue), ...Object.keys(newValue)]);

    allKeys.forEach((key) => {
      if (JSON.stringify(oldValue[key]) !== JSON.stringify(newValue[key])) {
        changed.push(key);
      }
    });

    return changed;
  }

  /**
   * Limpar histórico antigo
   */
  static async cleanupOldHistory(daysToKeep: number = 90): Promise<number> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const query = "DELETE FROM change_history WHERE timestamp < ?";
    const result = await database.execute(sql.raw(query));

    return (result as any).affectedRows || 0;
  }
}

/**
 * Job para limpar histórico antigo
 */
export function startChangeHistoryCleanupJob() {
  // Executar a cada 24 horas
  setInterval(async () => {
    try {
      const deleted = await ChangeHistoryService.cleanupOldHistory(90);
      console.log(`[ChangeHistory] Limpeza concluída: ${deleted} registros removidos`);
    } catch (error) {
      console.error("[ChangeHistory] Erro na limpeza:", error);
    }
  }, 24 * 60 * 60 * 1000);
}
