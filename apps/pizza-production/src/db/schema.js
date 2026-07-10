import { pgTable, uuid, varchar, integer, timestamp } from 'drizzle-orm/pg-core';

export const shipments = pgTable('shipments', {
  id: uuid('id').defaultRandom().primaryKey(),
  targetWarehouse: varchar('target_warehouse', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const shipmentIngredients = pgTable('shipment_ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  shipmentId: uuid('shipment_id').references(() => shipments.id, { onDelete: 'cascade' }).notNull(),
  ingredientId: varchar('ingredient_id', { length: 255 }).notNull(),
  units: integer('units').notNull()
});
