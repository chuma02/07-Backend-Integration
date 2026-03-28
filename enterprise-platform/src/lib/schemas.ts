import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const productSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(5).max(500),
  category: z.string().min(2).max(80),
  price: z.coerce.number().positive().max(100000),
  stock: z.coerce.number().int().min(0).max(1000000),
  status: z.enum(["active", "inactive", "archived"]).default("active"),
});

export const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(1000),
      }),
    )
    .min(1),
});

export const inventorySchema = z.object({
  productId: z.string().min(1),
  delta: z.coerce.number().int().min(-10000).max(10000),
  reason: z.string().min(2).max(160),
});
