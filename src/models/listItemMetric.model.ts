import { sqliteTable } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import * as t from 'drizzle-orm/sqlite-core';
import { timestamps } from './column.helpers';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';
import { listItem } from './listItem.model';
import { listMetric } from './listMetric.model';

export const listItemMetric = sqliteTable('listItemMetrics', {
  id: t.int().primaryKey({ autoIncrement: true }),
  listItemId: t
    .int()
    .references((): AnySQLiteColumn => listItem.id, { onDelete: 'cascade' })
    .notNull(),
  listMetricId: t
    .int()
    .references((): AnySQLiteColumn => listMetric.id, { onDelete: 'cascade' })
    .notNull(),
  value: t.int(),
  ...timestamps
});

export type ListItemMetric = typeof listItemMetric.$inferSelect;

export const listItemMetricRelations = relations(listItemMetric, ({ one }) => ({
  listItem: one(listItem, {
    fields: [listItemMetric.listItemId],
    references: [listItem.id]
  })
}));
