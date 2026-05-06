import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

const COOKIE_NAME = "session";

export const appRouter = router({
  system: systemRouter,

  // ============================================
  // AUTENTICAÇÃO (usando Manus OAuth)
  // ============================================
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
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
});

export type AppRouter = typeof appRouter;
