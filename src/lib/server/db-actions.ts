import { desc, eq } from "drizzle-orm";
import * as Crypto from "expo-crypto";
import { db } from "./db/client";
import { groceryItems } from "./db/schema";

export const getGroceryItems = async () => {
  return await db
    .select()
    .from(groceryItems)
    .orderBy(desc(groceryItems.updatedAt));
};

export const createGroceryItem = async (input: {
  name: string;
  category: string;
  quantity: number;
  priority: string;
}) => {
  const [createdItem] = await db
    .insert(groceryItems)
    .values({
      id: Crypto.randomUUID(),
      name: input.name,
      category: input.category,
      quantity: Math.max(1, input.quantity),
      purchased: false,
      priority: input.priority,
      updatedAt: Date.now(),
    })
    .returning();

  return createdItem;
};

export const setGroceryItemPurchased = async (
  id: string,
  purchased: boolean,
) => {
  const rows = await db
    .update(groceryItems)
    .set({ purchased, updatedAt: Date.now() })
    .where(eq(groceryItems.id, id))
    .returning();

  if (!rows.length) return null;
  return rows[0];
};

export const updateGroceryItemQuantity = async (
  id: string,
  quantity: number,
) => {
  const rows = await db
    .update(groceryItems)
    .set({ quantity: Math.max(1, Math.floor(quantity)), updatedAt: Date.now() })
    .where(eq(groceryItems.id, id))
    .returning();

  if (!rows.length) return null;
  return rows[0];
};

export const deleteGroceryItem = async (id: string) => {
  await db.delete(groceryItems).where(eq(groceryItems.id, id));
};

export const clearPurchasedItems = async () => {
  await db.delete(groceryItems).where(eq(groceryItems.purchased, true));
};
