import { getDb } from "./db";
import { sql } from "drizzle-orm";

/**
 * Serviço de exportação de dados
 */
export class ExportService {
  /**
   * Exportar histórico para CSV
   */
  static async exportHistoryToCSV(
    startDate?: Date,
    endDate?: Date,
    entityType?: "product" | "sale"
  ): Promise<string> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = "SELECT * FROM change_history WHERE 1=1";

    if (startDate) {
      query += ` AND timestamp >= '${startDate.toISOString()}'`;
    }

    if (endDate) {
      query += ` AND timestamp <= '${endDate.toISOString()}'`;
    }

    if (entityType) {
      query += ` AND entity_type = '${entityType}'`;
    }

    query += " ORDER BY timestamp DESC";

    const result = await database.execute(sql.raw(query));

    // Criar CSV
    let csv = "ID,Usuário,Tipo,ID Entidade,Ação,Campos Alterados,Data/Hora\n";

    (result as any[]).forEach((row: any) => {
      const changedFields = JSON.parse(row.changed_fields || "[]").join("; ");
      csv += `"${row.id}","${row.user_id}","${row.entity_type}","${row.entity_id}","${row.action}","${changedFields}","${row.timestamp}"\n`;
    });

    return csv;
  }

  /**
   * Exportar produtos para CSV
   */
  static async exportProductsToCSV(): Promise<string> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = "SELECT id, name, sku, price, quantity, created_at FROM products ORDER BY name";

    const result = await database.execute(sql.raw(query));

    let csv = "ID,Nome,SKU,Preço,Quantidade,Data Criação\n";

    (result as any[]).forEach((row: any) => {
      csv += `"${row.id}","${row.name}","${row.sku}","${row.price}","${row.quantity}","${row.created_at}"\n`;
    });

    return csv;
  }

  /**
   * Exportar vendas para CSV
   */
  static async exportSalesToCSV(startDate?: Date, endDate?: Date): Promise<string> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = `
      SELECT s.id, s.product_id, p.name as product_name, s.quantity, s.total_price, s.created_at
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE 1=1
    `;

    if (startDate) {
      query += ` AND s.created_at >= '${startDate.toISOString()}'`;
    }

    if (endDate) {
      query += ` AND s.created_at <= '${endDate.toISOString()}'`;
    }

    query += " ORDER BY s.created_at DESC";

    const result = await database.execute(sql.raw(query));

    let csv = "ID,Produto,Quantidade,Total,Data\n";

    (result as any[]).forEach((row: any) => {
      csv += `"${row.id}","${row.product_name}","${row.quantity}","${row.total_price}","${row.created_at}"\n`;
    });

    return csv;
  }

  /**
   * Exportar histórico para PDF
   */
  static async exportHistoryToPDF(
    startDate?: Date,
    endDate?: Date,
    entityType?: "product" | "sale"
  ): Promise<Buffer> {
    // Usar PDFKit para gerar PDF
    const PDFDocument = require("pdfkit");
    const doc = new PDFDocument();

    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    let query = "SELECT * FROM change_history WHERE 1=1";

    if (startDate) {
      query += ` AND timestamp >= '${startDate.toISOString()}'`;
    }

    if (endDate) {
      query += ` AND timestamp <= '${endDate.toISOString()}'`;
    }

    if (entityType) {
      query += ` AND entity_type = '${entityType}'`;
    }

    query += " ORDER BY timestamp DESC LIMIT 1000";

    const result = await database.execute(sql.raw(query));

    // Adicionar título
    doc.fontSize(20).text("Histórico de Mudanças", { underline: true });
    doc.moveDown();

    // Adicionar filtros aplicados
    doc.fontSize(10).text(`Período: ${startDate?.toLocaleDateString()} a ${endDate?.toLocaleDateString()}`);
    if (entityType) {
      doc.text(`Tipo: ${entityType}`);
    }
    doc.moveDown();

    // Adicionar tabela
    doc.fontSize(9);

    (result as any[]).forEach((row: any) => {
      const changedFields = JSON.parse(row.changed_fields || "[]").join(", ");
      doc.text(`${row.timestamp} - ${row.user_id} (${row.action})`);
      doc.text(`  Entidade: ${row.entity_type} #${row.entity_id}`);
      doc.text(`  Campos: ${changedFields}`);
      doc.moveDown(0.5);
    });

    // Converter para buffer
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
      doc.end();
    });
  }

  /**
   * Exportar relatório de vendas
   */
  static async exportSalesReport(startDate: Date, endDate: Date): Promise<string> {
    const database = await getDb();
    if (!database) throw new Error("Database not initialized");

    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as total_sales,
        SUM(total_price) as total_revenue,
        AVG(total_price) as average_sale
      FROM sales
      WHERE created_at >= ? AND created_at <= ?
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    const result = await database.execute(sql.raw(query));

    let csv = "Data,Total de Vendas,Faturamento Total,Ticket Médio\n";

    (result as any[]).forEach((row: any) => {
      csv += `"${row.date}","${row.total_sales}","${row.total_revenue}","${row.average_sale}"\n`;
    });

    return csv;
  }
}
