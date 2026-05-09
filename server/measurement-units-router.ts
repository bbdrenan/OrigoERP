import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { measurementUnits, products, ingredients } from "@/drizzle/schema";
import { eq, and } from "drizzle-orm";
// @ts-ignore
import { v4 as uuidv4 } from "uuid";

export const measurementUnitsRouter = router({
  // Listar unidades de medida por empresa
  list: publicProcedure
    .input(z.object({ businessId: z.string() }))
    .query(async ({ input }: { input: { businessId: string } }) => {
      const database = await getDb();
      if (!database) return [];
      return await database
        .select()
        .from(measurementUnits)
        .where(
          and(
            eq(measurementUnits.businessId, input.businessId),
            eq(measurementUnits.isActive, 1)
          )
        );
    }),

  // Criar unidade de medida
  create: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        name: z.string().min(1),
        abbreviation: z.string().min(1),
        type: z.enum(["weight", "volume", "length", "quantity", "other"]),
      })
    )
    .mutation(async ({ input }: { input: { businessId: string; name: string; abbreviation: string; type: "weight" | "volume" | "length" | "quantity" | "other" } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      const id = uuidv4();
      await database.insert(measurementUnits).values({
        id,
        businessId: input.businessId,
        name: input.name,
        abbreviation: input.abbreviation,
        type: input.type,
        isActive: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return { id };
    }),

  // Atualizar unidade de medida
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string(),
        name: z.string().optional(),
        abbreviation: z.string().optional(),
        type: z.enum(["weight", "volume", "length", "quantity", "other"]).optional(),
      })
    )
    .mutation(async ({ input }: { input: { id: string; businessId: string; name?: string; abbreviation?: string; type?: "weight" | "volume" | "length" | "quantity" | "other" } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      const { id, businessId, ...updates } = input;
      await database
        .update(measurementUnits)
        .set({ ...updates, updatedAt: new Date() })
        .where(
          and(
            eq(measurementUnits.id, id),
            eq(measurementUnits.businessId, businessId)
          )
        );
      return { success: true };
    }),

  // Deletar unidade de medida (soft delete)
  delete: publicProcedure
    .input(z.object({ id: z.string(), businessId: z.string() }))
    .mutation(async ({ input }: { input: { id: string; businessId: string } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      await database
        .update(measurementUnits)
        .set({ isActive: 0, updatedAt: new Date() })
        .where(
          and(
            eq(measurementUnits.id, input.id),
            eq(measurementUnits.businessId, input.businessId)
          )
        );
      return { success: true };
    }),
});

export const productsRouter = router({
  // Listar produtos
  list: publicProcedure
    .input(z.object({ businessId: z.string() }))
    .query(async ({ input }: { input: { businessId: string } }) => {
      const database = await getDb();
      if (!database) return [];
      return await database
        .select()
        .from(products)
        .where(
          and(
            eq(products.businessId, input.businessId),
            eq(products.isActive, 1)
          )
        );
    }),

  // Criar produto
  create: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        name: z.string().min(1),
        sku: z.string().min(1),
        description: z.string().optional(),
        category: z.string().optional(),
        price: z.number().positive(),
        cost: z.number().optional(),
        quantity: z.number().default(0),
        unitId: z.string(),
        minStock: z.number().default(0),
        maxStock: z.number().optional(),
        supplier: z.string().optional(),
        barcode: z.string().optional(),
      })
    )
    .mutation(async ({ input }: { input: { businessId: string; name: string; sku: string; description?: string; category?: string; price: number; cost?: number; quantity: number; unitId: string; minStock: number; maxStock?: number; supplier?: string; barcode?: string } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      const id = uuidv4();
      await database.insert(products).values({
        id,
        businessId: input.businessId,
        name: input.name,
        sku: input.sku,
        description: input.description || null,
        category: input.category || null,
        price: input.price.toString(),
        cost: input.cost?.toString() || null,
        quantity: input.quantity.toString(),
        unitId: input.unitId,
        minStock: input.minStock.toString(),
        maxStock: input.maxStock?.toString() || null,
        supplier: input.supplier || null,
        barcode: input.barcode || null,
        isActive: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return { id };
    }),

  // Atualizar produto
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        cost: z.number().optional(),
        quantity: z.number().optional(),
        unitId: z.string().optional(),
        minStock: z.number().optional(),
        maxStock: z.number().optional(),
        supplier: z.string().optional(),
        barcode: z.string().optional(),
      })
    )
    .mutation(async ({ input }: { input: { id: string; businessId: string; name?: string; description?: string; price?: number; cost?: number; quantity?: number; unitId?: string; minStock?: number; maxStock?: number; supplier?: string; barcode?: string } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      const { id, businessId, ...updates } = input;
      const updateData: any = { ...updates, updatedAt: new Date() };

      if (updates.price !== undefined) updateData.price = updates.price.toString();
      if (updates.cost !== undefined) updateData.cost = updates.cost.toString();
      if (updates.quantity !== undefined) updateData.quantity = updates.quantity.toString();
      if (updates.minStock !== undefined) updateData.minStock = updates.minStock.toString();
      if (updates.maxStock !== undefined) updateData.maxStock = updates.maxStock.toString();

      await database
        .update(products)
        .set(updateData)
        .where(
          and(
            eq(products.id, id),
            eq(products.businessId, businessId)
          )
        );
      return { success: true };
    }),

  // Deletar produto (soft delete)
  delete: publicProcedure
    .input(z.object({ id: z.string(), businessId: z.string() }))
    .mutation(async ({ input }: { input: { id: string; businessId: string } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      await database
        .update(products)
        .set({ isActive: 0, updatedAt: new Date() })
        .where(
          and(
            eq(products.id, input.id),
            eq(products.businessId, input.businessId)
          )
        );
      return { success: true };
    }),
});

