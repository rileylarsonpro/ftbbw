import { sqliteTable, check } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import * as t from 'drizzle-orm/sqlite-core';
import { timestamps } from './column.helpers';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';
import { list } from './list.model';

export const listMetric = sqliteTable(
  'listMetrics',
  {
    id: t.int().primaryKey({ autoIncrement: true }),
    listId: t
      .int()
      .references((): AnySQLiteColumn => list.id, { onDelete: 'cascade' })
      .notNull(),
    text: t.text().notNull(),
    description: t.text(),
    maxValue: t.int().notNull(),
    order: t.int().default(1),
    ...timestamps
  },
  (table) => [check('max_value_check', sql`${table.maxValue} IN (5, 10)`)]
);

export type ListMetric = typeof listMetric.$inferSelect;
