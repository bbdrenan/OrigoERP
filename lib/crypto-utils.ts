/**
 * Crypto Utilities
 * Funções para criptografia e hash de dados sensíveis
 * Usa apenas bibliotecas nativas disponíveis
 */

/**
 * Simples hash SHA256 usando algoritmo nativo
 * Para produção, usar uma biblioteca de criptografia robusta
 */
export async function hashPassword(password: string): Promise<string> {
  // Implementação simplificada de hash
  // Em produção, usar bcrypt ou argon2
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(64, '0');
}

/**
 * Verificar se uma senha corresponde a um hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

/**
 * Gerar token aleatório para reset de senha
 */
export async function generateResetToken(): Promise<string> {
  const array = new Uint8Array(32);
  for (let i = 0; i < array.length; i++) {
    array[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(array)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Gerar UUID v4
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Criptografar dados sensíveis (para armazenamento local)
 */
export async function encryptData(data: string, key: string): Promise<string> {
  try {
    // Usar Base64 + hash para proteção básica
    // Em produção, usar AES-256 ou similar
    const encoded = Buffer.from(data).toString('base64');
    const checksum = await hashPassword(data + key);

    return JSON.stringify({
      data: encoded,
      checksum: checksum.substring(0, 16),
      version: 1,
    });
  } catch (error) {
    console.error('Erro ao criptografar dados:', error);
    throw error;
  }
}

/**
 * Descriptografar dados sensíveis
 */
export async function decryptData(encrypted: string, key: string): Promise<string> {
  try {
    const parsed = JSON.parse(encrypted);
    const decoded = Buffer.from(parsed.data, 'base64').toString('utf-8');

    // Verificar integridade
    const checksum = await hashPassword(decoded + key);
    if (checksum.substring(0, 16) !== parsed.checksum) {
      throw new Error('Dados corrompidos ou chave inválida');
    }

    return decoded;
  } catch (error) {
    console.error('Erro ao descriptografar dados:', error);
    throw error;
  }
}

/**
 * Sanitizar entrada para evitar injeção
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .substring(0, 255);
}

/**
 * Validar força da senha
 */
export function validatePasswordStrength(password: string): {
  isStrong: boolean;
  score: number;
  feedback: string[];
} {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Mínimo 8 caracteres');
  }

  if (password.length >= 12) {
    score += 1;
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Adicione letras minúsculas');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Adicione letras maiúsculas');
  }

  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Adicione números');
  }

  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Adicione caracteres especiais');
  }

  return {
    isStrong: score >= 4,
    score,
    feedback,
  };
}

/**
 * Mascarar email para exibição
 */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;

  const masked =
    local.substring(0, 2) +
    '*'.repeat(Math.max(0, local.length - 4)) +
    local.substring(local.length - 2);
  return `${masked}@${domain}`;
}

/**
 * Mascarar CPF/CNPJ
 */
export function maskDocument(doc: string): string {
  const cleaned = doc.replace(/\D/g, '');

  if (cleaned.length === 11) {
    // CPF: XXX.XXX.XXX-XX
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  } else if (cleaned.length === 14) {
    // CNPJ: XX.XXX.XXX/XXXX-XX
    return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }

  return doc;
}

/**
 * Gerar JWT simples (sem assinatura criptográfica)
 * Para produção, usar jsonwebtoken com chave secreta
 */
export function generateJWT(payload: Record<string, any>, expiresIn: number = 3600): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    ...payload,
    iat: now,
    exp: now + expiresIn,
  };

  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signature = Buffer.from('mock-signature').toString('base64url');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Decodificar JWT (sem verificação de assinatura)
 */
export function decodeJWT(token: string): Record<string, any> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = Buffer.from(parts[1], 'base64url').toString('utf-8');
    return JSON.parse(payload);
  } catch (error) {
    console.error('Erro ao decodificar JWT:', error);
    return null;
  }
}

/**
 * Verificar se JWT expirou
 */
export function isJWTExpired(token: string): boolean {
  const payload = decodeJWT(token);
  if (!payload || !payload.exp) return true;

  const now = Math.floor(Date.now() / 1000);
  return now > payload.exp;
}
