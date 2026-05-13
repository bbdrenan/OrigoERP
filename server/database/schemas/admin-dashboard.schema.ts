import { pgTable, text, timestamp, integer, decimal, boolean, varchar, foreignKey, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Placeholder para users e companies - ajustar conforme seu schema real
const users = pgTable('users', { id: text('id').primaryKey() });
const companies = pgTable('companies', { id: text('id').primaryKey() });

// ============================================
// ADMIN MASTER TABLES
// ============================================

/**
 * Admin Users - Usuários com acesso ao Dashboard Admin Master
 * Apenas você e sua equipe de suporte
 */
export const adminUsers = pgTable(
  'admin_users',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().unique(),
    role: varchar('role', { length: 50 }).default('admin'), // super_admin, admin, support, analyst
    permissions: text('permissions').array().default([]),
    isActive: boolean('is_active').default(true),
    lastLogin: timestamp('last_login'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    userIdIdx: index('admin_users_user_id_idx').on(table.userId),
    roleIdx: index('admin_users_role_idx').on(table.role),
  })
);

/**
 * Planos - Definição dos planos (Free, Starter, Professional, Enterprise)
 * Gerenciado pelo Admin Master
 */
export const plans = pgTable(
  'plans',
  {
    id: text('id').primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    slug: varchar('slug', { length: 50 }).notNull().unique(),
    description: text('description'),
    monthlyPrice: decimal('monthly_price', { precision: 10, scale: 2 }).notNull(),
    annualPrice: decimal('annual_price', { precision: 10, scale: 2 }),
    
    // Limites do plano
    maxUsers: integer('max_users').notNull(), // -1 = ilimitado
    maxProducts: integer('max_products').notNull(),
    maxTransactionsPerMonth: integer('max_transactions_per_month').notNull(),
    maxReportsPerMonth: integer('max_reports_per_month').notNull(),
    
    // Funcionalidades
    hasAdvancedReports: boolean('has_advanced_reports').default(false),
    hasAIInsights: boolean('has_ai_insights').default(false),
    hasCustomBranding: boolean('has_custom_branding').default(false),
    hasAPIAccess: boolean('has_api_access').default(false),
    hasPrioritySupport: boolean('has_priority_support').default(false),
    
    // Status
    isActive: boolean('is_active').default(true),
    displayOrder: integer('display_order').default(0),
    
    // Timestamps
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    slugIdx: index('plans_slug_idx').on(table.slug),
    activeIdx: index('plans_active_idx').on(table.isActive),
  })
);

/**
 * Cupons Globais - Cupons criados pelo Admin Master
 * Podem ser aplicados por qualquer usuário
 */
export const globalCoupons = pgTable(
  'global_coupons',
  {
    id: text('id').primaryKey(),
    code: varchar('code', { length: 50 }).notNull().unique(),
    description: text('description'),
    
    // Desconto
    discountType: varchar('discount_type', { length: 20 }).notNull(), // percentage, fixed
    discountValue: decimal('discount_value', { precision: 10, scale: 2 }).notNull(),
    maxDiscountAmount: decimal('max_discount_amount', { precision: 10, scale: 2 }),
    
    // Limites
    maxUses: integer('max_uses'), // null = ilimitado
    maxUsesPerUser: integer('max_uses_per_user').default(1),
    currentUses: integer('current_uses').default(0),
    
    // Aplicabilidade
    applicablePlans: text('applicable_plans').array(), // null = todos
    minPurchaseAmount: decimal('min_purchase_amount', { precision: 10, scale: 2 }),
    
    // Datas
    startDate: timestamp('start_date').notNull(),
    expiryDate: timestamp('expiry_date').notNull(),
    
    // Status
    isActive: boolean('is_active').default(true),
    createdBy: text('created_by').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    codeIdx: index('global_coupons_code_idx').on(table.code),
    activeIdx: index('global_coupons_active_idx').on(table.isActive),
    expiryIdx: index('global_coupons_expiry_idx').on(table.expiryDate),
  })
);

/**
 * Histórico de Receitas - Todas as transações da plataforma
 * Para relatórios financeiros do Admin Master
 */
