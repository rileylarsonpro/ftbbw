import { sqliteTable } from 'drizzle-orm/sqlite-core';
import * as t from 'drizzle-orm/sqlite-core';
import { listItemType, timestamps } from './column.helpers';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';
import { user } from './auth.model';
import { listItem } from './listItem.model';
import { relations } from 'drizzle-orm';

export const list = sqliteTable('lists', {
  id: t.int().primaryKey({ autoIncrement: true }),
  name: t.text().notNull(),
  description: t.text(),
  imgSrcPath: t.text(),
  type: t
    .text()
    .$type<'ADVANCED_RANKED' | 'RANKED'>()
    .default('RANKED')
    .notNull(),
  visibility: t
    .text()
    .$type<'PUBLIC' | 'PRIVATE'>()
    .default('PUBLIC')
    .notNull(),
  createdByUserId: t
    .text()
    .references((): AnySQLiteColumn => user.id, { onDelete: 'cascade' })
    .notNull(),
  ...listItemType,
  ...timestamps
});

export type List = typeof list.$inferSelect;

export const listRelations = relations(list, ({ many }) => ({
  listItems: many(listItem)
}));
