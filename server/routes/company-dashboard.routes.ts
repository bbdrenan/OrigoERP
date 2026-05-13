import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../database';
import { companyAdmins, companyCoupons, companyRevenue, companySettings } from '../database/schemas/admin-dashboard.schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';

const router = Router();

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Middleware para verificar se usuário é admin da empresa
 */
const requireCompanyAdmin = (req: Request, res: Response, next: NextFunction) => {
  const dashboardUser = (req as any).dashboardUser;
  const companyId = req.params.companyId || req.body.companyId;
  
  if (!dashboardUser?.id || !companyId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  if (dashboardUser.companyId !== companyId) {
    return res.status(403).json({ error: 'Forbidden: No access to this company' });
  }
  
  next();
};

// ============================================
// COMPANY ADMINS
// ============================================

/**
 * GET /api/company/:companyId/admins - Listar admins da empresa
 */
router.get('/:companyId/admins', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;

    const admins = await db.select().from(companyAdmins)
      .where(eq(companyAdmins.companyId, companyId));

    res.json({ data: admins });
  } catch (error) {
    console.error('Failed to fetch admins:', error);
    res.status(500).json({ error: 'Failed to fetch admins' });
  }
});

/**
 * POST /api/company/:companyId/admins - Adicionar novo admin
 */
router.post('/:companyId/admins', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;
    const { userId, role, permissions } = req.body;

    if (!userId || !role) {
      return res.status(400).json({ error: 'userId and role are required' });
    }

    const newAdmin = await db
      .insert(companyAdmins)
      .values({
        companyId,
        userId,
        role,
        permissions: permissions || [],
        isActive: true,
        createdAt: new Date(),
      })
      .returning();

    res.status(201).json(newAdmin[0]);
  } catch (error) {
    console.error('Failed to create admin:', error);
    res.status(500).json({ error: 'Failed to create admin' });
  }
});

// ============================================
// COMPANY COUPONS
// ============================================

/**
 * GET /api/company/:companyId/coupons - Listar cupons da empresa
 */
router.get('/:companyId/coupons', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;

    const coupons = await db.select().from(companyCoupons)
      .where(eq(companyCoupons.companyId, companyId));

    res.json({ data: coupons });
  } catch (error) {
    console.error('Failed to fetch coupons:', error);
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
});

/**
 * POST /api/company/:companyId/coupons - Criar novo cupom
 */
router.post('/:companyId/coupons', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;
    const { code, discountType, discountValue, maxUsage, expiresAt } = req.body;

    if (!code || !discountType || discountValue === undefined) {
      return res.status(400).json({ error: 'code, discountType, and discountValue are required' });
    }

    const newCoupon = await db
      .insert(companyCoupons)
      .values({
        companyId,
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
// COMPANY REVENUE
// ============================================

/**
 * GET /api/company/:companyId/revenue/summary - Resumo de receita da empresa
 */
router.get('/:companyId/revenue/summary', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;
    const { startDate, endDate } = req.query;

    let query = db.select().from(companyRevenue)
      .where(eq(companyRevenue.companyId, companyId));

    if (startDate) {
      query = query.where(gte(companyRevenue.createdAt, new Date(startDate as string)));
    }
    if (endDate) {
      query = query.where(lte(companyRevenue.createdAt, new Date(endDate as string)));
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
 * GET /api/company/:companyId/revenue/transactions - Listar transações da empresa
 */
router.get('/:companyId/revenue/transactions', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;
    const { page = 1, limit = 50, status } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = db.select().from(companyRevenue)
      .where(eq(companyRevenue.companyId, companyId));

    if (status) {
      query = query.where(eq(companyRevenue.status, status as string));
    }

    const transactions = await query
      .orderBy(desc(companyRevenue.createdAt))
      .limit(Number(limit))
      .offset(offset);

    const total = await db.select().from(companyRevenue)
      .where(eq(companyRevenue.companyId, companyId));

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
// COMPANY SETTINGS
// ============================================

/**
 * GET /api/company/:companyId/settings - Obter configurações da empresa
 */
router.get('/:companyId/settings', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;

    const settings = await db.select().from(companySettings)
      .where(eq(companySettings.companyId, companyId))
      .limit(1);

    if (!settings.length) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    res.json(settings[0]);
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

/**
 * PUT /api/company/:companyId/settings - Atualizar configurações da empresa
 */
router.put('/:companyId/settings', requireCompanyAdmin, async (req: Request, res: Response) => {
  try {
    const { companyId } = req.params;
    const { name, email, phone, address, website, logo } = req.body;

    const updatedSettings = await db
      .update(companySettings)
      .set({
        name,
        email,
        phone,
        address,
        website,
        logo,
        updatedAt: new Date(),
      })
      .where(eq(companySettings.companyId, companyId))
      .returning();

    if (!updatedSettings.length) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    res.json(updatedSettings[0]);
  } catch (error) {
    console.error('Failed to update settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
