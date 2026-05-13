import { Request, Response, NextFunction } from 'express';
import { db } from '../database';
import { adminUsers, companyAdmins } from '../database/schemas/admin-dashboard.schema';
import { eq } from 'drizzle-orm';

/**
 * Estender tipo Request para incluir dados do usuário
 */
declare global {
  namespace Express {
    interface Request {
      dashboardUser?: {
        id: string;
        role: string;
        permissions: string[];
        companyId?: string;
      };
    }
  }
}

/**
 * Middleware para verificar se usuário é admin master
 */
export const requireAdminMaster = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const dashboardUser = (req as any).dashboardUser;
    const userId = dashboardUser?.id || ((req as any).user as any)?.id?.toString();
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verificar se usuário é admin master
    const adminUser = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.userId, userId))
      .limit(1);

    if (!adminUser.length || !adminUser[0].isActive) {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    // Adicionar informações do admin ao request
    (req as any).dashboardUser = {
      id: userId,
      role: adminUser[0].role,
      permissions: adminUser[0].permissions || [],
    };

    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Middleware para verificar se usuário é admin da empresa
 */
export const requireCompanyAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const dashboardUser = (req as any).dashboardUser;
    const userId = dashboardUser?.id || ((req as any).user as any)?.id?.toString();
    const companyId = req.params.companyId || req.body.companyId;

    if (!userId || !companyId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verificar se usuário é admin desta empresa
    const companyAdmin = await db
      .select()
      .from(companyAdmins)
      .where(eq(companyAdmins.userId, userId))
      .limit(1);

    if (!companyAdmin.length || !companyAdmin[0].isActive) {
      return res.status(403).json({ error: 'Forbidden: Company admin access required' });
    }

    // Verificar se o admin tem acesso a esta empresa
    if (companyAdmin[0].companyId !== companyId) {
      return res.status(403).json({ error: 'Forbidden: No access to this company' });
    }

    // Adicionar informações do admin ao request
    (req as any).dashboardUser = {
      id: userId,
      role: companyAdmin[0].role,
      permissions: companyAdmin[0].permissions || [],
      companyId: companyAdmin[0].companyId,
    };

    next();
  } catch (error) {
    console.error('Company admin auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Middleware para verificar permissões específicas
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const dashboardUser = (req as any).dashboardUser;
    if (!dashboardUser?.permissions.includes(permission)) {
      return res.status(403).json({ error: `Forbidden: ${permission} permission required` });
    }
    next();
  };
};

/**
 * Middleware para verificar role específico
 */
export const requireRole = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const dashboardUser = (req as any).dashboardUser;
    if (dashboardUser?.role !== role) {
      return res.status(403).json({ error: `Forbidden: ${role} role required` });
    }
    next();
  };
};

/**
 * Middleware para log de atividades
 */
export const logActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Capturar informações da requisição
  const originalSend = res.send;

  res.send = function (data: any) {
    // Log será feito após a resposta
    const statusCode = res.statusCode;
    const dashboardUser = (req as any).dashboardUser;
    const userId = dashboardUser?.id || ((req as any).user as any)?.id?.toString();
    const method = req.method;
    const path = req.path;

    if (userId && statusCode < 400) {
      // TODO: Registrar atividade bem-sucedida no banco de dados
      console.log(`[Activity] User ${userId} - ${method} ${path} - Status ${statusCode}`);
    }

    return originalSend.call(this, data);
  };

  next();
};

export default {
  requireAdminMaster,
  requireCompanyAdmin,
  requirePermission,
  requireRole,
  logActivity,
};
