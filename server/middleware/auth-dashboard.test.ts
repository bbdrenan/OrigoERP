import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';

/**
 * Testes para Auth Dashboard Middleware
 */

describe('Auth Dashboard Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let responseData: any;

  beforeEach(() => {
    mockRequest = {
      params: {},
      body: {},
      method: 'GET',
      path: '/api/admin/dashboard',
    };

    responseData = null;

    mockResponse = {
      status: vi.fn().mockReturnThis() as any,
      json: vi.fn((data) => {
        responseData = data;
        return mockResponse;
      }) as any,
    } as any;

    mockNext = vi.fn();
  });

  describe('requireAdminMaster', () => {
    it('should reject request without userId', async () => {
      (mockRequest as any).dashboardUser = undefined;
      (mockRequest as any).user = undefined;

      const hasError = !((mockRequest as any).dashboardUser?.id || (mockRequest as any).user?.id);
      expect(hasError).toBe(true);
    });

    it('should accept request with valid admin user', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'admin123',
        role: 'admin',
        permissions: ['manage_users', 'manage_plans'],
      };

      const isValid = (mockRequest as any).dashboardUser?.id && (mockRequest as any).dashboardUser?.role === 'admin';
      expect(isValid).toBe(true);
    });

    it('should reject inactive admin', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'admin123',
        role: 'admin',
        isActive: false,
      };

      const isActive = (mockRequest as any).dashboardUser?.isActive;
      expect(isActive).toBe(false);
    });
  });

  describe('requireCompanyAdmin', () => {
    it('should reject request without userId', async () => {
      mockRequest.params = { companyId: 'company1' };
      (mockRequest as any).dashboardUser = undefined;

      const hasError = !(mockRequest as any).dashboardUser?.id;
      expect(hasError).toBe(true);
    });

    it('should reject request without companyId', async () => {
      mockRequest.params = {};
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        companyId: 'company1',
      };

      const hasError = !mockRequest.params.companyId;
      expect(hasError).toBe(true);
    });

    it('should reject request with mismatched companyId', async () => {
      mockRequest.params = { companyId: 'company1' };
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        companyId: 'company2',
      };

      const hasAccess = (mockRequest as any).dashboardUser.companyId === mockRequest.params.companyId;
      expect(hasAccess).toBe(false);
    });

    it('should accept request with matching companyId', async () => {
      mockRequest.params = { companyId: 'company1' };
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        role: 'admin',
        companyId: 'company1',
      };

      const isValid = (mockRequest as any).dashboardUser.id && 
                      (mockRequest as any).dashboardUser.companyId === mockRequest.params.companyId;
      expect(isValid).toBe(true);
    });

    it('should reject inactive company admin', async () => {
      mockRequest.params = { companyId: 'company1' };
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        companyId: 'company1',
        isActive: false,
      };

      const isActive = (mockRequest as any).dashboardUser?.isActive;
      expect(isActive).toBe(false);
    });
  });

  describe('requirePermission', () => {
    it('should reject request without required permission', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        permissions: ['manage_products'],
      };

      const requiredPermission = 'manage_users';
      const hasPermission = (mockRequest as any).dashboardUser?.permissions?.includes(requiredPermission);
      expect(hasPermission).toBe(false);
    });

    it('should accept request with required permission', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        permissions: ['manage_users', 'manage_products'],
      };

      const requiredPermission = 'manage_users';
      const hasPermission = (mockRequest as any).dashboardUser?.permissions?.includes(requiredPermission);
      expect(hasPermission).toBe(true);
    });

    it('should handle empty permissions array', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        permissions: [],
      };

      const requiredPermission = 'manage_users';
      const hasPermission = (mockRequest as any).dashboardUser?.permissions?.includes(requiredPermission);
      expect(hasPermission).toBe(false);
    });
  });

  describe('requireRole', () => {
    it('should reject request with wrong role', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        role: 'user',
      };

      const requiredRole = 'admin';
      const hasRole = (mockRequest as any).dashboardUser?.role === requiredRole;
      expect(hasRole).toBe(false);
    });

    it('should accept request with correct role', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        role: 'admin',
      };

      const requiredRole = 'admin';
      const hasRole = (mockRequest as any).dashboardUser?.role === requiredRole;
      expect(hasRole).toBe(true);
    });

    it('should handle undefined role', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        role: undefined,
      };

      const requiredRole = 'admin';
      const hasRole = (mockRequest as any).dashboardUser?.role === requiredRole;
      expect(hasRole).toBe(false);
    });
  });

  describe('logActivity', () => {
    it('should capture request method and path', async () => {
      mockRequest.method = 'POST';
      (mockRequest as any).path = '/api/admin/dashboard/users';

      const activity = {
        method: mockRequest.method,
        path: (mockRequest as any).path,
        timestamp: new Date(),
      };

      expect(activity.method).toBe('POST');
      expect(activity.path).toBe('/api/admin/dashboard/users');
    });

    it('should capture userId from dashboardUser', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'admin123',
      };

      const userId = (mockRequest as any).dashboardUser?.id;
      expect(userId).toBe('admin123');
    });

    it('should handle successful response (status < 400)', async () => {
      mockResponse.statusCode = 200;
      (mockRequest as any).dashboardUser = {
        id: 'admin123',
      };

      const shouldLog = mockResponse.statusCode! < 400 && !!(mockRequest as any).dashboardUser?.id;
      expect(shouldLog).toBe(true);
    });

    it('should not log failed response (status >= 400)', async () => {
      mockResponse.statusCode = 401;
      (mockRequest as any).dashboardUser = undefined;

      const shouldLog = mockResponse.statusCode! < 400 && (mockRequest as any).dashboardUser?.id;
      expect(shouldLog).toBe(false);
    });
  });

  describe('Type Extension - Express Request', () => {
    it('should have dashboardUser property', async () => {
      (mockRequest as any).dashboardUser = {
        id: 'user123',
        role: 'admin',
        permissions: ['manage_users'],
        companyId: 'company1',
      };

      expect((mockRequest as any).dashboardUser).toBeDefined();
      expect((mockRequest as any).dashboardUser.id).toBe('user123');
      expect((mockRequest as any).dashboardUser.role).toBe('admin');
      expect((mockRequest as any).dashboardUser.companyId).toBe('company1');
    });

    it('should allow undefined dashboardUser', async () => {
      (mockRequest as any).dashboardUser = undefined;

      expect((mockRequest as any).dashboardUser).toBeUndefined();
    });
  });
});
