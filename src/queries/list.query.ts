import { listItem } from '../models/listItem.model';
import { list } from '../models/list.model';
import { db } from '../utils/db';
import { eq, and, asc } from 'drizzle-orm';
import {
  findMovie,
  findPerson,
  findSeries
} from '../actions/utils/media/media.utils';

const findListById = async (listId: number) => {
  return db.query.list.findFirst({
    where: (list) => eq(list.id, listId)
  });
};

const findListsByUserAndVisibility = async (
  userId: string,
  isLoggedInUser: boolean = false
) => {
  const whereClause = isLoggedInUser
    ? eq(list.createdByUserId, userId)
    : and(eq(list.createdByUserId, userId), eq(list.visibility, 'PUBLIC'));

  return db.query.list.findMany({
    where: whereClause,
    with: {
      listItems: {
        columns: {
          id: true
        },
        orderBy: [asc(listItem.order)],
        limit: 1,
        with: {
          movie: {
            columns: {
              title: true,
              posterPath: true,
              backdropPath: true
            }
          }
        }
      }
    }
  });
};

const findListItemsByListId = async (listId: number) => {
  let listItems = await db.query.listItem.findMany({
    where: (listItem) => eq(listItem.listId, listId),
    with: {
      listItemMetrics: true
    },
    orderBy: [asc(listItem.order)]
  });

  const hydratedListItems = await Promise.all(
    listItems.map(async (item) => {
      let media = null;

      if (item.movieId) {
        media = await findMovie(item.movieId);
        return {
          ...item,
          media: { ...media, media_type: 'movie' }
        };
      }

      if (item.seriesId) {
        media = await findSeries(item.seriesId);
        return {
          ...item,
          media: { ...media, media_type: 'tv' }
        };
      }

      if (item.personId) {
        media = await findPerson(item.personId);
        return {
          ...item,
          media: { ...media, media_type: 'person' }
        };
      }

      return {
        ...item,
        media: null
      };
    })
  );

  return hydratedListItems;
};

const findListMetricsByListId = async (listId: number) => {
  return db.query.listMetric.findMany({
    where: (listMetric) => eq(listMetric.listId, listId)
  });
};

export default {
  findListById,
  findListsByUserAndVisibility,
  findListItemsByListId,
  findListMetricsByListId
};
