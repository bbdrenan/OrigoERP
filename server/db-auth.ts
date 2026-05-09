/**
 * Database functions for authentication
 */

import { eq } from 'drizzle-orm';
import { getDb } from './db';
import { users, InsertUser, User } from '../drizzle/schema';
import { AuthServiceBackend } from './auth-service';
import * as bcrypt from 'bcryptjs';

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

  await db.insert(users).values({
    email: data.email.toLowerCase(),
    name: data.name,
    openId,
    loginMethod: data.loginMethod,
    passwordHash: data.passwordHash,
    role: 'user',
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
 * Hash de senha
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Comparar senha
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Validar credenciais
 */
export async function validateCredentials(
  email: string,
  password: string
): Promise<{ user: User; tokens: { accessToken: string; refreshToken: string } } | null> {
  const user = await getUserByEmail(email);
  if (!user || !user.passwordHash) return null;

  // Verificar senha
  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) return null;

  // Gerar tokens
  const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
  const refreshToken = AuthServiceBackend.generateToken(user.id, 86400 * 7);

  // Atualizar último login
  await updateLastSignedIn(user.id);

  return {
    user,
    tokens: { accessToken, refreshToken },
  };
}
