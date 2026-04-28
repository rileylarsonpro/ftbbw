import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import { db } from '../../../utils/db';
import { eq, and } from 'drizzle-orm';
import { list } from '../../../models/list.model';
import { listItem } from '../../../models/listItem.model';
import { listItemMetric } from '../../../models/listItemMetric.model';
import { listMetric, type ListMetric } from '../../../models/listMetric.model';
import {
  handleInternalServerError,
  handleUnauthorizedError,
  handleBadRequestError
} from '../action.helper';
import { findMovie, findPerson, findSeries } from '../media/media.utils';
import type { ActionAPIContext } from 'astro:actions';
import listQuery from '../../../queries/list.query';

const metricSchema = z.object({
  text: z.string(),
  description: z.string().optional(),
  maxValue: z.number()
});

const base = {
  name: z.string(),
  description: z.string(),
  visibility: z.enum(['PUBLIC', 'PRIVATE'])
};

const RankedSchema = z.object({
  ...base,
  type: z.literal('RANKED'),
  metrics: z.array(metricSchema).optional()
});

const MetricedRankedSchema = z.object({
  ...base,
  type: z.literal('ADVANCED_RANKED'),
  metrics: z.array(metricSchema).min(1)
});

const inputSchema = z.discriminatedUnion('type', [
  RankedSchema,
  MetricedRankedSchema
]);

export const createList = async (
  input: z.infer<typeof inputSchema>,
  context: ActionAPIContext
) => {
  const { name, description, type, visibility, metrics } = input;

  if (!context.locals.user) {
    return handleUnauthorizedError();
  }
  const userId = context.locals.user.id;

  const transaction = await db.transaction(async (tx) => {
    const newList = await tx
      .insert(list)
      .values({
        name,
        description,
        createdByUserId: userId,
        type,
        visibility
      })
      .returning();

    if (newList.length === 0) {
      return handleInternalServerError('No List created');
    }

    if (metrics?.length) {
      const questionPromises = metrics.map((newMetric, index) => {
        return tx
          .insert(listMetric)
          .values({
            listId: newList[0].id,
            text: newMetric.text,
            description: newMetric.description,
            maxValue: newMetric.maxValue,
            order: index + 1
          })
          .returning();
      });

      await Promise.all(questionPromises);
    }

    return newList[0];
  });

  return transaction;
};

const UpdateSchema = z.object({
  listId: z.number(),
  name: z.string().optional(),
  description: z.string().optional(),
  visibility: z.enum(['PUBLIC', 'PRIVATE']).optional(),
  maxValue: z.number().optional(),
  imgSrcPath: z.string().optional(),
  listItems: z.array(
    z.object({
      movieId: z.string().optional().nullable(),
      seriesId: z.string().optional().nullable(),
      personId: z.string().optional().nullable(),
      note: z.string().nullable(),
      imgSrcPath: z.string().nullable(),
      metrics: z
        .array(
          z.object({
            listMetricId: z.number(),
            value: z.number()
          })
        )
        .optional()
    })
  )
});

export const updateList = async (
  input: z.infer<typeof UpdateSchema>,
  context: ActionAPIContext
) => {
  const { name, description, visibility, listId, listItems } = input;

  const existingList = await listQuery.findListById(listId);
  if (!existingList) {
    return handleBadRequestError('No list found with that id');
  }

  if (!context.locals.user) {
    return handleUnauthorizedError();
  }
  const userId = context.locals.user.id;

  if (existingList.createdByUserId !== userId) {
    return handleBadRequestError(
      'You do not have permission to update this list'
    );
  }
  let listMetrics: ListMetric[] = [];
  if (existingList.type === 'ADVANCED_RANKED') {
    listMetrics = await listQuery.findListMetricsByListId(existingList.id);
  }
  interface MetricMap {
    [key: string]: number;
  }
  let metricMap: MetricMap = {};
  listMetrics.forEach((listMetric) => {
    metricMap[`${listMetric.id}`] = listMetric.maxValue;
  });

  const transaction = await db.transaction(async (tx) => {
    if (
      name !== existingList.name ||
      description !== existingList.description ||
      visibility !== existingList.visibility
    ) {
      await tx
        .update(list)
        .set({
          name,
          description,
          visibility
        })
        .where(eq(list.id, existingList.id));
    }

    await tx.delete(listItem).where(eq(listItem.listId, existingList.id));

    const processedItems = listItems
      .map((item) => {
        if (existingList.listItemType === 'MOVIE' && !item.movieId) return null;
        if (existingList.listItemType === 'TV_SERIES' && !item.seriesId)
          return null;
        if (existingList.listItemType === 'PERSON' && !item.personId)
          return null;
        if (existingList.listItemType === 'TEXT' && !item.note) return null;
        if (
          existingList.listItemType === 'MULTI' &&
          !item.movieId &&
          !item.seriesId &&
          !item.personId
        ) {
          return null;
        }

        if (existingList.type !== 'ADVANCED_RANKED') return item;

        let score = 0;

        for (const metric of item.metrics ?? []) {
          const max = metricMap[metric.listMetricId];
          if (max === undefined) continue;
          if (metric.value > max) continue;

          score += metric.value;
        }

        return {
          ...item,
          score
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => {
        const scoreA = 'score' in a ? (a.score ?? 0) : 0;
        const scoreB = 'score' in b ? (b.score ?? 0) : 0;
        return scoreB - scoreA;
      });

    for (const [index, item] of processedItems.entries()) {
      let idSection = {
        movieId: undefined as string | undefined,
        seriesId: undefined as string | undefined,
        personId: undefined as string | undefined
      };

      if (item.movieId) {
        const movie = await findMovie(item.movieId);
        idSection.movieId = movie.id;
        if (movie.posterPath) {
          item.imgSrcPath = item.imgSrcPath ?? movie.posterPath;
        }
      } else if (item.seriesId) {
        const series = await findSeries(item.seriesId);
        idSection.seriesId = series.id;
        if (series.posterPath) {
          item.imgSrcPath = item.imgSrcPath ?? series.posterPath;
        }
      } else if (item.personId) {
        const person = await findPerson(item.personId);
        idSection.personId = person.id;
        if (person.profilePath) {
          item.imgSrcPath = item.imgSrcPath ?? person.profilePath;
        }
      }

      const result = await tx.insert(listItem).values({
        ...idSection,
        listId: existingList.id,
        note: item.note,
        order: index + 1,
        imgSrcPath: item.imgSrcPath,
        listItemType: existingList.listItemType
      });

      const listItemId = result.lastInsertRowid as number;

      const metricRows = [];

      for (const metric of item.metrics ?? []) {
        const max = metricMap[metric.listMetricId];
        if (max === undefined) continue;
        if (metric.value > max) continue;

        metricRows.push({
          listItemId,
          listMetricId: metric.listMetricId,
          value: metric.value
        });
      }

      if (metricRows.length > 0) {
        await tx.insert(listItemMetric).values(metricRows);
      }
    }

    return { success: true };
  });
  return transaction;
};

export default {
  createList: defineAction({
    input: inputSchema,
    handler: createList
  }),
  updateList: defineAction({
    input: UpdateSchema,
    handler: updateList
  })
};