export const revenueLog = pgTable(
  'revenue_log',
  {
    id: text('id').primaryKey(),
    companyId: text('company_id').notNull(),
    userId: text('user_id').notNull(),
    planId: text('plan_id').notNull(),
    
    // Valores
    amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
    currency: varchar('currency', { length: 3 }).default('BRL'),
    
    // Desconto
    couponId: text('coupon_id'),
    discountAmount: decimal('discount_amount', { precision: 10, scale: 2 }).default('0'),
    
    // Detalhes
    transactionType: varchar('transaction_type', { length: 50 }).notNull(), // subscription, upgrade, downgrade, refund
    stripeTransactionId: varchar('stripe_transaction_id', { length: 255 }),
    status: varchar('status', { length: 20 }).default('pending'), // pending, completed, failed, refunded
    
    // Timestamps
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    companyIdIdx: index('revenue_log_company_id_idx').on(table.companyId),
    userIdIdx: index('revenue_log_user_id_idx').on(table.userId),
    planIdIdx: index('revenue_log_plan_id_idx').on(table.planId),
    statusIdx: index('revenue_log_status_idx').on(table.status),
    createdAtIdx: index('revenue_log_created_at_idx').on(table.createdAt),
  })
);

/**
 * Log de Atividades - Rastreamento de ações na plataforma
 * Para auditoria e relatórios
 */
export const activityLog = pgTable(
  'activity_log',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    companyId: text('company_id'),
    
    // Ação
    action: varchar('action', { length: 100 }).notNull(), // create, update, delete, view
    resource: varchar('resource', { length: 100 }).notNull(), // users, products, orders, etc
    resourceId: text('resource_id'),
    
    // Detalhes
    changes: text('changes'), // JSON stringified
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    
    // Status
    status: varchar('status', { length: 20 }).default('success'), // success, failure
    errorMessage: text('error_message'),
    
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    userIdIdx: index('activity_log_user_id_idx').on(table.userId),
    companyIdIdx: index('activity_log_company_id_idx').on(table.companyId),
    actionIdx: index('activity_log_action_idx').on(table.action),
    createdAtIdx: index('activity_log_created_at_idx').on(table.createdAt),
  })
);

// ============================================
// COMPANY DASHBOARD TABLES
// ============================================

/**
 * Company Admins - Usuários com acesso ao Dashboard de Empresa
 * Cada empresa tem seus próprios admins
 */
export const companyAdmins = pgTable(
  'company_admins',
  {
    id: text('id').primaryKey(),
    companyId: text('company_id').notNull(),
    userId: text('user_id').notNull(),
    role: varchar('role', { length: 50 }).notNull(), // owner, admin, manager, viewer
    permissions: text('permissions').array().default([]),
    isActive: boolean('is_active').default(true),
    lastLogin: timestamp('last_login'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    companyIdIdx: index('company_admins_company_id_idx').on(table.companyId),
    userIdIdx: index('company_admins_user_id_idx').on(table.userId),
    roleIdx: index('company_admins_role_idx').on(table.role),
  })
);

/**
 * Company Coupons - Cupons criados pela empresa para seus clientes
 * Cada empresa pode criar cupons internos
 */
export const companyCoupons = pgTable(
  'company_coupons',
  {
    id: text('id').primaryKey(),
    companyId: text('company_id').notNull(),
    code: varchar('code', { length: 50 }).notNull(),
    description: text('description'),
    
    // Desconto
    discountType: varchar('discount_type', { length: 20 }).notNull(), // percentage, fixed
    discountValue: decimal('discount_value', { precision: 10, scale: 2 }).notNull(),
    maxDiscountAmount: decimal('max_discount_amount', { precision: 10, scale: 2 }),
    
    // Limites
    maxUses: integer('max_uses'),
    maxUsesPerCustomer: integer('max_uses_per_customer').default(1),
    currentUses: integer('current_uses').default(0),
    
    // Datas
    startDate: timestamp('start_date').notNull(),
    expiryDate: timestamp('expiry_date').notNull(),
    
    // Status
    isActive: boolean('is_active').default(true),
    createdBy: text('created_by').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    companyIdIdx: index('company_coupons_company_id_idx').on(table.companyId),
    codeIdx: index('company_coupons_code_idx').on(table.companyId, table.code),
    activeIdx: index('company_coupons_active_idx').on(table.isActive),
  })
);

