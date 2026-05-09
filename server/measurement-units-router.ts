import { z } from "zod";
import { publicProcedure, router } from "./trpc";
import { db } from "./db";
import { measurementUnits, products, ingredients, saleItems } from "@/drizzle/schema";
import { eq, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const measurementUnitsRouter = router({
  // Listar unidades de medida por empresa
  list: publicProcedure
    .input(z.object({ businessId: z.string() }))
    .query(async ({ input }) => {
      return await db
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
    .mutation(async ({ input }) => {
      const id = uuidv4();
      await db.insert(measurementUnits).values({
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
    .mutation(async ({ input }) => {
      const { id, businessId, ...updates } = input;
      await db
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
    .mutation(async ({ input }) => {
      await db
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
    .query(async ({ input }) => {
      return await db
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
    .mutation(async ({ input }) => {
      const id = uuidv4();
      await db.insert(products).values({
        id,
        businessId: input.businessId,
        name: input.name,
        sku: input.sku,
        description: input.description,
        category: input.category,
        price: input.price.toString(),
        cost: input.cost?.toString(),
        quantity: input.quantity.toString(),
        unitId: input.unitId,
        minStock: input.minStock.toString(),
        maxStock: input.maxStock?.toString(),
        supplier: input.supplier,
        barcode: input.barcode,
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
        sku: z.string().optional(),
        description: z.string().optional(),
        category: z.string().optional(),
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
    .mutation(async ({ input }) => {
      const { id, businessId, ...updates } = input;
      const updateData: any = { ...updates, updatedAt: new Date() };

      // Converter números para strings para o banco de dados
      if (updates.price !== undefined) updateData.price = updates.price.toString();
      if (updates.cost !== undefined) updateData.cost = updates.cost.toString();
      if (updates.quantity !== undefined) updateData.quantity = updates.quantity.toString();
      if (updates.minStock !== undefined) updateData.minStock = updates.minStock.toString();
      if (updates.maxStock !== undefined) updateData.maxStock = updates.maxStock.toString();

      await db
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
    .mutation(async ({ input }) => {
      await db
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
    .query(async ({ input }) => {
      return await db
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
    .mutation(async ({ input }) => {
      const id = uuidv4();
      await db.insert(ingredients).values({
        id,
        businessId: input.businessId,
        name: input.name,
        description: input.description,
        quantity: input.quantity.toString(),
        unitId: input.unitId,
        cost: input.cost?.toString(),
        supplier: input.supplier,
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
    .mutation(async ({ input }) => {
      const { id, businessId, ...updates } = input;
      const updateData: any = { ...updates, updatedAt: new Date() };

      if (updates.quantity !== undefined) updateData.quantity = updates.quantity.toString();
      if (updates.cost !== undefined) updateData.cost = updates.cost.toString();
      if (updates.minStock !== undefined) updateData.minStock = updates.minStock.toString();

      await db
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
    .mutation(async ({ input }) => {
      await db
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
