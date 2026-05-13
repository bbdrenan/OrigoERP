import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../database';
import { adminUsers, plans, globalCoupons, revenueLog, activityLog } from '../database/schemas/admin-dashboard.schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';

const router = Router();

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Middleware para verificar se usuário é admin
 */
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const dashboardUser = (req as any).dashboardUser;
  if (!dashboardUser?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// ============================================
// ADMIN USERS
// ============================================

/**
 * GET /api/admin/dashboard/users - Listar todos os usuários da plataforma
 */
router.get('/users', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, role, isActive } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = db.select().from(adminUsers);
    
    if (role) {
      query = query.where(eq(adminUsers.role, role as string));
    }
    if (isActive !== undefined) {
      query = query.where(eq(adminUsers.isActive, isActive === 'true'));
    }

    const users = await query.limit(Number(limit)).offset(offset);
    const total = await db.select().from(adminUsers);

    res.json({
      data: users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: total.length,
        pages: Math.ceil(total.length / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Failed to fetch admin users:', error);
    res.status(500).json({ error: 'Failed to fetch admin users' });
  }
});

/**
 * POST /api/admin/dashboard/users - Criar novo admin
 */
router.post('/users', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { userId, role, permissions } = req.body;

    if (!userId || !role) {
      return res.status(400).json({ error: 'userId and role are required' });
    }

    const newAdmin = await db
      .insert(adminUsers)
      .values({
        userId,
        role,
        permissions: permissions || [],
        isActive: true,
        createdAt: new Date(),
      })
      .returning();

    res.status(201).json(newAdmin[0]);
  } catch (error) {
    console.error('Failed to create admin user:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
});

// ============================================
// PLANS
// ============================================

/**
 * GET /api/admin/dashboard/plans - Listar todos os planos
 */
router.get('/plans', requireAdmin, async (req: Request, res: Response) => {
  try {
    const allPlans = await db.select().from(plans);
    res.json({ data: allPlans });
  } catch (error) {
    console.error('Failed to fetch plans:', error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

/**
 * POST /api/admin/dashboard/plans - Criar novo plano
 */
router.post('/plans', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { name, description, price, features, monthlyLimit, isActive } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: 'name and price are required' });
    }

    const newPlan = await db
      .insert(plans)
      .values({
        name,
        description,
        price: Number(price),
        features: features || [],
        monthlyLimit: monthlyLimit || null,
        isActive: isActive !== false,
        createdAt: new Date(),
      })
      .returning();

    res.status(201).json(newPlan[0]);
  } catch (error) {
    console.error('Failed to create plan:', error);
    res.status(500).json({ error: 'Failed to create plan' });
  }
});

// ============================================
// COUPONS
// ============================================

/**
 * GET /api/admin/dashboard/coupons - Listar cupons globais
 */
router.get('/coupons', requireAdmin, async (req: Request, res: Response) => {
  try {
    const coupons = await db.select().from(globalCoupons);
    res.json({ data: coupons });
  } catch (error) {
    console.error('Failed to fetch coupons:', error);
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
});

/**
 * POST /api/admin/dashboard/coupons - Criar novo cupom
 */
router.post('/coupons', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { code, discountType, discountValue, maxUsage, expiresAt } = req.body;

    if (!code || !discountType || discountValue === undefined) {
      return res.status(400).json({ error: 'code, discountType, and discountValue are required' });
    }

    const newCoupon = await db
      .insert(globalCoupons)
      .values({
        code,
        discountType,
        discountValue: Number(discountValue),
        maxUsage: maxUsage || null,
        usageCount: 0,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: true,
        createdAt: new Date(),
      })
      .returning();

    res.status(201).json(newCoupon[0]);
  } catch (error) {
    console.error('Failed to create coupon:', error);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

// ============================================
// REVENUE
// ============================================

/**
 * GET /api/admin/dashboard/revenue/summary - Resumo de receita
 */
router.get('/revenue/summary', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    let query = db.select().from(revenueLog);

    if (startDate) {
      query = query.where(gte(revenueLog.createdAt, new Date(startDate as string)));
    }
    if (endDate) {
      query = query.where(lte(revenueLog.createdAt, new Date(endDate as string)));
    }

    const revenues = await query;

    const summary = {
      totalRevenue: revenues.reduce((sum: number, r: any) => sum + Number(r.amount), 0),
      totalRefunds: revenues
        .filter((r: any) => r.status === 'refunded')
        .reduce((sum: number, r: any) => sum + Number(r.amount), 0),
      totalTransactions: revenues.length,
      completedTransactions: revenues.filter((r: any) => r.status === 'completed').length,
      failedTransactions: revenues.filter((r: any) => r.status === 'failed').length,
    };

    res.json(summary);
  } catch (error) {
    console.error('Failed to fetch revenue summary:', error);
    res.status(500).json({ error: 'Failed to fetch revenue summary' });
  }
});

/**
 * GET /api/admin/dashboard/revenue/transactions - Listar transações
 */
router.get('/revenue/transactions', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = db.select().from(revenueLog);

    if (status) {
      query = query.where(eq(revenueLog.status, status as string));
    }

    const transactions = await query
      .orderBy(desc(revenueLog.createdAt))
      .limit(Number(limit))
      .offset(offset);

    const total = await db.select().from(revenueLog);

    res.json({
      data: transactions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: total.length,
        pages: Math.ceil(total.length / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Failed to fetch transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// ============================================
// ACTIVITY LOG
// ============================================

/**
 * GET /api/admin/dashboard/activities - Listar atividades
 */
router.get('/activities', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, userId } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = db.select().from(activityLog);

    if (userId) {
      query = query.where(eq(activityLog.userId, userId as string));
    }

    const activities = await query
      .orderBy(desc(activityLog.createdAt))
      .limit(Number(limit))
      .offset(offset);

    const total = await db.select().from(activityLog);

    res.json({
      data: activities,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: total.length,
        pages: Math.ceil(total.length / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Failed to fetch activities:', error);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

export default router;
