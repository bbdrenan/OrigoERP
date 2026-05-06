/**
 * Authentication Types
 * Tipos para sistema de autenticação e segurança
 */

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  businessName?: string;
  businessSize?: 'mei' | 'me' | 'epp';
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface OAuthProvider {
  type: 'google' | 'apple';
  id: string;
  email: string;
  name: string;
  avatar?: string;
  accessToken: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface AuthContextType extends AuthState {
  login: (credentials: AuthCredentials | OAuthProvider) => Promise<void>;
  register: (credentials: AuthCredentials & { name: string }) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  loginWithApple: (identityToken: string) => Promise<void>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export class AuthError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Credenciais inválidas',
  USER_NOT_FOUND: 'Usuário não encontrado',
  USER_ALREADY_EXISTS: 'Usuário já existe',
  INVALID_EMAIL: 'Email inválido',
  WEAK_PASSWORD: 'Senha muito fraca',
  TOKEN_EXPIRED: 'Token expirado',
  INVALID_TOKEN: 'Token inválido',
  NETWORK_ERROR: 'Erro de conexão',
  UNKNOWN_ERROR: 'Erro desconhecido',
};
