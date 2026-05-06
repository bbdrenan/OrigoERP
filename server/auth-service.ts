/**
 * Backend Authentication Service
 * Gerencia autenticação com email/senha e geração de tokens JWT
 */

import { User, InsertUser } from '../drizzle/schema';
import * as crypto from 'crypto';

// Simular bcrypt com crypto (em produção, usar bcrypt real)
export class AuthServiceBackend {
  /**
   * Hash de senha com salt
   */
  static hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto
      .pbkdf2Sync(password, salt, 1000, 64, 'sha512')
      .toString('hex');
    return `${salt}:${hash}`;
  }

  /**
   * Verificar senha
   */
  static verifyPassword(password: string, hashedPassword: string): boolean {
    const [salt, hash] = hashedPassword.split(':');
    const passwordHash = crypto
      .pbkdf2Sync(password, salt, 1000, 64, 'sha512')
      .toString('hex');
    return passwordHash === hash;
  }

  /**
   * Gerar JWT token (simples, sem biblioteca)
   */
  static generateToken(userId: number, expiresIn: number = 3600): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
    const payload = Buffer.from(
      JSON.stringify({
        userId,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + expiresIn,
      })
    ).toString('base64');

    const signature = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'secret-key')
      .update(`${header}.${payload}`)
      .digest('base64');

    return `${header}.${payload}.${signature}`;
  }

  /**
   * Verificar JWT token
   */
  static verifyToken(token: string): { userId: number } | null {
    try {
      const [header, payload, signature] = token.split('.');
      const expectedSignature = crypto
        .createHmac('sha256', process.env.JWT_SECRET || 'secret-key')
        .update(`${header}.${payload}`)
        .digest('base64');

      if (signature !== expectedSignature) {
        return null;
      }

      const decoded = JSON.parse(Buffer.from(payload, 'base64').toString());
      if (decoded.exp < Math.floor(Date.now() / 1000)) {
        return null; // Token expirado
      }

      return { userId: decoded.userId };
    } catch (error) {
      return null;
    }
  }

  /**
   * Gerar refresh token
   */
  static generateRefreshToken(userId: number): string {
    return this.generateToken(userId, 7 * 24 * 3600); // 7 dias
  }
}
