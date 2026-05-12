import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  passwordHash: text("passwordHash"), // Para autenticação com email/senha
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================
// EMPRESA E ACESSO
// ============================================

export const businesses = mysqlTable("businesses", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  cnpj: varchar("cnpj", { length: 18 }),
  size: mysqlEnum("size", ["mei", "me", "epp"]).notNull(),
  businessType: varchar("businessType", { length: 100 }),
  currency: varchar("currency", { length: 3 }).default("BRL"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = typeof businesses.$inferInsert;

export const businessUsers = mysqlTable("business_users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["admin", "manager", "seller", "viewer"]).default("viewer").notNull(),
  permissions: text("permissions"), // JSON array of permissions
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BusinessUser = typeof businessUsers.$inferSelect;
export type InsertBusinessUser = typeof businessUsers.$inferInsert;

// ============================================
// SINCRONIZAÇÃO E BACKUP
// ============================================

export const syncLog = mysqlTable("sync_log", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  userId: int("userId").notNull(),
  deviceId: varchar("deviceId", { length: 100 }),
  action: varchar("action", { length: 50 }).notNull(), // create, update, delete
  entityType: varchar("entityType", { length: 50 }).notNull(), // product, sale, customer, etc
  entityId: varchar("entityId", { length: 36 }).notNull(),
  changes: text("changes"), // JSON with before/after values
  status: mysqlEnum("status", ["pending", "synced", "failed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type SyncLog = typeof syncLog.$inferSelect;
export type InsertSyncLog = typeof syncLog.$inferInsert;

export const backups = mysqlTable("backups", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  userId: int("userId").notNull(),
  backupUrl: text("backupUrl"),
  size: int("size"), // em bytes
  status: mysqlEnum("status", ["pending", "completed", "failed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Backup = typeof backups.$inferSelect;
export type InsertBackup = typeof backups.$inferInsert;

// ============================================
// AUDITORIA
// ============================================

export const auditLog = mysqlTable("audit_log", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 50 }).notNull(),
  entityId: varchar("entityId", { length: 36 }),
  oldValue: text("oldValue"), // JSON
  newValue: text("newValue"), // JSON
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLog.$inferSelect;
export type InsertAuditLog = typeof auditLog.$inferInsert;

// ============================================
// CONTAS A PAGAR/RECEBER
// ============================================

export const accountsReceivable = mysqlTable("accounts_receivable", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  customerId: varchar("customerId", { length: 36 }),
  saleId: varchar("saleId", { length: 36 }),
  description: varchar("description", { length: 255 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("dueDate").notNull(),
  status: mysqlEnum("status", ["pending", "partial", "paid", "overdue", "cancelled"]).default("pending"),
  paymentDate: timestamp("paymentDate"),
  paidAmount: decimal("paidAmount", { precision: 10, scale: 2 }).default("0"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AccountsReceivable = typeof accountsReceivable.$inferSelect;
export type InsertAccountsReceivable = typeof accountsReceivable.$inferInsert;

export const accountsPayable = mysqlTable("accounts_payable", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  supplierId: varchar("supplierId", { length: 36 }),
  purchaseId: varchar("purchaseId", { length: 36 }),
  description: varchar("description", { length: 255 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dueDate: timestamp("dueDate").notNull(),
  status: mysqlEnum("status", ["pending", "partial", "paid", "overdue", "cancelled"]).default("pending"),
  paymentDate: timestamp("paymentDate"),
  paidAmount: decimal("paidAmount", { precision: 10, scale: 2 }).default("0"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AccountsPayable = typeof accountsPayable.$inferSelect;
export type InsertAccountsPayable = typeof accountsPayable.$inferInsert;

// ============================================
// FORNECEDORES
// ============================================

export const suppliers = mysqlTable("suppliers", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  cnpj: varchar("cnpj", { length: 18 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  zipCode: varchar("zipCode", { length: 10 }),
  paymentTerms: varchar("paymentTerms", { length: 100 }),
  averageDeliveryDays: int("averageDeliveryDays"),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;

export const purchases = mysqlTable("purchases", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  supplierId: varchar("supplierId", { length: 36 }).notNull(),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "received", "cancelled"]).default("pending"),
  expectedDelivery: timestamp("expectedDelivery"),
  actualDelivery: timestamp("actualDelivery"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = typeof purchases.$inferInsert;

export const purchaseItems = mysqlTable("purchase_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  purchaseId: varchar("purchaseId", { length: 36 }).notNull(),
  productId: varchar("productId", { length: 36 }).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PurchaseItem = typeof purchaseItems.$inferSelect;
export type InsertPurchaseItem = typeof purchaseItems.$inferInsert;

// ============================================
// DOCUMENTOS FISCAIS
// ============================================

export const invoices = mysqlTable("invoices", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  saleId: varchar("saleId", { length: 36 }),
  number: varchar("number", { length: 50 }).notNull(),
  series: varchar("series", { length: 10 }),
  type: mysqlEnum("type", ["nfe", "rps", "receipt"]).notNull(),
  status: mysqlEnum("status", ["draft", "issued", "cancelled", "denied"]).default("draft"),
  nfeKey: varchar("nfeKey", { length: 44 }),
  customerId: varchar("customerId", { length: 36 }),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  issueDate: timestamp("issueDate"),
  xmlUrl: text("xmlUrl"),
  pdfUrl: text("pdfUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;

// ============================================
// ASSINATURAS E PAGAMENTOS
// ============================================

export const subscriptions = mysqlTable("subscriptions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull(),
  plan: mysqlEnum("plan", ["starter", "pro", "enterprise"]).notNull(),
  status: mysqlEnum("status", ["active", "canceled", "past_due", "trial"]).default("active").notNull(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).unique(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  currentPeriodStart: timestamp("currentPeriodStart").notNull(),
  currentPeriodEnd: timestamp("currentPeriodEnd").notNull(),
  canceledAt: timestamp("canceledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

export const checkoutSessions = mysqlTable("checkout_sessions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull(),
  sessionId: varchar("sessionId", { length: 255 }).notNull().unique(),
  plan: mysqlEnum("plan", ["starter", "pro", "enterprise"]).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "canceled"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type CheckoutSession = typeof checkoutSessions.$inferSelect;
export type InsertCheckoutSession = typeof checkoutSessions.$inferInsert;

// ============================================
// UNIDADES DE MEDIDA
// ============================================

export const measurementUnits = mysqlTable("measurement_units", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  name: varchar("name", { length: 50 }).notNull(), // kg, g, L, ml, caixa, unidade, etc
  abbreviation: varchar("abbreviation", { length: 10 }).notNull(), // kg, g, L, ml, cx, un, etc
  type: mysqlEnum("type", ["weight", "volume", "length", "quantity", "other"]).notNull(),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MeasurementUnit = typeof measurementUnits.$inferSelect;
export type InsertMeasurementUnit = typeof measurementUnits.$inferInsert;

// ============================================
// PRODUTOS
// ============================================

export const products = mysqlTable("products", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  sku: varchar("sku", { length: 100 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull().default("0"), // Suporta decimais para unidades como kg, L
  unitId: varchar("unitId", { length: 36 }).notNull(), // FK para measurement_units
  minStock: decimal("minStock", { precision: 15, scale: 3 }).default("0"),
  maxStock: decimal("maxStock", { precision: 15, scale: 3 }),
  supplier: varchar("supplier", { length: 255 }),
  barcode: varchar("barcode", { length: 100 }),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// ============================================
// CLIENTES
// ============================================

export const customers = mysqlTable("customers", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  cpfCnpj: varchar("cpfCnpj", { length: 18 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  zipCode: varchar("zipCode", { length: 10 }),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

// ============================================
// VENDAS
// ============================================

export const sales = mysqlTable("sales", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  customerId: varchar("customerId", { length: 36 }).notNull(),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("pending"),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Sale = typeof sales.$inferSelect;
export type InsertSale = typeof sales.$inferInsert;

export const saleItems = mysqlTable("sale_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  saleId: varchar("saleId", { length: 36 }).notNull(),
  productId: varchar("productId", { length: 36 }).notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(), // Quantidade com decimais
  unitId: varchar("unitId", { length: 36 }).notNull(), // Unidade de medida do item
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("totalPrice", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SaleItem = typeof saleItems.$inferSelect;
export type InsertSaleItem = typeof saleItems.$inferInsert;

// ============================================
// INSUMOS
// ============================================

export const ingredients = mysqlTable("ingredients", {
  id: varchar("id", { length: 36 }).primaryKey(),
  businessId: varchar("businessId", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull().default("0"),
  unitId: varchar("unitId", { length: 36 }).notNull(), // Unidade de medida do insumo
  cost: decimal("cost", { precision: 10, scale: 2 }),
  supplier: varchar("supplier", { length: 255 }),
  minStock: decimal("minStock", { precision: 15, scale: 3 }).default("0"),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = typeof ingredients.$inferInsert;

export const ingredientUsage = mysqlTable("ingredient_usage", {
  id: varchar("id", { length: 36 }).primaryKey(),
  productId: varchar("productId", { length: 36 }).notNull(),
  ingredientId: varchar("ingredientId", { length: 36 }).notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  unitId: varchar("unitId", { length: 36 }).notNull(), // Unidade de medida do insumo usado
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type IngredientUsage = typeof ingredientUsage.$inferSelect;
export type InsertIngredientUsage = typeof ingredientUsage.$inferInsert;


// ============================================
// AUTENTICAÇÃO - REVOGAÇÃO DE TOKENS
// ============================================

export const revokedTokens = mysqlTable("revoked_tokens", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull(),
  refreshToken: text("refreshToken").notNull(),
  revokedAt: timestamp("revokedAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type RevokedToken = typeof revokedTokens.$inferSelect;
export type InsertRevokedToken = typeof revokedTokens.$inferInsert;