/**
 * Company Revenue - Receitas da empresa
 * Rastreamento de vendas e pagamentos por empresa
 */
export const companyRevenue = pgTable(
  'company_revenue',
  {
    id: text('id').primaryKey(),
    companyId: text('company_id').notNull(),
    customerId: text('customer_id'),
    
    // Valores
    amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
    currency: varchar('currency', { length: 3 }).default('BRL'),
    
    // Desconto
    couponId: text('coupon_id'),
    discountAmount: decimal('discount_amount', { precision: 10, scale: 2 }).default('0'),
    
    // Detalhes
    transactionType: varchar('transaction_type', { length: 50 }).notNull(), // sale, refund, adjustment
    description: text('description'),
    status: varchar('status', { length: 20 }).default('pending'), // pending, completed, failed, refunded
    
    // Timestamps
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    companyIdIdx: index('company_revenue_company_id_idx').on(table.companyId),
    customerIdIdx: index('company_revenue_customer_id_idx').on(table.customerId),
    statusIdx: index('company_revenue_status_idx').on(table.status),
    createdAtIdx: index('company_revenue_created_at_idx').on(table.createdAt),
  })
);

/**
 * Company Settings - Configurações de cada empresa
 * Personalizações e preferências
 */
export const companySettings = pgTable(
  'company_settings',
  {
    id: text('id').primaryKey(),
    companyId: text('company_id').notNull().unique(),
    
    // Branding
    logoUrl: text('logo_url'),
    primaryColor: varchar('primary_color', { length: 7 }),
    secondaryColor: varchar('secondary_color', { length: 7 }),
    
    // Configurações
    timezone: varchar('timezone', { length: 50 }).default('America/Sao_Paulo'),
    currency: varchar('currency', { length: 3 }).default('BRL'),
    language: varchar('language', { length: 5 }).default('pt-BR'),
    
    // Notificações
    emailNotifications: boolean('email_notifications').default(true),
    lowStockAlert: boolean('low_stock_alert').default(true),
    lowStockThreshold: integer('low_stock_threshold').default(10),
    
    // Integrações
    stripeConnectId: text('stripe_connect_id'),
    
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    companyIdIdx: index('company_settings_company_id_idx').on(table.companyId),
  })
);

// ============================================
// RELATIONS
// ============================================

export const adminUsersRelations = relations(adminUsers, ({ one }) => ({
  user: one(users, {
    fields: [adminUsers.userId],
    references: [users.id],
  }),
}));

export const companyAdminsRelations = relations(companyAdmins, ({ one }) => ({
  company: one(companies, {
    fields: [companyAdmins.companyId],
    references: [companies.id],
  }),
  user: one(users, {
    fields: [companyAdmins.userId],
    references: [users.id],
  }),
}));

export const plansRelations = relations(plans, ({ many }) => ({
  revenueLog: many(revenueLog),
}));

export const globalCouponsRelations = relations(globalCoupons, ({ many }) => ({
  revenueLog: many(revenueLog),
}));

export const revenueLogRelations = relations(revenueLog, ({ one }) => ({
  company: one(companies, {
    fields: [revenueLog.companyId],
    references: [companies.id],
  }),
  plan: one(plans, {
    fields: [revenueLog.planId],
    references: [plans.id],
  }),
  coupon: one(globalCoupons, {
    fields: [revenueLog.couponId],
    references: [globalCoupons.id],
  }),
}));

export const companyCouponsRelations = relations(companyCoupons, ({ one }) => ({
  company: one(companies, {
    fields: [companyCoupons.companyId],
    references: [companies.id],
  }),
}));

export const companyRevenueRelations = relations(companyRevenue, ({ one }) => ({
  company: one(companies, {
    fields: [companyRevenue.companyId],
    references: [companies.id],
  }),
}));

export const companySettingsRelations = relations(companySettings, ({ one }) => ({
  company: one(companies, {
    fields: [companySettings.companyId],
    references: [companies.id],
  }),
}));
