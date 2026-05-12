import { getDb } from "./db";
import { sql } from "drizzle-orm";

export interface FilterOptions {
  startDate?: Date;
  endDate?: Date;
  userId?: string;
  entityType?: "product" | "sale";
  entityId?: string;
  action?: "create" | "update" | "delete";
  changedField?: string;
  limit?: number;
  offset?: number;
}

/**
 * Serviço de filtros avançados para histórico
 */
export class ChangeHistoryFilters {
  /**
   * Filtrar histórico com múltiplas opções
   */
  static async filterHistory(options: FilterOptions) {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = "SELECT * FROM change_history WHERE 1=1";
    const params: any[] = [];

    // Filtro por data inicial
    if (options.startDate) {
      query += " AND timestamp >= ?";
      params.push(options.startDate.toISOString());
    }

    // Filtro por data final
    if (options.endDate) {
      query += " AND timestamp <= ?";
      params.push(options.endDate.toISOString());
    }

    // Filtro por usuário
    if (options.userId) {
      query += " AND user_id = ?";
      params.push(options.userId);
    }

    // Filtro por tipo de entidade
    if (options.entityType) {
      query += " AND entity_type = ?";
      params.push(options.entityType);
    }

    // Filtro por ID da entidade
    if (options.entityId) {
      query += " AND entity_id = ?";
      params.push(options.entityId);
    }

    // Filtro por ação
    if (options.action) {
      query += " AND action = ?";
      params.push(options.action);
    }

    // Filtro por campo alterado
    if (options.changedField) {
      query += " AND JSON_CONTAINS(changed_fields, ?)";
      params.push(`"${options.changedField}"`);
    }

    // Ordenação e paginação
    query += " ORDER BY timestamp DESC";

    if (options.limit) {
      query += " LIMIT ?";
      params.push(options.limit);
    }

    if (options.offset) {
      query += " OFFSET ?";
      params.push(options.offset);
    }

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
   * Obter estatísticas do histórico
   */
  static async getStatistics(options: Omit<FilterOptions, "limit" | "offset">) {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = "SELECT action, COUNT(*) as count FROM change_history WHERE 1=1";
    const params: any[] = [];

    if (options.startDate) {
      query += " AND timestamp >= ?";
      params.push(options.startDate.toISOString());
    }

    if (options.endDate) {
      query += " AND timestamp <= ?";
      params.push(options.endDate.toISOString());
    }

    if (options.userId) {
      query += " AND user_id = ?";
      params.push(options.userId);
    }

    if (options.entityType) {
      query += " AND entity_type = ?";
      params.push(options.entityType);
    }

    query += " GROUP BY action";

    const result = await database.execute(sql.raw(query));

    return {
      creates: (result as any[]).find((r: any) => r.action === "create")?.count || 0,
      updates: (result as any[]).find((r: any) => r.action === "update")?.count || 0,
      deletes: (result as any[]).find((r: any) => r.action === "delete")?.count || 0,
      total: (result as any[]).reduce((sum: number, r: any) => sum + r.count, 0),
    };
  }

  /**
   * Obter usuários mais ativos
   */
  static async getTopUsers(limit: number = 10) {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT user_id, COUNT(*) as change_count
      FROM change_history
      GROUP BY user_id
      ORDER BY change_count DESC
      LIMIT ?
    `;

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      userId: row.user_id,
      changeCount: row.change_count,
    }));
  }

  /**
   * Obter entidades mais alteradas
   */
  static async getMostChangedEntities(
    entityType?: "product" | "sale",
    limit: number = 10
  ) {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = `
      SELECT entity_id, entity_type, COUNT(*) as change_count
      FROM change_history
      WHERE 1=1
    `;
    const params: any[] = [];

    if (entityType) {
      query += " AND entity_type = ?";
      params.push(entityType);
    }

    query += ` GROUP BY entity_id, entity_type
      ORDER BY change_count DESC
      LIMIT ?`;
    params.push(limit);

    const result = await database.execute(sql.raw(query));

    return (result as any[]).map((row: any) => ({
      entityId: row.entity_id,
      entityType: row.entity_type,
      changeCount: row.change_count,
    }));
  }
}
