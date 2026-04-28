import { listItemMetric } from '../models/listItemMetric.model';
import { db } from '../utils/db';
import { eq, and } from 'drizzle-orm';

const findListById = async (listId: number) => {
  return db.query.list.findFirst({
    where: (list) => eq(list.id, listId)
  });
};

const findListsByUserAndVisibility = async (
  userId: string,
  isLoggedInUser: boolean = false
) => {
  if (isLoggedInUser) {
    return db.query.list.findMany({
      where: (list) => eq(list.createdByUserId, userId)
    });
  }
  return db.query.list.findMany({
    where: (list) =>
      and(eq(list.createdByUserId, userId), eq(list.visibility, 'PUBLIC'))
  });
};

const findListItemsByListId = async (listId: number) => {
  return db.query.listItem.findMany({
    where: (listItem) => eq(listItem.listId, listId),
    with: {
      listItemMetrics: true
    }
  });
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
