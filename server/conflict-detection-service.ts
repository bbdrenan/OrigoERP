import { getDb } from "./db";
import { sql } from "drizzle-orm";

export interface ConflictAlert {
  id: string;
  entityType: "product" | "sale";
  entityId: string;
  conflictType: "concurrent-edit" | "delete-conflict" | "data-mismatch";
  users: string[];
  description: string;
  timestamp: Date;
  resolved: boolean;
  resolution?: string;
}

/**
 * Serviço de detecção de conflitos
 */
export class ConflictDetectionService {
  /**
   * Detectar edições concorrentes
   */
  static async detectConcurrentEdits(
    entityType: "product" | "sale",
    entityId: string,
    windowMs: number = 5000
  ): Promise<ConflictAlert | null> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const cutoffTime = new Date(Date.now() - windowMs);

    const query = `
      SELECT DISTINCT user_id
      FROM change_history
      WHERE entity_type = ? 
        AND entity_id = ? 
        AND action = 'update'
        AND timestamp >= ?
      GROUP BY user_id
      HAVING COUNT(*) > 1
    `;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return null;
    }

    const users = (result as any[]).map((row: any) => row.user_id);

    if (users.length > 1) {
      const alert: ConflictAlert = {
        id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        entityType,
        entityId,
        conflictType: "concurrent-edit",
        users,
        description: `${users.length} usuários editaram este ${entityType} simultaneamente`,
        timestamp: new Date(),
        resolved: false,
      };

      // Salvar alerta
      await this.saveConflictAlert(alert);
      return alert;
    }

    return null;
  }

  /**
   * Detectar conflito de deleção
   */
  static async detectDeleteConflict(
    entityType: "product" | "sale",
    entityId: string
  ): Promise<ConflictAlert | null> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    // Verificar se há operações após deleção
    const query = `
      SELECT COUNT(*) as count
      FROM change_history
      WHERE entity_type = ? 
        AND entity_id = ? 
        AND action = 'update'
        AND timestamp > (
          SELECT MAX(timestamp)
          FROM change_history
          WHERE entity_type = ? 
            AND entity_id = ? 
            AND action = 'delete'
        )
    `;

    const result = await database.execute(sql.raw(query));

    if ((result as any[])[0]?.count > 0) {
      const alert: ConflictAlert = {
        id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        entityType,
        entityId,
        conflictType: "delete-conflict",
        users: [],
        description: `Tentativa de atualizar ${entityType} deletado`,
        timestamp: new Date(),
        resolved: false,
      };

      await this.saveConflictAlert(alert);
      return alert;
    }

    return null;
  }

  /**
   * Detectar inconsistência de dados
   */
  static async detectDataMismatch(
    entityType: "product" | "sale",
    entityId: string,
    expectedValue: any
  ): Promise<ConflictAlert | null> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    // Obter último valor registrado
    const query = `
      SELECT new_value
      FROM change_history
      WHERE entity_type = ? 
        AND entity_id = ? 
      ORDER BY timestamp DESC
      LIMIT 1
    `;

    const result = await database.execute(sql.raw(query));

    if (!result || (result as any[]).length === 0) {
      return null;
    }

    const lastValue = JSON.parse((result as any[])[0].new_value || "{}");

    if (JSON.stringify(lastValue) !== JSON.stringify(expectedValue)) {
      const alert: ConflictAlert = {
        id: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        entityType,
        entityId,
        conflictType: "data-mismatch",
        users: [],
        description: `Inconsistência de dados detectada para ${entityType}`,
        timestamp: new Date(),
        resolved: false,
      };

      await this.saveConflictAlert(alert);
      return alert;
    }

    return null;
  }

  /**
   * Salvar alerta de conflito
   */
  private static async saveConflictAlert(alert: ConflictAlert) {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      INSERT INTO conflict_alerts 
      (id, entity_type, entity_id, conflict_type, users, description, timestamp, resolved)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await database.execute(
      sql`INSERT INTO conflict_alerts 
      (id, entity_type, entity_id, conflict_type, users, description, timestamp, resolved)
      VALUES (${alert.id}, ${alert.entityType}, ${alert.entityId}, ${alert.conflictType}, ${JSON.stringify(alert.users)}, ${alert.description}, ${alert.timestamp.toISOString()}, ${alert.resolved ? 1 : 0})`
    );
  }

  /**
   * Obter alertas não resolvidos
   */
  static async getUnresolvedAlerts(): Promise<ConflictAlert[]> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT * FROM conflict_alerts
      WHERE resolved = 0
      ORDER BY timestamp DESC
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      id: row.id,
      entityType: row.entity_type,
      entityId: row.entity_id,
      conflictType: row.conflict_type,
      users: JSON.parse(row.users || "[]"),
      description: row.description,
      timestamp: new Date(row.timestamp),
      resolved: row.resolved === 1,
      resolution: row.resolution,
    }));
  }

  /**
   * Resolver alerta
   */
  static async resolveAlert(alertId: string, resolution: string): Promise<boolean> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      UPDATE conflict_alerts
      SET resolved = 1, resolution = ?
      WHERE id = ?
    `;

    await database.execute(
      sql`UPDATE conflict_alerts
      SET resolved = 1, resolution = ${resolution}
      WHERE id = ${alertId}`
    );
    return true;
  }
}
