/**
 * Database functions for authentication
 */

import { eq } from 'drizzle-orm';
import { getDb } from './db';
import { users, InsertUser, User } from '../drizzle/schema';
import { AuthServiceBackend } from './auth-service';

/**
 * Buscar usuário por email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);

  return result[0] || null;
}

/**
 * Buscar usuário por ID
 */
export async function getUserById(id: number): Promise<User | null> {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  return result[0] || null;
}

/**
 * Criar novo usuário
 */
export async function createUser(data: {
  email: string;
  name: string;
  passwordHash: string | null;
  loginMethod: string;
}): Promise<User> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Gerar um openId único (simples)
  const openId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const result = await db.insert(users).values({
    email: data.email.toLowerCase(),
    name: data.name,
    openId,
    loginMethod: data.loginMethod,
    role: 'user',
    // Nota: passwordHash não existe na schema atual
    // Você precisará adicionar essa coluna ao schema
  });

  const user = await getUserByEmail(data.email);
  if (!user) throw new Error('Failed to create user');

  return user;
}

/**
 * Atualizar último login
 */
export async function updateLastSignedIn(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({ lastSignedIn: new Date() })
    .where(eq(users.id, userId));
}

/**
 * Validar credenciais
 */
export async function validateCredentials(
  email: string,
  password: string
): Promise<{ user: User; tokens: { accessToken: string; refreshToken: string } } | null> {
  const user = await getUserByEmail(email);
  if (!user) return null;

  // Nota: Isso não vai funcionar até você adicionar passwordHash à schema
  // Por enquanto, retornar null
  return null;
}
