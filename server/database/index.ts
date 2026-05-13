import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

let _db: any = null;
let _connection: any = null;

/**
 * Inicializar conexão com banco de dados
 */
async function initDb() {
  if (!_db) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set');
    }

    try {
      _connection = await mysql.createConnection(process.env.DATABASE_URL);
      _db = drizzle(_connection);
    } catch (error) {
      console.error('[Database] Failed to connect:', error);
      throw error;
    }
  }

  return _db;
}

/**
 * Obter instância do banco de dados (síncrono)
 */
export function getDb() {
  if (!_db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return _db;
}

/**
 * Exportar db como singleton
 */
export const db = {
  select: () => getDb().select(),
  insert: (table: any) => getDb().insert(table),
  update: (table: any) => getDb().update(table),
  delete: (table: any) => getDb().delete(table),
};

// Inicializar banco de dados na importação
initDb().catch((error) => {
  console.error('[Database] Initialization failed:', error);
  process.exit(1);
});

export default db;