export const ingredientsRouter = router({
  // Listar insumos
  list: publicProcedure
    .input(z.object({ businessId: z.string() }))
    .query(async ({ input }: { input: { businessId: string } }) => {
      const database = await getDb();
      if (!database) return [];
      return await database
        .select()
        .from(ingredients)
        .where(
          and(
            eq(ingredients.businessId, input.businessId),
            eq(ingredients.isActive, 1)
          )
        );
    }),

  // Criar insumo
  create: publicProcedure
    .input(
      z.object({
        businessId: z.string(),
        name: z.string().min(1),
        description: z.string().optional(),
        quantity: z.number().default(0),
        unitId: z.string(),
        cost: z.number().optional(),
        supplier: z.string().optional(),
        minStock: z.number().default(0),
      })
    )
    .mutation(async ({ input }: { input: { businessId: string; name: string; description?: string; quantity: number; unitId: string; cost?: number; supplier?: string; minStock: number } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      const id = uuidv4();
      await database.insert(ingredients).values({
        id,
        businessId: input.businessId,
        name: input.name,
        description: input.description || null,
        quantity: input.quantity.toString(),
        unitId: input.unitId,
        cost: input.cost?.toString() || null,
        supplier: input.supplier || null,
        minStock: input.minStock.toString(),
        isActive: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return { id };
    }),

  // Atualizar insumo
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        businessId: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        quantity: z.number().optional(),
        unitId: z.string().optional(),
        cost: z.number().optional(),
        supplier: z.string().optional(),
        minStock: z.number().optional(),
      })
    )
    .mutation(async ({ input }: { input: { id: string; businessId: string; name?: string; description?: string; quantity?: number; unitId?: string; cost?: number; supplier?: string; minStock?: number } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      const { id, businessId, ...updates } = input;
      const updateData: any = { ...updates, updatedAt: new Date() };

      if (updates.quantity !== undefined) updateData.quantity = updates.quantity.toString();
      if (updates.cost !== undefined) updateData.cost = updates.cost.toString();
      if (updates.minStock !== undefined) updateData.minStock = updates.minStock.toString();

      await database
        .update(ingredients)
        .set(updateData)
        .where(
          and(
            eq(ingredients.id, id),
            eq(ingredients.businessId, businessId)
          )
        );
      return { success: true };
    }),

  // Deletar insumo (soft delete)
  delete: publicProcedure
    .input(z.object({ id: z.string(), businessId: z.string() }))
    .mutation(async ({ input }: { input: { id: string; businessId: string } }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      await database
        .update(ingredients)
        .set({ isActive: 0, updatedAt: new Date() })
        .where(
          and(
            eq(ingredients.id, input.id),
            eq(ingredients.businessId, input.businessId)
          )
        );
      return { success: true };
    }),
});
