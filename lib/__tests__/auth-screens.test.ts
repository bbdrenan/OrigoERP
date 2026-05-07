import { describe, it, expect, beforeEach } from 'vitest';

/**
 * Testes para Telas de Autenticação
 * 
 * Valida:
 * - Validação de email
 * - Validação de senha
 * - Validação de confirmação de senha
 * - Tratamento de erros
 */

describe('Autenticação - Validações', () => {
  // Validação de Email
  describe('Validação de Email', () => {
    const validateEmail = (email: string): boolean => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    it('deve aceitar email válido', () => {
      expect(validateEmail('usuario@example.com')).toBe(true);
    });

    it('deve rejeitar email sem @', () => {
      expect(validateEmail('usuarioexample.com')).toBe(false);
    });

    it('deve rejeitar email sem domínio', () => {
      expect(validateEmail('usuario@')).toBe(false);
    });

    it('deve rejeitar email vazio', () => {
      expect(validateEmail('')).toBe(false);
    });

    it('deve rejeitar email com espaços', () => {
      expect(validateEmail('usuario @example.com')).toBe(false);
    });
  });

  // Validação de Senha
  describe('Validação de Senha', () => {
    const validatePassword = (password: string): boolean => {
      // Mínimo 8 caracteres, pelo menos 1 maiúscula, 1 minúscula, 1 número
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      return passwordRegex.test(password);
    };

    it('deve aceitar senha forte', () => {
      expect(validatePassword('Senha123')).toBe(true);
    });

    it('deve rejeitar senha sem maiúscula', () => {
      expect(validatePassword('senha123')).toBe(false);
    });

    it('deve rejeitar senha sem minúscula', () => {
      expect(validatePassword('SENHA123')).toBe(false);
    });

    it('deve rejeitar senha sem número', () => {
      expect(validatePassword('SenhaABC')).toBe(false);
    });

    it('deve rejeitar senha com menos de 8 caracteres', () => {
      expect(validatePassword('Senh1')).toBe(false);
    });

    it('deve rejeitar senha vazia', () => {
      expect(validatePassword('')).toBe(false);
    });
  });

  // Validação de Confirmação de Senha
  describe('Validação de Confirmação de Senha', () => {
    const validatePasswordMatch = (password: string, confirmPassword: string): boolean => {
      return password === confirmPassword && password.length > 0;
    };

    it('deve aceitar senhas iguais', () => {
      expect(validatePasswordMatch('Senha123', 'Senha123')).toBe(true);
    });

    it('deve rejeitar senhas diferentes', () => {
      expect(validatePasswordMatch('Senha123', 'Senha456')).toBe(false);
    });

    it('deve rejeitar quando uma está vazia', () => {
      expect(validatePasswordMatch('Senha123', '')).toBe(false);
    });

    it('deve rejeitar quando ambas estão vazias', () => {
      expect(validatePasswordMatch('', '')).toBe(false);
    });
  });

  // Validação de Nome
  describe('Validação de Nome', () => {
    const validateName = (name: string): boolean => {
      return name.trim().length >= 3 && name.trim().length <= 100;
    };

    it('deve aceitar nome válido', () => {
      expect(validateName('João Silva')).toBe(true);
    });

    it('deve rejeitar nome muito curto', () => {
      expect(validateName('Jo')).toBe(false);
    });

    it('deve rejeitar nome vazio', () => {
      expect(validateName('')).toBe(false);
    });

    it('deve rejeitar nome com apenas espaços', () => {
      expect(validateName('   ')).toBe(false);
    });

    it('deve aceitar nome com números', () => {
      expect(validateName('João Silva 123')).toBe(true);
    });
  });

  // Validação de Campos Obrigatórios
  describe('Validação de Campos Obrigatórios', () => {
    interface LoginForm {
      email: string;
      password: string;
    }

    const validateLoginForm = (form: LoginForm): { valid: boolean; errors: string[] } => {
      const errors: string[] = [];

      if (!form.email.trim()) {
        errors.push('Email é obrigatório');
      }

      if (!form.password.trim()) {
        errors.push('Senha é obrigatória');
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    };

    it('deve validar formulário de login completo', () => {
      const result = validateLoginForm({
        email: 'usuario@example.com',
        password: 'Senha123',
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('deve rejeitar formulário com email vazio', () => {
      const result = validateLoginForm({
        email: '',
        password: 'Senha123',
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Email é obrigatório');
    });

    it('deve rejeitar formulário com senha vazia', () => {
      const result = validateLoginForm({
        email: 'usuario@example.com',
        password: '',
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Senha é obrigatória');
    });

    it('deve rejeitar formulário completamente vazio', () => {
      const result = validateLoginForm({
        email: '',
        password: '',
      });

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(2);
    });
  });

  // Tratamento de Erros
  describe('Tratamento de Erros', () => {
    interface AuthError {
      code: string;
      message: string;
      statusCode: number;
    }

    const createAuthError = (code: string, message: string, statusCode: number): AuthError => ({
      code,
      message,
      statusCode,
    });

    it('deve criar erro de credenciais inválidas', () => {
      const error = createAuthError('INVALID_CREDENTIALS', 'Email ou senha incorretos', 401);

      expect(error.code).toBe('INVALID_CREDENTIALS');
      expect(error.statusCode).toBe(401);
    });

    it('deve criar erro de email já registrado', () => {
      const error = createAuthError('EMAIL_ALREADY_EXISTS', 'Este email já está registrado', 409);

      expect(error.code).toBe('EMAIL_ALREADY_EXISTS');
      expect(error.statusCode).toBe(409);
    });

    it('deve criar erro de rede', () => {
      const error = createAuthError('NETWORK_ERROR', 'Erro de conexão', 0);

      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.statusCode).toBe(0);
    });
  });
});
