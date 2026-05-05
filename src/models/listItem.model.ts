import { sqliteTable } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import * as t from 'drizzle-orm/sqlite-core';
import { timestamps } from './column.helpers';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';
import { movie } from './movie.model';
import { series } from './series.model';
import { person } from './person.model';
import { listItemType } from './column.helpers';
import { list } from './list.model';
import type { ListItemMetric } from './listItemMetric.model';
import { listItemMetric } from './listItemMetric.model';

export const listItem = sqliteTable('listItems', {
  id: t.int().primaryKey({ autoIncrement: true }),
  listId: t
    .int()
    .references((): AnySQLiteColumn => list.id, { onDelete: 'cascade' })
    .notNull(),
  movieId: t.text().references((): AnySQLiteColumn => movie.id),
  seriesId: t.text().references((): AnySQLiteColumn => series.id),
  personId: t.text().references((): AnySQLiteColumn => person.id),
  note: t.text(),
  imgSrcPath: t.text(),
  order: t.int().default(1),
  ...listItemType,
  ...timestamps
});

export type ListItem = typeof listItem.$inferSelect;

export type ListItemWithMetrics = ListItem & {
  listItemMetrics: ListItemMetric[];
};

export type ListItemWithMetricsAndMedia = ListItemWithMetrics & {
  media: MediaItem;
};

export const listItemRelations = relations(listItem, ({ many, one }) => ({
  listItemMetrics: many(listItemMetric),
  list: one(list, {
    fields: [listItem.listId],
    references: [list.id]
  }),
  movie: one(movie, {
    fields: [listItem.movieId],
    references: [movie.id]
  })
}));
