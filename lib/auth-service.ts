/**
 * Authentication Service
 * Gerencia comunicação com API de autenticação
 */

import { AuthCredentials, AuthResponse, User, AuthError, AUTH_ERRORS } from '@/shared/auth-types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

class AuthService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  getRefreshToken(): string | null {
    return this.refreshToken;
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
  }

  /**
   * Validar força da senha
   */
  private validatePassword(password: string): boolean {
    // Mínimo 8 caracteres, pelo menos 1 maiúscula, 1 minúscula, 1 número
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  }

  /**
   * Validar email
   */
  private validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Login com email e senha
   */
  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    try {
      if (!this.validateEmail(credentials.email)) {
        throw new AuthError('INVALID_EMAIL', AUTH_ERRORS.INVALID_EMAIL, 400);
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email.toLowerCase(),
          password: credentials.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'INVALID_CREDENTIALS',
          error.message || AUTH_ERRORS.INVALID_CREDENTIALS,
          response.status
        );
      }

      const data: AuthResponse = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return data;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Registro com email e senha
   */
  async register(
    credentials: AuthCredentials & { name: string }
  ): Promise<AuthResponse> {
    try {
      if (!this.validateEmail(credentials.email)) {
        throw new AuthError('INVALID_EMAIL', AUTH_ERRORS.INVALID_EMAIL, 400);
      }

      if (!this.validatePassword(credentials.password)) {
        throw new AuthError('WEAK_PASSWORD', AUTH_ERRORS.WEAK_PASSWORD, 400);
      }

      if (!credentials.name || credentials.name.trim().length < 2) {
        throw new AuthError('INVALID_NAME', 'Nome deve ter pelo menos 2 caracteres', 400);
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email.toLowerCase(),
          password: credentials.password,
          name: credentials.name.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'UNKNOWN_ERROR',
          error.message || AUTH_ERRORS.UNKNOWN_ERROR,
          response.status
        );
      }

      const data: AuthResponse = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return data;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Login com Google
   */
  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'UNKNOWN_ERROR',
          error.message || AUTH_ERRORS.UNKNOWN_ERROR,
          response.status
        );
      }

      const data: AuthResponse = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return data;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Login com Apple
   */
  async loginWithApple(identityToken: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/apple`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identityToken }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'UNKNOWN_ERROR',
          error.message || AUTH_ERRORS.UNKNOWN_ERROR,
          response.status
        );
      }

      const data: AuthResponse = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return data;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Solicitar reset de senha
   */
  async requestPasswordReset(email: string): Promise<void> {
    try {
      if (!this.validateEmail(email)) {
        throw new AuthError('INVALID_EMAIL', AUTH_ERRORS.INVALID_EMAIL, 400);
      }

      const response = await fetch(`${API_BASE_URL}/auth/password-reset/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.toLowerCase() }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'UNKNOWN_ERROR',
          error.message || AUTH_ERRORS.UNKNOWN_ERROR,
          response.status
        );
      }
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Confirmar reset de senha
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      if (!this.validatePassword(newPassword)) {
        throw new AuthError('WEAK_PASSWORD', AUTH_ERRORS.WEAK_PASSWORD, 400);
      }

      const response = await fetch(`${API_BASE_URL}/auth/password-reset/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'UNKNOWN_ERROR',
          error.message || AUTH_ERRORS.UNKNOWN_ERROR,
          response.status
        );
      }
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Renovar access token usando refresh token
   */
  async refreshAccessToken(): Promise<AuthResponse> {
    try {
      if (!this.refreshToken) {
        throw new AuthError('INVALID_TOKEN', AUTH_ERRORS.INVALID_TOKEN, 401);
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (!response.ok) {
        this.clearTokens();
        throw new AuthError(
          'TOKEN_EXPIRED',
          AUTH_ERRORS.TOKEN_EXPIRED,
          response.status
        );
      }

      const data: AuthResponse = await response.json();
      this.setTokens(data.accessToken, data.refreshToken);
      return data;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      if (this.accessToken) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.accessToken}`,
          },
        });
      }
    } finally {
      this.clearTokens();
    }
  }

  /**
   * Obter usuário atual
   */
  async getCurrentUser(): Promise<User> {
    try {
      if (!this.accessToken) {
        throw new AuthError('INVALID_TOKEN', AUTH_ERRORS.INVALID_TOKEN, 401);
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Tentar renovar token
          await this.refreshAccessToken();
          return this.getCurrentUser();
        }
        throw new AuthError('USER_NOT_FOUND', AUTH_ERRORS.USER_NOT_FOUND, response.status);
      }

      const data: User = await response.json();
      return data;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }

  /**
   * Atualizar perfil do usuário
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      if (!this.accessToken) {
        throw new AuthError('INVALID_TOKEN', AUTH_ERRORS.INVALID_TOKEN, 401);
      }

      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new AuthError(
          error.code || 'UNKNOWN_ERROR',
          error.message || AUTH_ERRORS.UNKNOWN_ERROR,
          response.status
        );
      }

      const updatedUser: User = await response.json();
      return updatedUser;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw new AuthError('NETWORK_ERROR', AUTH_ERRORS.NETWORK_ERROR);
    }
  }
}

export const authService = new AuthService();
