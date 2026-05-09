import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import * as dbAuth from "./db-auth";
import { AuthServiceBackend } from "./auth-service";
import { stripeRouter } from "./stripe-router";
import { measurementUnitsRouter, productsRouter, ingredientsRouter } from "./measurement-units-router";

const COOKIE_NAME = "session";

export const appRouter = router({
  system: systemRouter,

  // ============================================
  // AUTENTICAÇÃO (Manus OAuth + Email/Senha)
  // ============================================
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),

    // Login com email/senha
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email("Email inválido"),
          password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const user = await dbAuth.getUserByEmail(input.email);
          if (!user) {
            throw new Error("Usuário não encontrado");
          }

          // TODO: Verificar senha quando passwordHash for adicionado ao schema
          // Por enquanto, permitir login (para teste)

          // Atualizar último login
          await dbAuth.updateLastSignedIn(user.id);

          // Gerar tokens
          const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
          const refreshToken = AuthServiceBackend.generateRefreshToken(user.id);

          return {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
            },
            accessToken,
            refreshToken,
            expiresIn: 3600,
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao fazer login");
        }
      }),

    // Registro com email/senha
    register: publicProcedure
      .input(
        z.object({
          email: z.string().email("Email inválido"),
          name: z.string().min(1, "Nome obrigatório"),
          password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // Verificar se usuário já existe
          const existingUser = await dbAuth.getUserByEmail(input.email);
          if (existingUser) {
            throw new Error("Usuário já existe");
          }

          // Hash da senha
          const passwordHash = AuthServiceBackend.hashPassword(input.password);

          // Criar usuário
          const user = await dbAuth.createUser({
            email: input.email,
            name: input.name,
            passwordHash,
            loginMethod: "email",
          });

          // Gerar tokens
          const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
          const refreshToken = AuthServiceBackend.generateRefreshToken(user.id);

          return {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
            },
            accessToken,
            refreshToken,
            expiresIn: 3600,
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao registrar");
        }
      }),

    // Refresh token
    refreshToken: publicProcedure
      .input(z.object({ refreshToken: z.string() }))
      .mutation(({ input }) => {
        try {
          const decoded = AuthServiceBackend.verifyToken(input.refreshToken);
          if (!decoded) {
            throw new Error("Token inválido ou expirado");
          }

          const newAccessToken = AuthServiceBackend.generateToken(decoded.userId, 3600);
          return {
            accessToken: newAccessToken,
            expiresIn: 3600,
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao renovar token");
        }
      }),

    // OAuth com Google
    googleAuth: publicProcedure
      .input(
        z.object({
          idToken: z.string(),
          email: z.string().email(),
          name: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // Verificar ou criar usuário
          let user = await dbAuth.getUserByEmail(input.email);
          if (!user) {
            user = await dbAuth.createUser({
              email: input.email,
              name: input.name,
              passwordHash: null,
              loginMethod: "google",
            });
          }

          // Atualizar último login
          await dbAuth.updateLastSignedIn(user.id);

          // Gerar tokens
          const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
          const refreshToken = AuthServiceBackend.generateRefreshToken(user.id);

          return {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
            },
            accessToken,
            refreshToken,
            expiresIn: 3600,
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao autenticar com Google");
        }
      }),

    // OAuth com Apple
    appleAuth: publicProcedure
      .input(
        z.object({
          identityToken: z.string(),
          email: z.string().email().optional(),
          name: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // Se não tiver email, usar um email temporário
          const email = input.email || `apple-${Date.now()}@reluiz.app`;
          const name = input.name || "Usuário Apple";

          // Verificar ou criar usuário
          let user = await dbAuth.getUserByEmail(email);
          if (!user) {
            user = await dbAuth.createUser({
              email,
              name,
              passwordHash: null,
              loginMethod: "apple",
            });
          }

          // Atualizar último login
          await dbAuth.updateLastSignedIn(user.id);

          // Gerar tokens
          const accessToken = AuthServiceBackend.generateToken(user.id, 3600);
          const refreshToken = AuthServiceBackend.generateRefreshToken(user.id);

          return {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
            },
            accessToken,
            refreshToken,
            expiresIn: 3600,
          };
        } catch (error) {
          throw new Error(error instanceof Error ? error.message : "Erro ao autenticar com Apple");
        }
      }),
  }),

  // ============================================
  // USUÁRIOS
  // ============================================
  users: router({
    // Obter perfil do usuário autenticado
    profile: protectedProcedure.query(({ ctx }) => {
      return {
        id: ctx.user.id,
        name: ctx.user.name,
        email: ctx.user.email,
        role: ctx.user.role,
        lastSignedIn: ctx.user.lastSignedIn,
      };
    }),

    // Atualizar perfil
    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        // TODO: Implementar atualização de perfil no banco de dados
        return {
          success: true,
          user: {
            id: ctx.user.id,
            name: input.name || ctx.user.name,
            email: ctx.user.email,
          },
        };
      }),
  }),

  // ============================================
  // EMPRESAS
  // ============================================
  businesses: router({
    // Listar empresas do usuário
    list: protectedProcedure.query(({ ctx }) => {
      return db.getUserBusinesses(ctx.user.id);
    }),

    // Criar empresa
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "Nome obrigatório"),
          cnpj: z.string().optional(),
          size: z.enum(["mei", "me", "epp"]),
          businessType: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createBusiness({
          userId: ctx.user.id,
          name: input.name,
          cnpj: input.cnpj,
          size: input.size,
          businessType: input.businessType,
        });
      }),

    // Obter empresa
    get: protectedProcedure
      .input(z.object({ businessId: z.string() }))
      .query(({ ctx, input }) => {
        return db.getBusinessById(input.businessId, ctx.user.id);
      }),

    // Atualizar empresa
    update: protectedProcedure
      .input(
        z.object({
          businessId: z.string(),
          name: z.string().optional(),
          cnpj: z.string().optional(),
          size: z.enum(["mei", "me", "epp"]).optional(),
          businessType: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const { businessId, ...data } = input;
        return db.updateBusiness(businessId, ctx.user.id, data);
      }),

    // Deletar empresa
    delete: protectedProcedure
      .input(z.object({ businessId: z.string() }))
      .mutation(({ ctx, input }) => {
        return db.deleteBusiness(input.businessId, ctx.user.id);
      }),
  }),

  // ============================================
  // SINCRONIZAÇÃO
  // ============================================
  sync: router({
    // Sincronizar dados
    push: protectedProcedure
      .input(
        z.object({
          businessId: z.string(),
          changes: z.array(
            z.object({
              action: z.enum(["create", "update", "delete"]),
              entityType: z.string(),
              entityId: z.string(),
              data: z.any(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // TODO: Implementar sincronização
          // Validar permissão do usuário na empresa
          // Aplicar mudanças no banco de dados
          // Registrar no sync_log

          return { success: true, synced: input.changes.length };
        } catch (error) {
          throw new Error("Erro ao sincronizar dados");
        }
      }),

    // Obter histórico de sincronização
    history: protectedProcedure
      .input(
        z.object({
          businessId: z.string(),
          limit: z.number().default(100),
          offset: z.number().default(0),
        })
      )
      .query(({ ctx, input }) => {
        return db.getSyncHistory(input.businessId, ctx.user.id, input.limit, input.offset);
      }),
  }),

  // ============================================
  // BACKUP
  // ============================================
  backup: router({
    // Criar backup
    create: protectedProcedure
      .input(z.object({ businessId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        try {
          // TODO: Implementar backup
          // Exportar dados da empresa
          // Salvar em S3 ou storage
          // Registrar no backups table

          return { success: true };
        } catch (error) {
          throw new Error("Erro ao criar backup");
        }
      }),

    // Listar backups
    list: protectedProcedure
      .input(z.object({ businessId: z.string() }))
      .query(({ ctx, input }) => {
        return db.getBusinessBackups(input.businessId, ctx.user.id);
      }),

    // Restaurar backup
    restore: protectedProcedure
      .input(
        z.object({
          businessId: z.string(),
          backupId: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // TODO: Implementar restauração de backup
          return { success: true };
        } catch (error) {
          throw new Error("Erro ao restaurar backup");
        }
      }),
  }),

  // ============================================
  // STRIPE - PAGAMENTOS E ASSINATURAS
  // ============================================
  stripe: stripeRouter,

  // ============================================
  // UNIDADES DE MEDIDA, PRODUTOS E INSUMOS
  // ============================================
  measurementUnits: measurementUnitsRouter,
  products: productsRouter,
  ingredients: ingredientsRouter,
});

export type AppRouter = typeof appRouter;
